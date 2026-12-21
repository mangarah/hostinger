package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

const googleTokeninfoURL = "https://oauth2.googleapis.com/tokeninfo"

func (a *Auth) configureGoogle(clientID string) {
	a.googleClientID = strings.TrimSpace(clientID)
	if a.googleTokeninfoURL == "" {
		a.googleTokeninfoURL = googleTokeninfoURL
	}
}

func (a *Auth) googleEnabled() bool {
	return a.googleClientID != ""
}

func (a *Auth) providersHandler(w http.ResponseWriter, _ *http.Request) {
	body := map[string]any{"google": a.googleEnabled()}
	if a.googleEnabled() {
		body["googleClientId"] = a.googleClientID
	}
	writeJSON(w, http.StatusOK, body)
}

type googleTokenInfo struct {
	Aud           string          `json:"aud"`
	Sub           string          `json:"sub"`
	Email         string          `json:"email"`
	EmailVerified json.RawMessage `json:"email_verified"`
	Name          string          `json:"name"`
	Iss           string          `json:"iss"`
	Exp           json.RawMessage `json:"exp"`
	Error         string          `json:"error"`
	ErrorDesc     string          `json:"error_description"`
}

func (g googleTokenInfo) emailVerified() bool {
	raw := strings.TrimSpace(string(g.EmailVerified))
	return raw == "true" || raw == `"true"`
}

func (a *Auth) verifyGoogleCredential(credential string) (string, string, error) {
	credential = strings.TrimSpace(credential)
	if credential == "" {
		return "", "", fmt.Errorf("credential kosong")
	}
	client := &http.Client{Timeout: 10 * time.Second}
	endpoint := a.googleTokeninfoURL + "?id_token=" + url.QueryEscape(credential)
	req, err := http.NewRequest(http.MethodGet, endpoint, nil)
	if err != nil {
		return "", "", err
	}
	req.Header.Set("Accept", "application/json")
	resp, err := client.Do(req)
	if err != nil {
		return "", "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return "", "", fmt.Errorf("token google ditolak")
	}
	var info googleTokenInfo
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&info); err != nil {
		return "", "", fmt.Errorf("respons token google tidak valid")
	}
	if info.Error != "" || info.ErrorDesc != "" {
		return "", "", fmt.Errorf("token google tidak valid")
	}
	if !equalConstant(info.Aud, a.googleClientID) {
		return "", "", fmt.Errorf("audience token tidak cocok")
	}
	if info.Iss != "accounts.google.com" && info.Iss != "https://accounts.google.com" {
		return "", "", fmt.Errorf("issuer token tidak dikenali")
	}
	expRaw := strings.Trim(strings.TrimSpace(string(info.Exp)), `"`)
	exp, err := strconv.ParseInt(expRaw, 10, 64)
	if err != nil || exp <= time.Now().Unix() {
		return "", "", fmt.Errorf("token google kedaluwarsa")
	}
	email := strings.ToLower(strings.TrimSpace(info.Email))
	if email == "" || !strings.Contains(email, "@") {
		return "", "", fmt.Errorf("email google tidak valid")
	}
	if !info.emailVerified() {
		return "", "", fmt.Errorf("email google belum terverifikasi")
	}
	name := strings.TrimSpace(info.Name)
	if name == "" {
		name = email[:strings.Index(email, "@")]
	}
	return email, name, nil
}

func (a *Auth) googleLoginHandler(w http.ResponseWriter, r *http.Request) {
	if !a.googleEnabled() {
		writeJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "Login dengan Google belum tersedia."})
		return
	}
	var input struct {
		Credential string `json:"credential"`
	}
	if err := json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Format request tidak valid."})
		return
	}
	email, name, err := a.verifyGoogleCredential(input.Credential)
	if err != nil {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Login dengan Google tidak valid. Coba lagi."})
		return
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

	token, err := a.createSession(email)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Gagal membuat session."})
		return
	}
	a.setCookie(w, r, token)
	writeJSON(w, http.StatusOK, map[string]any{
		"email": email,
		"name":  name,
		"admin": a.isAdmin(email),
	})
}
