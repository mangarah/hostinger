// API Hostinger: VPS + settings, disimpan ke file JSON.
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
)

type VPS struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	IP           string `json:"ip"`
	Plan         string `json:"plan"`
	Region       string `json:"region"`
	Status       string `json:"status"`
	CPU          string `json:"cpu"`
	RAM          string `json:"ram"`
	Disk         string `json:"disk"`
	Expires      string `json:"expires"`
	Price        int    `json:"price,omitempty"`
	BillingCycle string `json:"billingCycle,omitempty"`
	OrderID      string `json:"orderId,omitempty"`
	Owner        string `json:"owner,omitempty"`
}

type User struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Email        string `json:"email"`
	Salt         string `json:"salt"`
	PasswordHash string `json:"passwordHash"`
	CreatedAt    string `json:"createdAt"`
}

type Settings struct {
	Hostname string `json:"hostname"`
	Timezone string `json:"timezone"`
}

type Order struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	PlanID    string `json:"planId"`
	Plan      string `json:"plan"`
	Region    string `json:"region"`
	CPU       string `json:"cpu"`
	RAM       string `json:"ram"`
	Disk      string `json:"disk"`
	Amount    int    `json:"amount"`
	Status    string `json:"status"`
	CreatedAt string `json:"createdAt"`
	Owner     string `json:"owner,omitempty"`
}

type Data struct {
	VPS      []VPS    `json:"vps"`
	Settings Settings `json:"settings"`
	Orders   []Order  `json:"orders"`
	Users    []User   `json:"users"`
}

type orderPlan struct {
	Label  string
	CPU    string
	RAM    string
	Disk   string
	Amount int
}

// Harga dihitung di server supaya nominal tidak bisa diubah dari browser.
var orderPlans = map[string]orderPlan{
	"kvm1": {Label: "KVM 1", CPU: "1 vCPU", RAM: "4 GB", Disk: "50 GB", Amount: 49900},
	"kvm2": {Label: "KVM 2", CPU: "2 vCPU", RAM: "8 GB", Disk: "100 GB", Amount: 89900},
	"kvm4": {Label: "KVM 4", CPU: "4 vCPU", RAM: "16 GB", Disk: "200 GB", Amount: 179900},
}

func orderIndex(orders []Order, id string) int {
	for i := range orders {
		if orders[i].ID == id {
			return i
		}
	}
	return -1
}

type Store struct {
	mu   sync.Mutex
	path string
	data Data
}

func seed() Data {
	return Data{
		VPS: []VPS{
			{
				ID: "1926845", Name: "srv1926845.hostinger.example", IP: "203.0.113.190",
				Plan: "KVM 2", Region: "Kuala Lumpur", Status: "running",
				CPU: "2 vCPU", RAM: "8 GB", Disk: "100 GB", Expires: "2027-08-24",
			},
			{
				ID: "1926846", Name: "srv1926846.hostinger.example", IP: "203.0.113.204",
				Plan: "KVM 4", Region: "Singapore", Status: "stopped",
				CPU: "4 vCPU", RAM: "16 GB", Disk: "200 GB", Expires: "2027-11-02",
			},
		},
		Settings: Settings{Hostname: "srv1926845.hostinger.example", Timezone: "Asia/Kuala_Lumpur"},
	}
}

func newStore(path string) *Store {
	store := &Store{path: path, data: seed()}
	if raw, err := os.ReadFile(path); err == nil {
		var data Data
		if json.Unmarshal(raw, &data) == nil && len(data.VPS) > 0 {
			store.data = data
		}
	}
	return store
}

// saveLocked menulis file; pemanggil wajib memegang mu.
func (s *Store) saveLocked() {
	_ = os.MkdirAll(filepath.Dir(s.path), 0o755)
	raw, _ := json.MarshalIndent(s.data, "", "  ")
	_ = os.WriteFile(s.path+".tmp", raw, 0o644)
	_ = os.Rename(s.path+".tmp", s.path)
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

// consoleOutput mensimulasikan shell Linux; hanya perintah di daftar putih.
func consoleOutput(command string) string {
	switch command {
	case "":
		return ""
	case "help":
		return "Hostinger shell. Perintah: uptime, whoami, hostname, pwd, ls, date, df -h, free -m, uname -a, clear"
	case "whoami":
		return "root"
	case "pwd":
		return "/root"
	case "hostname":
		return "srv1926845.hostinger.example"
	case "ls":
		return "backups  docker  logs  site"
	case "date":
		return time.Now().Format("Mon Jan _2 15:04:05 MST 2006")
	case "uptime":
		return " 10:24:01 up 42 days,  3:11,  1 user,  load average: 0.07, 0.09, 0.08"
	case "uname -a":
		return "Linux srv1926845 6.8.0-40-generic #40-Ubuntu SMP x86_64 GNU/Linux"
	case "df -h":
		return "Filesystem      Size  Used Avail Use% Mounted on\n/dev/vda1       100G   19G   77G  20% /\n/dev/vdb1       200G   11G  180G   6% /data"
	case "free -m":
		return "               total        used        free      shared  buff/cache   available\nMem:            8192        3110        1820          64        3262        4802\nSwap:           2048           0        2048"
	default:
		return fmt.Sprintf("bash: %s: command not found", command)
	}
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8090"
	}
	path := os.Getenv("STORE_PATH")
	if path == "" {
		path = "backend/data/store.json"
	}
	store := newStore(path)
	if _, err := os.Stat(path); os.IsNotExist(err) {
		store.mu.Lock()
		store.saveLocked()
		store.mu.Unlock()
	}
	email := os.Getenv("AUTH_EMAIL")
	if email == "" {
		email = "demo@namahost.test"
	}
	password := os.Getenv("AUTH_PASSWORD")
	if password == "" {
		password = "namahost123"
	}

	auth := newAuth(email, password, store)
	auth.configureGoogle(os.Getenv("GOOGLE_CLIENT_ID"))

	log.Printf("Hostinger API on :%s (store %s)", port, path)
	log.Fatal(http.ListenAndServe(":"+port, newHandler(store, auth)))
}

func newHandler(store *Store, auth *Auth) http.Handler {
	host := newHostFromEnv()
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/host/live", func(w http.ResponseWriter, r *http.Request) {
		if !auth.isAdmin(auth.emailFor(r)) {
			writeJSON(w, http.StatusForbidden, map[string]string{"error": "admin only"})
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
		defer cancel()
		writeJSON(w, http.StatusOK, host.Live(ctx))
	})
	mux.HandleFunc("POST /api/host/reboot", func(w http.ResponseWriter, r *http.Request) {
		if !auth.isAdmin(auth.emailFor(r)) {
			writeJSON(w, http.StatusForbidden, map[string]string{"error": "admin only"})
			return
		}
		if !host.enabled() {
			writeJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "VPS belum terhubung ke panel."})
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
		defer cancel()
		if err := host.Reboot(ctx); err != nil {
			writeJSON(w, http.StatusBadGateway, map[string]string{"error": "Gagal menjadwalkan reboot server."})
			return
		}
		writeJSON(w, http.StatusAccepted, map[string]any{"scheduled": true, "delaySeconds": 3})
	})
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})
	mux.HandleFunc("POST /api/login", auth.loginHandler)
	mux.HandleFunc("GET /api/auth/providers", auth.providersHandler)
	mux.HandleFunc("POST /api/auth/google", auth.googleLoginHandler)
	mux.HandleFunc("POST /api/register", auth.registerHandler)
	mux.HandleFunc("POST /api/logout", auth.logoutHandler)
	mux.HandleFunc("GET /api/me", auth.meHandler)
	mux.HandleFunc("GET /api/vps", func(w http.ResponseWriter, r *http.Request) {
		email := auth.emailFor(r)
		store.mu.Lock()
		defer store.mu.Unlock()
		list := make([]VPS, 0, len(store.data.VPS))
		for _, v := range store.data.VPS {
			if auth.isAdmin(email) || v.Owner == email {
				list = append(list, v)
			}
		}
		writeJSON(w, http.StatusOK, list)
	})
	mux.HandleFunc("GET /api/vps/{id}", func(w http.ResponseWriter, r *http.Request) {
		email := auth.emailFor(r)
		store.mu.Lock()
		defer store.mu.Unlock()
		for _, v := range store.data.VPS {
			if v.ID == r.PathValue("id") && (auth.isAdmin(email) || v.Owner == email) {
				writeJSON(w, http.StatusOK, v)
				return
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
	})
	mux.HandleFunc("POST /api/vps", func(w http.ResponseWriter, r *http.Request) {
		var input struct {
			Name   string `json:"name"`
			Plan   string `json:"plan"`
			Region string `json:"region"`
			CPU    string `json:"cpu"`
			RAM    string `json:"ram"`
			Disk   string `json:"disk"`
		}
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil || strings.TrimSpace(input.Name) == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "name required"})
			return
		}
		store.mu.Lock()
		defer store.mu.Unlock()
		vps := VPS{
			ID:      strconv.FormatInt(time.Now().UnixMilli(), 10),
			Name:    input.Name,
			IP:      fmt.Sprintf("203.0.113.%d", 100+len(store.data.VPS)),
			Plan:    input.Plan,
			Region:  input.Region,
			Status:  "stopped",
			CPU:     input.CPU,
			RAM:     input.RAM,
			Disk:    input.Disk,
			Expires: time.Now().AddDate(1, 0, 0).Format("2006-01-02"),
			Owner:   auth.emailFor(r),
		}
		store.data.VPS = append(store.data.VPS, vps)
		store.saveLocked()
		writeJSON(w, http.StatusCreated, vps)
	})
	mux.HandleFunc("PATCH /api/vps/{id}", func(w http.ResponseWriter, r *http.Request) {
		var input struct {
			Status string `json:"status"`
		}
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "bad body"})
			return
		}
		switch input.Status {
		case "running", "stopped", "restarting":
		default:
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "bad status"})
			return
		}
		email := auth.emailFor(r)
		store.mu.Lock()
		defer store.mu.Unlock()
		for i := range store.data.VPS {
			if store.data.VPS[i].ID == r.PathValue("id") &&
				(auth.isAdmin(email) || store.data.VPS[i].Owner == email) {
				store.data.VPS[i].Status = input.Status
				store.saveLocked()
				writeJSON(w, http.StatusOK, store.data.VPS[i])
				return
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
	})
	mux.HandleFunc("POST /api/orders", func(w http.ResponseWriter, r *http.Request) {
		var input struct {
			Name   string `json:"name"`
			PlanID string `json:"planId"`
			Region string `json:"region"`
		}
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil ||
			strings.TrimSpace(input.Name) == "" || strings.TrimSpace(input.Region) == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "name and region required"})
			return
		}
		plan, ok := orderPlans[input.PlanID]
		if !ok {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "unknown plan"})
			return
		}
		store.mu.Lock()
		defer store.mu.Unlock()
		order := Order{
			ID:        fmt.Sprintf("ord_%d", time.Now().UnixMilli()),
			Name:      input.Name,
			PlanID:    input.PlanID,
			Plan:      plan.Label,
			Region:    input.Region,
			CPU:       plan.CPU,
			RAM:       plan.RAM,
			Disk:      plan.Disk,
			Amount:    plan.Amount,
			Status:    "pending",
			CreatedAt: time.Now().Format(time.RFC3339),
			Owner:     auth.emailFor(r),
		}
		store.data.Orders = append(store.data.Orders, order)
		store.saveLocked()
		writeJSON(w, http.StatusCreated, order)
	})
	mux.HandleFunc("GET /api/orders", func(w http.ResponseWriter, r *http.Request) {
		email := auth.emailFor(r)
		store.mu.Lock()
		defer store.mu.Unlock()
		orders := make([]Order, 0, len(store.data.Orders))
		for _, order := range store.data.Orders {
			if auth.isAdmin(email) || order.Owner == email {
				orders = append(orders, order)
			}
		}
		writeJSON(w, http.StatusOK, orders)
	})
	mux.HandleFunc("GET /api/orders/{id}", func(w http.ResponseWriter, r *http.Request) {
		email := auth.emailFor(r)
		store.mu.Lock()
		defer store.mu.Unlock()
		i := orderIndex(store.data.Orders, r.PathValue("id"))
		if i < 0 || (!auth.isAdmin(email) && store.data.Orders[i].Owner != email) {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
			return
		}
		writeJSON(w, http.StatusOK, store.data.Orders[i])
	})
	mux.HandleFunc("POST /api/orders/{id}/confirm", func(w http.ResponseWriter, r *http.Request) {
		email := auth.emailFor(r)
		store.mu.Lock()
		defer store.mu.Unlock()
		i := orderIndex(store.data.Orders, r.PathValue("id"))
		if i < 0 || (!auth.isAdmin(email) && store.data.Orders[i].Owner != email) {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
			return
		}
		if store.data.Orders[i].Status == "pending" {
			store.data.Orders[i].Status = "review"
			store.saveLocked()
		}
		writeJSON(w, http.StatusOK, store.data.Orders[i])
	})
	mux.HandleFunc("POST /api/orders/{id}/pay", func(w http.ResponseWriter, r *http.Request) {
		if !auth.isAdmin(auth.emailFor(r)) {
			writeJSON(w, http.StatusForbidden, map[string]string{"error": "admin only"})
			return
		}
		store.mu.Lock()
		defer store.mu.Unlock()
		i := orderIndex(store.data.Orders, r.PathValue("id"))
		if i < 0 {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
			return
		}
		order := &store.data.Orders[i]
		if order.Status != "paid" {
			order.Status = "paid"
			store.data.VPS = append(store.data.VPS, VPS{
				ID:      strconv.FormatInt(time.Now().UnixMilli(), 10),
				Name:    order.Name,
				IP:      fmt.Sprintf("203.0.113.%d", 100+len(store.data.VPS)),
				Plan:    order.Plan,
				Region:  order.Region,
				Status:  "running",
				CPU:     order.CPU,
				RAM:     order.RAM,
				Disk:    order.Disk,
				Expires: time.Now().AddDate(1, 0, 0).Format("2006-01-02"),
				Owner:   order.Owner,
			})
			store.saveLocked()
		}
		writeJSON(w, http.StatusOK, *order)
	})
	mux.HandleFunc("GET /api/settings", func(w http.ResponseWriter, _ *http.Request) {
		store.mu.Lock()
		defer store.mu.Unlock()
		writeJSON(w, http.StatusOK, store.data.Settings)
	})
	mux.HandleFunc("PUT /api/settings", func(w http.ResponseWriter, r *http.Request) {
		var input Settings
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "bad body"})
			return
		}
		store.mu.Lock()
		store.data.Settings = input
		store.saveLocked()
		store.mu.Unlock()
		writeJSON(w, http.StatusOK, input)
	})
	mux.HandleFunc("POST /api/console", func(w http.ResponseWriter, r *http.Request) {
		var input struct {
			Command string `json:"command"`
		}
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "bad body"})
			return
		}
		command := strings.TrimSpace(input.Command)
		if host.enabled() {
			if !auth.isAdmin(auth.emailFor(r)) {
				writeJSON(w, http.StatusOK, map[string]string{"output": "Akses konsol hanya untuk admin."})
				return
			}
			ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
			defer cancel()
			out, err := host.Console(ctx, command)
			if err != nil {
				writeJSON(w, http.StatusOK, map[string]string{"output": "Koneksi SSH ke server gagal."})
				return
			}
			writeJSON(w, http.StatusOK, map[string]string{"output": out})
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"output": consoleOutput(command)})
	})
	mux.HandleFunc("POST /api/reset", func(w http.ResponseWriter, r *http.Request) {
		if !auth.isAdmin(auth.emailFor(r)) {
			writeJSON(w, http.StatusForbidden, map[string]string{"error": "admin only"})
			return
		}
		store.mu.Lock()
		store.data = seed()
		store.saveLocked()
		store.mu.Unlock()
		writeJSON(w, http.StatusOK, map[string]bool{"reset": true})
	})

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		public := (r.Method == http.MethodGet && (r.URL.Path == "/api/health" ||
			r.URL.Path == "/api/auth/providers")) ||
			(r.Method == http.MethodPost && (r.URL.Path == "/api/login" ||
				r.URL.Path == "/api/auth/google" ||
				r.URL.Path == "/api/register" || r.URL.Path == "/api/logout"))
		if !public {
			cookie, err := r.Cookie(sessionCookie)
			if err != nil || !auth.valid(cookie.Value) {
				writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
				return
			}
		}
		mux.ServeHTTP(w, r)
	})
}
