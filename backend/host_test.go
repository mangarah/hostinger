package main

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

func TestParseHostMetrics(t *testing.T) {
	raw := strings.Join([]string{
		"HOSTNAME=srv1926845",
		"OS=Ubuntu 24.04.1 LTS",
		"KERNEL=6.8.0-40-generic",
		"UPTIME=3628801",
		"LOAD1=0.42",
		"CPUS=4",
		"CPU_USAGE=7",
		"MEM_TOTAL_KB=8192",
		"MEM_USED_KB=2048",
		"DISK=104857600 20971520 20%",
		"UPDATED=1797839465",
	}, "\n")
	live := parseHostMetrics(raw)
	if !live.Connected {
		t.Fatal("expected connected")
	}
	if live.Hostname != "srv1926845" || live.OS != "Ubuntu 24.04.1 LTS" || live.Kernel != "6.8.0-40-generic" {
		t.Errorf("host info = %+v", live)
	}
	if live.UptimeSeconds != 3628801 || live.CPUCores != 4 || live.CPUUsagePct != 7 {
		t.Errorf("usage = %+v", live)
	}
	if live.MemTotalMB != 8 || live.MemUsedMB != 2 {
		t.Errorf("memory = %d/%d MB", live.MemUsedMB, live.MemTotalMB)
	}
	if live.DiskTotalGB != 100 || live.DiskUsedGB != 20 || live.DiskUsagePct != 20 {
		t.Errorf("disk = %+v", live)
	}
	if live.UpdatedAt == "" {
		t.Error("updatedAt should be set")
	}
}

func TestParseHostMetricsRejectsEmpty(t *testing.T) {
	live := parseHostMetrics("")
	if live.Connected {
		t.Error("empty metrics must not be connected")
	}
}

func TestHostLiveRequiresAdminSession(t *testing.T) {
	h, _ := testHandler(t)
	if rec := doJSON(h, "GET", "/api/host/live", ""); rec.Code != http.StatusUnauthorized {
		t.Errorf("no session = %d, want 401", rec.Code)
	}

	// User biasa tidak boleh melihat data server admin.
	registerRec := doJSON(h, "POST", "/api/register", `{"name":"User","email":"user@example.test","password":"rahasia123"}`)
	if registerRec.Code != http.StatusCreated {
		t.Fatalf("register = %d", registerRec.Code)
	}
	var userCookie *http.Cookie
	for _, c := range registerRec.Result().Cookies() {
		if c.Name == sessionCookie {
			userCookie = c
		}
	}
	if rec := doJSON(h, "GET", "/api/host/live", "", userCookie); rec.Code != http.StatusForbidden {
		t.Errorf("non-admin live = %d, want 403", rec.Code)
	}

	// Tanpa konfigurasi SSH, admin tetap dapat respons connected=false.
	adminCookie := loginCookie(t, h)
	rec := doJSON(h, "GET", "/api/host/live", "", adminCookie)
	if rec.Code != http.StatusOK {
		t.Fatalf("admin live = %d, want 200", rec.Code)
	}
	var live HostLive
	if err := json.Unmarshal(rec.Body.Bytes(), &live); err != nil {
		t.Fatalf("decode live: %v", err)
	}
	if live.Connected {
		t.Error("host should be disconnected when SSH env is not configured")
	}
}

func TestHostRebootRequiresAdminAndConfiguredHost(t *testing.T) {
	h, _ := testHandler(t)
	if rec := doJSON(h, "POST", "/api/host/reboot", ""); rec.Code != http.StatusUnauthorized {
		t.Errorf("no session reboot = %d, want 401", rec.Code)
	}
	reg := doJSON(h, "POST", "/api/register", `{"name":"User","email":"user2@example.test","password":"rahasia123"}`)
	var userCookie *http.Cookie
	for _, c := range reg.Result().Cookies() {
		if c.Name == sessionCookie {
			userCookie = c
		}
	}
	if rec := doJSON(h, "POST", "/api/host/reboot", "", userCookie); rec.Code != http.StatusForbidden {
		t.Errorf("non-admin reboot = %d, want 403", rec.Code)
	}
	adminCookie := loginCookie(t, h)
	if rec := doJSON(h, "POST", "/api/host/reboot", "", adminCookie); rec.Code != http.StatusServiceUnavailable {
		t.Errorf("reboot with host disabled = %d, want 503", rec.Code)
	}
}
