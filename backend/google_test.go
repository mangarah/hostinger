package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"
)

func googleTestHandler(t *testing.T) (http.Handler, *Auth) {
	t.Helper()
	store := newStore(filepath.Join(t.TempDir(), "store.json"))
	auth := newAuth("demo@namahost.test", "namahost123", store)
	return newHandler(store, auth), auth
}

func googleTokenServer(t *testing.T, status int, payload any) *httptest.Server {
	t.Helper()
	return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("id_token") != "valid-credential" {
			http.Error(w, `{"error":"invalid_token"}`, http.StatusBadRequest)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(status)
		_ = json.NewEncoder(w).Encode(payload)
	}))
}

func validGooglePayload(email string) map[string]any {
	return map[string]any{
		"aud":            "test-client.apps.googleusercontent.com",
		"sub":            "g-12345",
		"email":          email,
		"email_verified": "true",
		"name":           "Google User",
		"iss":            "https://accounts.google.com",
		"exp":            time.Now().Add(time.Hour).Unix(),
	}
}

func configureGoogleForTest(auth *Auth, url string) {
	auth.configureGoogle("test-client.apps.googleusercontent.com")
	auth.googleTokeninfoURL = url
}

func TestGoogleProvidersFlags(t *testing.T) {
	h, auth := googleTestHandler(t)
	rec := doJSON(h, "GET", "/api/auth/providers", "")
	if rec.Code != http.StatusOK {
		t.Fatalf("providers = %d, want 200", rec.Code)
	}
	var body map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &body)
	if body["google"] != false {
		t.Error("google should be false before configuration")
	}
	if _, ok := body["googleClientId"]; ok {
		t.Error("googleClientId must not be exposed before configuration")
	}

	auth.configureGoogle("test-client.apps.googleusercontent.com")
	rec = doJSON(h, "GET", "/api/auth/providers", "")
	body = nil
	_ = json.Unmarshal(rec.Body.Bytes(), &body)
	if body["google"] != true || body["googleClientId"] != "test-client.apps.googleusercontent.com" {
		t.Errorf("providers configured = %+v", body)
	}
}

func TestGoogleLoginDisabled(t *testing.T) {
	h, _ := googleTestHandler(t)
	rec := doJSON(h, "POST", "/api/auth/google", `{"credential":"valid-credential"}`)
	if rec.Code != http.StatusServiceUnavailable {
		t.Errorf("disabled google login = %d, want 503", rec.Code)
	}
}

func TestGoogleLoginCreatesUserAndSession(t *testing.T) {
	server := googleTokenServer(t, http.StatusOK, validGooglePayload("google.user@example.test"))
	defer server.Close()
	h, auth := googleTestHandler(t)
	configureGoogleForTest(auth, server.URL)

	rec := doJSON(h, "POST", "/api/auth/google", `{"credential":"valid-credential"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("google login = %d, body %s", rec.Code, rec.Body.String())
	}
	var session *http.Cookie
	for _, c := range rec.Result().Cookies() {
		if c.Name == sessionCookie {
			session = c
		}
	}
	if session == nil || session.Value == "" {
		t.Fatal("google login did not set session cookie")
	}

	me := doJSON(h, "GET", "/api/me", "", session)
	var meBody map[string]any
	_ = json.Unmarshal(me.Body.Bytes(), &meBody)
	if me.Code != http.StatusOK || meBody["email"] != "google.user@example.test" || meBody["name"] != "Google User" {
		t.Errorf("me = %d %+v", me.Code, meBody)
	}
	vps := doJSON(h, "GET", "/api/vps", "", session)
	if vps.Code != http.StatusOK {
		t.Errorf("vps with google session = %d, want 200", vps.Code)
	}
	var list []VPS
	_ = json.Unmarshal(vps.Body.Bytes(), &list)
	if len(list) != 0 {
		t.Errorf("new google user sees %d vps, want 0", len(list))
	}

	count := 0
	for _, u := range auth.store.data.Users {
		if u.Email == "google.user@example.test" {
			count++
			if u.PasswordHash != "" {
				t.Error("google-created user should not have a password hash")
			}
		}
	}
	if count != 1 {
		t.Errorf("google user count = %d, want 1", count)
	}
}

func TestGoogleLoginRejectsWrongAudience(t *testing.T) {
	payload := validGooglePayload("google.user@example.test")
	payload["aud"] = "other-client.apps.googleusercontent.com"
	server := googleTokenServer(t, http.StatusOK, payload)
	defer server.Close()
	h, auth := googleTestHandler(t)
	configureGoogleForTest(auth, server.URL)

	rec := doJSON(h, "POST", "/api/auth/google", `{"credential":"valid-credential"}`)
	if rec.Code != http.StatusUnauthorized {
		t.Errorf("wrong audience = %d, want 401", rec.Code)
	}
	for _, c := range rec.Result().Cookies() {
		if c.Name == sessionCookie {
			t.Error("wrong audience must not set session cookie")
		}
	}
}

func TestGoogleLoginRejectsUnverifiedEmail(t *testing.T) {
	payload := validGooglePayload("belum@example.test")
	payload["email_verified"] = false
	server := googleTokenServer(t, http.StatusOK, payload)
	defer server.Close()
	h, auth := googleTestHandler(t)
	configureGoogleForTest(auth, server.URL)

	rec := doJSON(h, "POST", "/api/auth/google", `{"credential":"valid-credential"}`)
	if rec.Code != http.StatusUnauthorized {
		t.Errorf("unverified email = %d, want 401", rec.Code)
	}
}

func TestGoogleLoginRejectsExpiredToken(t *testing.T) {
	payload := validGooglePayload("google.user@example.test")
	payload["exp"] = time.Now().Add(-time.Minute).Unix()
	server := googleTokenServer(t, http.StatusOK, payload)
	defer server.Close()
	h, auth := googleTestHandler(t)
	configureGoogleForTest(auth, server.URL)

	rec := doJSON(h, "POST", "/api/auth/google", `{"credential":"valid-credential"}`)
	if rec.Code != http.StatusUnauthorized {
		t.Errorf("expired token = %d, want 401", rec.Code)
	}
}

func TestGoogleLoginRejectsBadToken(t *testing.T) {
	server := googleTokenServer(t, http.StatusOK, validGooglePayload("google.user@example.test"))
	defer server.Close()
	h, auth := googleTestHandler(t)
	configureGoogleForTest(auth, server.URL)

	rec := doJSON(h, "POST", "/api/auth/google", `{"credential":"invalid"}`)
	if rec.Code != http.StatusUnauthorized {
		t.Errorf("invalid token = %d, want 401", rec.Code)
	}
}

func TestGoogleLoginLinksExistingUser(t *testing.T) {
	server := googleTokenServer(t, http.StatusOK, validGooglePayload("existing@example.test"))
	defer server.Close()
	h, auth := googleTestHandler(t)
	configureGoogleForTest(auth, server.URL)
	auth.store.data.Users = append(auth.store.data.Users, User{
		ID: "usr_1", Name: "Existing", Email: "existing@example.test", Salt: "s", PasswordHash: "h",
	})

	rec := doJSON(h, "POST", "/api/auth/google", `{"credential":"valid-credential"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("existing user google login = %d, body %s", rec.Code, rec.Body.String())
	}
	if len(auth.store.data.Users) != 1 {
		t.Errorf("users = %d, want 1 (no duplicate)", len(auth.store.data.Users))
	}
}
