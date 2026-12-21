package main

import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"strings"
	"sync"
	"time"
)

const (
	sessionCookie      = "namahost_session"
	sessionTTL         = 24 * time.Hour
	passwordIterations = 210000
)

type session struct {
	email   string
	expires time.Time
}

// Auth menyimpan session in-memory dan membaca user terdaftar dari store.
// shortcut: session hilang saat API restart (login ulang), ganti ke store persisten kalau perlu.
type Auth struct {
	email    string
	password string
	store    *Store
	mu       sync.Mutex
	sessions map[string]session

	googleClientID     string
	googleClientSecret string
	googleRedirectURL  string
	googleAuthURL      string
	googleTokenURL     string
	googleUserinfoURL  string
}

func newAuth(email, password string, store *Store) *Auth {
	return &Auth{
		email:    strings.ToLower(strings.TrimSpace(email)),
		password: password,
		store:    store,
		sessions: map[string]session{},
	}
}

func equalConstant(a, b string) bool {
	ha := sha256.Sum256([]byte(a))
	hb := sha256.Sum256([]byte(b))
	return subtle.ConstantTimeCompare(ha[:], hb[:]) == 1
}

func randomHex(size int) (string, error) {
	raw := make([]byte, size)
	if _, err := rand.Read(raw); err != nil {
		return "", err
	}
	return hex.EncodeToString(raw), nil
}

func hashPassword(password, salt string) (string, error) {
	key, err := pbkdf2.Key(sha256.New, password, []byte(salt), passwordIterations, 32)
	if err != nil {
		return "", err
	}
	return hex.EncodeToString(key), nil
}

func (a *Auth) createSession(email string) (string, error) {
	token, err := randomHex(32)
	if err != nil {
		return "", err
	}
	a.mu.Lock()
	a.sessions[token] = session{email: email, expires: time.Now().Add(sessionTTL)}
	a.mu.Unlock()
	return token, nil
}

func (a *Auth) sessionFor(token string) (session, bool) {
	if token == "" {
		return session{}, false
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	current, ok := a.sessions[token]
	if !ok {
		return session{}, false
	}
	if time.Now().After(current.expires) {
		delete(a.sessions, token)
		return session{}, false
	}
	return current, true
}

func (a *Auth) valid(token string) bool {
	_, ok := a.sessionFor(token)
	return ok
}

func (a *Auth) revoke(token string) {
	a.mu.Lock()
	delete(a.sessions, token)
	a.mu.Unlock()
}

func (a *Auth) emailFor(r *http.Request) string {
	cookie, err := r.Cookie(sessionCookie)
	if err != nil {
		return ""
	}
	current, ok := a.sessionFor(cookie.Value)
	if !ok {
		return ""
	}
	return current.email
}

func (a *Auth) isAdmin(email string) bool {
	return email == a.email
}

func isSecure(r *http.Request) bool {
	return r.Header.Get("X-Forwarded-Proto") == "https"
}

func (a *Auth) setCookie(w http.ResponseWriter, r *http.Request, token string) {
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookie,
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   isSecure(r),
		MaxAge:   int(sessionTTL.Seconds()),
	})
}

func (a *Auth) loginHandler(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Format request tidak valid."})
		return
	}
	email := strings.ToLower(strings.TrimSpace(input.Email))
	ok := equalConstant(email, a.email) && equalConstant(input.Password, a.password)

	if !ok {
		a.store.mu.Lock()
		var found User
		for _, user := range a.store.data.Users {
			if user.Email == email {
				found = user
				break
			}
		}
		a.store.mu.Unlock()
		if found.Email != "" {
			hash, err := hashPassword(input.Password, found.Salt)
			ok = err == nil && equalConstant(hash, found.PasswordHash)
		}
	}

	if !ok {
		time.Sleep(200 * time.Millisecond)
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Email atau password salah."})
		return
	}

	token, err := a.createSession(email)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Gagal membuat session."})
		return
	}
	a.setCookie(w, r, token)
	writeJSON(w, http.StatusOK, map[string]any{"email": email, "admin": a.isAdmin(email)})
}

func (a *Auth) registerHandler(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Format request tidak valid."})
		return
	}
	name := strings.TrimSpace(input.Name)
	email := strings.ToLower(strings.TrimSpace(input.Email))
	if name == "" || !strings.Contains(email, "@") || len(input.Password) < 8 {
		writeJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Isi nama, email valid, dan password minimal 8 karakter.",
		})
		return
	}
	if email == a.email {
		writeJSON(w, http.StatusConflict, map[string]string{"error": "Email sudah terdaftar."})
		return
	}

	salt, err := randomHex(16)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Gagal membuat akun."})
		return
	}
	hash, err := hashPassword(input.Password, salt)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Gagal membuat akun."})
		return
	}

	a.store.mu.Lock()
	for _, user := range a.store.data.Users {
		if user.Email == email {
			a.store.mu.Unlock()
			writeJSON(w, http.StatusConflict, map[string]string{"error": "Email sudah terdaftar."})
			return
		}
	}
	a.store.data.Users = append(a.store.data.Users, User{
		ID:           "usr_" + time.Now().Format("20060102150405.000"),
		Name:         name,
		Email:        email,
		Salt:         salt,
		PasswordHash: hash,
		CreatedAt:    time.Now().Format(time.RFC3339),
	})
	a.store.saveLocked()
	a.store.mu.Unlock()

	token, err := a.createSession(email)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Gagal membuat session."})
		return
	}
	a.setCookie(w, r, token)
	writeJSON(w, http.StatusCreated, map[string]any{"email": email, "name": name, "admin": false})
}

func (a *Auth) logoutHandler(w http.ResponseWriter, r *http.Request) {
	if c, err := r.Cookie(sessionCookie); err == nil {
		a.revoke(c.Value)
	}
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookie,
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   isSecure(r),
		MaxAge:   -1,
	})
	w.WriteHeader(http.StatusNoContent)
}

func (a *Auth) meHandler(w http.ResponseWriter, r *http.Request) {
	email := a.emailFor(r)
	name := "Pengguna Hostinger"
	if a.isAdmin(email) {
		name = "Admin Hostinger"
	} else {
		a.store.mu.Lock()
		for _, user := range a.store.data.Users {
			if user.Email == email && strings.TrimSpace(user.Name) != "" {
				name = user.Name
				break
			}
		}
		a.store.mu.Unlock()
	}
	writeJSON(w, http.StatusOK, map[string]any{"email": email, "name": name, "admin": a.isAdmin(email)})
}
