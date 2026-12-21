package main

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const (
	googleStateCookie = "hostinger_oauth_state"
	googleNextCookie  = "hostinger_oauth_next"
	googleCookieTTL   = 600
	googleAuthURL     = "https://accounts.google.com/o/oauth2/v2/auth"
	googleTokenURL    = "https://oauth2.googleapis.com/token"
	googleUserinfoURL = "https://openidconnect.googleapis.com/v1/userinfo"
)

func (a *Auth) configureGoogle(clientID, clientSecret, redirectURL string) {
	a.googleClientID = strings.TrimSpace(clientID)
	a.googleClientSecret = strings.TrimSpace(clientSecret)
	a.googleRedirectURL = strings.TrimSpace(redirectURL)
	if a.googleAuthURL == "" {
		a.googleAuthURL = googleAuthURL
	}
	if a.googleTokenURL == "" {
		a.googleTokenURL = googleTokenURL
	}
	if a.googleUserinfoURL == "" {
		a.googleUserinfoURL = googleUserinfoURL
	}
}

func (a *Auth) googleEnabled() bool {
	return a.googleClientID != "" && a.googleClientSecret != ""
}

func safeNextPath(next string) string {
	next = strings.TrimSpace(next)
	if next == "" || !strings.HasPrefix(next, "/") || strings.HasPrefix(next, "//") ||
		strings.ContainsAny(next, "\r\n\\") {
		return "/vps"
	}
	return next
}

func (a *Auth) googleRedirect(r *http.Request) string {
	if a.googleRedirectURL != "" {
		return a.googleRedirectURL
	}
	proto := "http"
	if isSecure(r) || strings.Contains(r.Header.Get("X-Forwarded-Proto"), "https") {
		proto = "https"
	}
	host := r.Header.Get("X-Forwarded-Host")
	if host == "" {
		host = r.Host
	}
	return proto + "://" + host + "/api/auth/google/callback"
}

func requestIsSecure(r *http.Request) bool {
	return isSecure(r) || strings.Contains(r.Header.Get("X-Forwarded-Proto"), "https")
}

func setOAuthCookie(w http.ResponseWriter, r *http.Request, name, value string) {
	http.SetCookie(w, &http.Cookie{
		Name:     name,
		Value:    value,
		Path:     "/api/auth/google",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   requestIsSecure(r),
		MaxAge:   googleCookieTTL,
	})
}

func clearOAuthCookie(w http.ResponseWriter, r *http.Request, name string) {
	http.SetCookie(w, &http.Cookie{
		Name:     name,
		Value:    "",
		Path:     "/api/auth/google",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   requestIsSecure(r),
		MaxAge:   -1,
	})
}

func loginErrorRedirect(w http.ResponseWriter, r *http.Request, code string) {
	http.Redirect(w, r, "/login?error="+url.QueryEscape(code), http.StatusFound)
}

func (a *Auth) providersHandler(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]bool{"google": a.googleEnabled()})
}

func (a *Auth) googleStartHandler(w http.ResponseWriter, r *http.Request) {
	if !a.googleEnabled() {
		loginErrorRedirect(w, r, "google_unconfigured")
		return
	}
	state, err := randomHex(24)
	if err != nil {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	next := safeNextPath(r.URL.Query().Get("next"))
	setOAuthCookie(w, r, googleStateCookie, state)
	setOAuthCookie(w, r, googleNextCookie, base64.RawURLEncoding.EncodeToString([]byte(next)))

	params := url.Values{}
	params.Set("client_id", a.googleClientID)
	params.Set("redirect_uri", a.googleRedirect(r))
	params.Set("response_type", "code")
	params.Set("scope", "openid email profile")
	params.Set("state", state)
	params.Set("prompt", "select_account")
	http.Redirect(w, r, a.googleAuthURL+"?"+params.Encode(), http.StatusFound)
}

type googleTokenResponse struct {
	AccessToken string `json:"access_token"`
	Error       string `json:"error"`
}

type googleUserinfo struct {
	Sub           string `json:"sub"`
	Email         string `json:"email"`
	EmailVerified bool   `json:"email_verified"`
	Name          string `json:"name"`
}

func (a *Auth) googleCallbackHandler(w http.ResponseWriter, r *http.Request) {
	clearOAuthCookie(w, r, googleStateCookie)
	clearOAuthCookie(w, r, googleNextCookie)

	if !a.googleEnabled() {
		loginErrorRedirect(w, r, "google_unconfigured")
		return
	}
	if r.URL.Query().Get("error") != "" {
		loginErrorRedirect(w, r, "google_cancelled")
		return
	}
	stateCookie, err := r.Cookie(googleStateCookie)
	if err != nil || stateCookie.Value == "" || !equalConstant(stateCookie.Value, r.URL.Query().Get("state")) {
		loginErrorRedirect(w, r, "google_invalid_state")
		return
	}
	code := strings.TrimSpace(r.URL.Query().Get("code"))
	if code == "" {
		loginErrorRedirect(w, r, "google_failed")
		return
	}

	client := &http.Client{Timeout: 10 * time.Second}
	form := url.Values{}
	form.Set("code", code)
	form.Set("client_id", a.googleClientID)
	form.Set("client_secret", a.googleClientSecret)
	form.Set("redirect_uri", a.googleRedirect(r))
	form.Set("grant_type", "authorization_code")

	req, err := http.NewRequestWithContext(r.Context(), http.MethodPost, a.googleTokenURL, strings.NewReader(form.Encode()))
	if err != nil {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	req.Header.Set("Accept", "application/json")
	resp, err := client.Do(req)
	if err != nil {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	defer resp.Body.Close()
	var token googleTokenResponse
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&token); err != nil || token.AccessToken == "" {
		loginErrorRedirect(w, r, "google_failed")
		return
	}

	infoReq, err := http.NewRequestWithContext(r.Context(), http.MethodGet, a.googleUserinfoURL, nil)
	if err != nil {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	infoReq.Header.Set("Authorization", "Bearer "+token.AccessToken)
	infoReq.Header.Set("Accept", "application/json")
	infoResp, err := client.Do(infoReq)
	if err != nil {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	defer infoResp.Body.Close()
	if infoResp.StatusCode != http.StatusOK {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	var info googleUserinfo
	if err := json.NewDecoder(io.LimitReader(infoResp.Body, 1<<20)).Decode(&info); err != nil {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	email := strings.ToLower(strings.TrimSpace(info.Email))
	if email == "" || !strings.Contains(email, "@") {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	if !info.EmailVerified {
		loginErrorRedirect(w, r, "google_unverified")
		return
	}
	name := strings.TrimSpace(info.Name)
	if name == "" {
		name = email[:strings.Index(email, "@")]
	}

	a.store.mu.Lock()
	found := false
	for i := range a.store.data.Users {
		if a.store.data.Users[i].Email == email {
			found = true
			if strings.TrimSpace(a.store.data.Users[i].Name) == "" {
				a.store.data.Users[i].Name = name
				a.store.saveLocked()
			}
			break
		}
	}
	if !found {
		a.store.data.Users = append(a.store.data.Users, User{
			ID:        fmt.Sprintf("usr_g_%d", time.Now().UnixMilli()),
			Name:      name,
			Email:     email,
			CreatedAt: time.Now().Format(time.RFC3339),
		})
		a.store.saveLocked()
	}
	a.store.mu.Unlock()

	tokenValue, err := a.createSession(email)
	if err != nil {
		loginErrorRedirect(w, r, "google_failed")
		return
	}
	a.setCookie(w, r, tokenValue)

	next := "/vps"
	if nextCookie, err := r.Cookie(googleNextCookie); err == nil && nextCookie.Value != "" {
		if decoded, err := base64.RawURLEncoding.DecodeString(nextCookie.Value); err == nil {
			next = safeNextPath(string(decoded))
		}
	}
	http.Redirect(w, r, next, http.StatusFound)
}
