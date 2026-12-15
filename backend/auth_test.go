package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func testHandler(t *testing.T) (http.Handler, *Auth) {
	t.Helper()
	store := newStore(filepath.Join(t.TempDir(), "store.json"))
	auth := newAuth("demo@namahost.test", "namahost123", store)
	return newHandler(store, auth), auth
}

func doJSON(h http.Handler, method, path, body string, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func loginCookie(t *testing.T, h http.Handler) *http.Cookie {
	t.Helper()
	rec := doJSON(h, "POST", "/api/login", `{"email":"demo@namahost.test","password":"namahost123"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("login status = %d, want 200", rec.Code)
	}
	for _, c := range rec.Result().Cookies() {
		if c.Name == "namahost_session" {
			return c
		}
	}
	t.Fatal("login did not set namahost_session cookie")
	return nil
}

func TestProtectedRoutesRequireSession(t *testing.T) {
	h, _ := testHandler(t)
	for _, path := range []string{"/api/vps", "/api/vps/1926845", "/api/settings"} {
		if rec := doJSON(h, "GET", path, ""); rec.Code != http.StatusUnauthorized {
			t.Errorf("GET %s without cookie = %d, want 401", path, rec.Code)
		}
	}
	if rec := doJSON(h, "GET", "/api/health", ""); rec.Code != http.StatusOK {
		t.Errorf("health without cookie = %d, want 200", rec.Code)
	}
}

func TestLoginRejectsWrongPassword(t *testing.T) {
	h, _ := testHandler(t)
	rec := doJSON(h, "POST", "/api/login", `{"email":"demo@namahost.test","password":"salah"}`)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("wrong password = %d, want 401", rec.Code)
	}
	if len(rec.Result().Cookies()) != 0 {
		t.Fatal("wrong password must not set cookie")
	}
}

func TestLoginSessionAndLogout(t *testing.T) {
	h, _ := testHandler(t)
	cookie := loginCookie(t, h)
	if !cookie.HttpOnly || cookie.SameSite != http.SameSiteLaxMode || cookie.Path != "/" {
		t.Errorf("cookie flags = %+v", cookie)
	}

	rec := doJSON(h, "GET", "/api/me", "", cookie)
	if rec.Code != http.StatusOK {
		t.Fatalf("/api/me = %d, want 200", rec.Code)
	}
	var me map[string]string
	_ = json.Unmarshal(rec.Body.Bytes(), &me)
	if me["email"] != "demo@namahost.test" {
		t.Errorf("me email = %q", me["email"])
	}
	if rec := doJSON(h, "GET", "/api/vps", "", cookie); rec.Code != http.StatusOK {
		t.Errorf("/api/vps with cookie = %d, want 200", rec.Code)
	}

	if rec := doJSON(h, "POST", "/api/logout", "", cookie); rec.Code != http.StatusOK && rec.Code != http.StatusNoContent {
		t.Fatalf("logout = %d", rec.Code)
	}
	if rec := doJSON(h, "GET", "/api/vps", "", cookie); rec.Code != http.StatusUnauthorized {
		t.Errorf("/api/vps after logout = %d, want 401", rec.Code)
	}
}

func TestExpiredSessionRejected(t *testing.T) {
	h, auth := testHandler(t)
	cookie := loginCookie(t, h)
	auth.mu.Lock()
	auth.sessions[cookie.Value] = session{
		email:   "demo@namahost.test",
		expires: time.Now().Add(-time.Second),
	}
	auth.mu.Unlock()
	if rec := doJSON(h, "GET", "/api/vps", "", cookie); rec.Code != http.StatusUnauthorized {
		t.Errorf("expired session = %d, want 401", rec.Code)
	}
}
