package main

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"path/filepath"
	"strings"
	"testing"
)

func googleTestHandler(t *testing.T) (http.Handler, *Auth) {
	t.Helper()
	store := newStore(filepath.Join(t.TempDir(), "store.json"))
	auth := newAuth("demo@namahost.test", "namahost123", store)
	return newHandler(store, auth), auth
}

func getWithCookies(h http.Handler, path string, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodGet, path, nil)
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func cookieByName(cookies []*http.Cookie, name string) *http.Cookie {
	for _, c := range cookies {
		if c.Name == name {
			return c
		}
	}
	return nil
}

func TestGoogleProvidersFlags(t *testing.T) {
	h, auth := googleTestHandler(t)
	rec := getWithCookies(h, "/api/auth/providers")
	if rec.Code != http.StatusOK {
		t.Fatalf("providers = %d, want 200", rec.Code)
	}
	var body map[string]bool
	_ = json.Unmarshal(rec.Body.Bytes(), &body)
	if body["google"] {
		t.Error("google provider should be false before configuration")
	}

	auth.configureGoogle("client-id", "client-secret", "https://hostinger.online/api/auth/google/callback")
	rec = getWithCookies(h, "/api/auth/providers")
	body = nil
	_ = json.Unmarshal(rec.Body.Bytes(), &body)
	if !body["google"] {
		t.Error("google provider should be true after configuration")
	}
}

func TestGoogleStartRedirectsWithState(t *testing.T) {
	h, auth := googleTestHandler(t)
	auth.configureGoogle("client-id", "client-secret", "https://hostinger.online/api/auth/google/callback")

	rec := getWithCookies(h, "/api/auth/google?next=%2Fvps%3Fview%3DHome")
	if rec.Code != http.StatusFound {
		t.Fatalf("start = %d, want 302", rec.Code)
	}
	location, err := url.Parse(rec.Header().Get("Location"))
	if err != nil {
		t.Fatalf("bad location: %v", err)
	}
	if !strings.HasPrefix(location.String(), "https://accounts.google.com/o/oauth2/v2/auth?") {
		t.Errorf("location = %s", location)
	}
	q := location.Query()
	if q.Get("client_id") != "client-id" || q.Get("response_type") != "code" {
		t.Errorf("query = %v", q)
	}
	if q.Get("redirect_uri") != "https://hostinger.online/api/auth/google/callback" {
		t.Errorf("redirect_uri = %q", q.Get("redirect_uri"))
	}
	if q.Get("scope") != "openid email profile" || q.Get("state") == "" {
		t.Errorf("scope/state = %q / %q", q.Get("scope"), q.Get("state"))
	}

	cookies := rec.Result().Cookies()
	state := cookieByName(cookies, googleStateCookie)
	next := cookieByName(cookies, googleNextCookie)
	if state == nil || next == nil || state.Value != q.Get("state") {
		t.Fatalf("oauth cookies missing or state mismatch: %v", cookies)
	}
	if !state.HttpOnly || state.SameSite != http.SameSiteLaxMode {
		t.Errorf("state cookie flags = %+v", state)
	}
	decoded, _ := base64.RawURLEncoding.DecodeString(next.Value)
	if string(decoded) != "/vps?view=Home" {
		t.Errorf("next cookie = %q", decoded)
	}
}

func TestGoogleStartRejectsExternalNext(t *testing.T) {
	h, auth := googleTestHandler(t)
	auth.configureGoogle("client-id", "client-secret", "https://hostinger.online/api/auth/google/callback")
	rec := getWithCookies(h, "/api/auth/google?next=//evil.example")
	next := cookieByName(rec.Result().Cookies(), googleNextCookie)
	if next == nil {
		t.Fatal("next cookie missing")
	}
	decoded, _ := base64.RawURLEncoding.DecodeString(next.Value)
	if string(decoded) != "/vps" {
		t.Errorf("external next must fall back to /vps, got %q", decoded)
	}
}

func TestGoogleStartUnconfigured(t *testing.T) {
	h, _ := googleTestHandler(t)
	rec := getWithCookies(h, "/api/auth/google")
	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/login?error=google_unconfigured" {
		t.Errorf("unconfigured start = %d %s", rec.Code, rec.Header().Get("Location"))
	}
}

func TestGoogleCallbackCreatesUserAndSession(t *testing.T) {
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/token":
			if r.Method != http.MethodPost {
				t.Errorf("token method = %s", r.Method)
			}
			_ = r.ParseForm()
			if r.Form.Get("code") != "auth-code" || r.Form.Get("grant_type") != "authorization_code" ||
				r.Form.Get("client_id") != "client-id" || r.Form.Get("client_secret") != "client-secret" {
				t.Errorf("token form = %v", r.Form)
			}
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"access_token":"google-token"}`))
		case "/userinfo":
			if r.Header.Get("Authorization") != "Bearer google-token" {
				t.Errorf("auth header = %q", r.Header.Get("Authorization"))
			}
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"sub":"g-123","email":"google.user@example.test","email_verified":true,"name":"Google User"}`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer upstream.Close()

	h, auth := googleTestHandler(t)
	auth.configureGoogle("client-id", "client-secret", "https://hostinger.online/api/auth/google/callback")
	auth.googleTokenURL = upstream.URL + "/token"
	auth.googleUserinfoURL = upstream.URL + "/userinfo"

	start := getWithCookies(h, "/api/auth/google")
	state := cookieByName(start.Result().Cookies(), googleStateCookie)
	next := cookieByName(start.Result().Cookies(), googleNextCookie)
	if state == nil || next == nil {
		t.Fatal("oauth cookies missing")
	}

	callback := getWithCookies(h, "/api/auth/google/callback?code=auth-code&state="+url.QueryEscape(state.Value), state, next)
	if callback.Code != http.StatusFound {
		t.Fatalf("callback = %d, body %s", callback.Code, callback.Body.String())
	}
	if callback.Header().Get("Location") != "/vps" {
		t.Errorf("callback redirect = %q, want /vps", callback.Header().Get("Location"))
	}
	session := cookieByName(callback.Result().Cookies(), sessionCookie)
	if session == nil || session.Value == "" {
		t.Fatal("callback did not set session cookie")
	}

	me := getWithCookies(h, "/api/me", session)
	var meBody map[string]any
	_ = json.Unmarshal(me.Body.Bytes(), &meBody)
	if me.Code != http.StatusOK || meBody["email"] != "google.user@example.test" || meBody["name"] != "Google User" {
		t.Errorf("me = %d %+v", me.Code, meBody)
	}

	vps := getWithCookies(h, "/api/vps", session)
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

func TestGoogleCallbackRejectsInvalidState(t *testing.T) {
	h, auth := googleTestHandler(t)
	auth.configureGoogle("client-id", "client-secret", "https://hostinger.online/api/auth/google/callback")

	rec := getWithCookies(h, "/api/auth/google/callback?code=x&state=wrong", &http.Cookie{Name: googleStateCookie, Value: "right"})
	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/login?error=google_invalid_state" {
		t.Errorf("invalid state = %d %s", rec.Code, rec.Header().Get("Location"))
	}
	if cookieByName(rec.Result().Cookies(), sessionCookie) != nil {
		t.Error("invalid state must not set session cookie")
	}
}

func TestGoogleCallbackRejectsUnverifiedEmail(t *testing.T) {
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		if r.URL.Path == "/token" {
			_, _ = w.Write([]byte(`{"access_token":"tok"}`))
			return
		}
		_, _ = w.Write([]byte(`{"sub":"1","email":"belum@example.test","email_verified":false,"name":"Belum"}`))
	}))
	defer upstream.Close()

	h, auth := googleTestHandler(t)
	auth.configureGoogle("client-id", "client-secret", "https://hostinger.online/api/auth/google/callback")
	auth.googleTokenURL = upstream.URL + "/token"
	auth.googleUserinfoURL = upstream.URL + "/userinfo"

	rec := getWithCookies(
		h,
		"/api/auth/google/callback?code=x&state=s",
		&http.Cookie{Name: googleStateCookie, Value: "s"},
	)
	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/login?error=google_unverified" {
		t.Errorf("unverified = %d %s", rec.Code, rec.Header().Get("Location"))
	}
	if cookieByName(rec.Result().Cookies(), sessionCookie) != nil {
		t.Error("unverified email must not set session cookie")
	}
}

func TestGoogleCallbackLinksExistingUser(t *testing.T) {
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		if r.URL.Path == "/token" {
			_, _ = w.Write([]byte(`{"access_token":"tok"}`))
			return
		}
		_, _ = w.Write([]byte(`{"sub":"1","email":"existing@example.test","email_verified":true,"name":"Existing"}`))
	}))
	defer upstream.Close()

	h, auth := googleTestHandler(t)
	auth.configureGoogle("client-id", "client-secret", "https://hostinger.online/api/auth/google/callback")
	auth.googleTokenURL = upstream.URL + "/token"
	auth.googleUserinfoURL = upstream.URL + "/userinfo"
	auth.store.data.Users = append(auth.store.data.Users, User{
		ID: "usr_1", Name: "Existing", Email: "existing@example.test", Salt: "s", PasswordHash: "h",
	})

	rec := getWithCookies(
		h,
		fmt.Sprintf("/api/auth/google/callback?code=x&state=%s", "s"),
		&http.Cookie{Name: googleStateCookie, Value: "s"},
	)
	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/vps" {
		t.Fatalf("existing user callback = %d %s", rec.Code, rec.Header().Get("Location"))
	}
	if len(auth.store.data.Users) != 1 {
		t.Errorf("users = %d, want 1 (no duplicate)", len(auth.store.data.Users))
	}
}
