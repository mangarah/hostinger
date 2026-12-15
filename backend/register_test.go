package main

import (
	"encoding/json"
	"net/http"
	"path/filepath"
	"testing"
)

func registerHandlerForTest(t *testing.T) (http.Handler, *Store) {
	t.Helper()
	store := newStore(filepath.Join(t.TempDir(), "store.json"))
	return newHandler(store, newAuth("demo@namahost.test", "namahost123", store)), store
}

func registerUser(t *testing.T, h http.Handler, email, password string) *http.Cookie {
	t.Helper()
	rec := doJSON(h, "POST", "/api/register",
		`{"name":"User Baru","email":"`+email+`","password":"`+password+`"}`)
	if rec.Code != http.StatusCreated {
		t.Fatalf("register = %d, body %s", rec.Code, rec.Body.String())
	}
	for _, c := range rec.Result().Cookies() {
		if c.Name == sessionCookie {
			return c
		}
	}
	t.Fatal("register did not set session cookie")
	return nil
}

func TestRegisterCreatesAccountAndSession(t *testing.T) {
	h, _ := registerHandlerForTest(t)
	cookie := registerUser(t, h, "baru@example.test", "rahasia123")

	rec := doJSON(h, "GET", "/api/me", "", cookie)
	var me map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &me)
	if me["email"] != "baru@example.test" || me["admin"] != false {
		t.Errorf("me = %+v", me)
	}

	rec = doJSON(h, "GET", "/api/vps", "", cookie)
	var vps []VPS
	_ = json.Unmarshal(rec.Body.Bytes(), &vps)
	if len(vps) != 0 {
		t.Errorf("new user sees %d demo VPS, want 0", len(vps))
	}
}

func TestRegisterRejectsDuplicateAndWeakPassword(t *testing.T) {
	h, _ := registerHandlerForTest(t)
	registerUser(t, h, "dup@example.test", "rahasia123")

	rec := doJSON(h, "POST", "/api/register", `{"name":"Dup","email":"dup@example.test","password":"rahasia123"}`)
	if rec.Code != http.StatusConflict {
		t.Errorf("duplicate = %d, want 409", rec.Code)
	}
	rec = doJSON(h, "POST", "/api/register", `{"name":"Lemah","email":"lemah@example.test","password":"123"}`)
	if rec.Code != http.StatusBadRequest {
		t.Errorf("weak password = %d, want 400", rec.Code)
	}
	rec = doJSON(h, "POST", "/api/register", `{"name":"Tanpa Email","password":"rahasia123"}`)
	if rec.Code != http.StatusBadRequest {
		t.Errorf("missing email = %d, want 400", rec.Code)
	}
}

func TestRegisteredUserCanLogin(t *testing.T) {
	h, _ := registerHandlerForTest(t)
	registerUser(t, h, "login@example.test", "rahasia123")

	rec := doJSON(h, "POST", "/api/login", `{"email":"login@example.test","password":"salah"}`)
	if rec.Code != http.StatusUnauthorized {
		t.Errorf("wrong password = %d, want 401", rec.Code)
	}
	rec = doJSON(h, "POST", "/api/login", `{"email":"LOGIN@example.test","password":"rahasia123"}`)
	if rec.Code != http.StatusOK {
		t.Errorf("correct login = %d, want 200", rec.Code)
	}
}

func TestOrderOwnershipAndAdminPays(t *testing.T) {
	h, _ := registerHandlerForTest(t)
	demo := loginCookie(t, h)
	user := registerUser(t, h, "pembeli@example.test", "rahasia123")
	other := registerUser(t, h, "lain@example.test", "rahasia123")

	rec := doJSON(h, "POST", "/api/orders", `{"name":"srv-milik","planId":"kvm1","region":"Jakarta"}`, user)
	if rec.Code != http.StatusCreated {
		t.Fatalf("create order = %d", rec.Code)
	}
	var order Order
	_ = json.Unmarshal(rec.Body.Bytes(), &order)
	if order.Owner != "pembeli@example.test" {
		t.Errorf("order owner = %q", order.Owner)
	}

	doJSON(h, "POST", "/api/orders/"+order.ID+"/confirm", "", user)
	if rec := doJSON(h, "POST", "/api/orders/"+order.ID+"/pay", "", user); rec.Code != http.StatusForbidden {
		t.Errorf("non-admin pay = %d, want 403", rec.Code)
	}

	rec = doJSON(h, "GET", "/api/orders", "", other)
	var otherOrders []Order
	_ = json.Unmarshal(rec.Body.Bytes(), &otherOrders)
	if len(otherOrders) != 0 {
		t.Errorf("other user sees %d orders, want 0", len(otherOrders))
	}
	rec = doJSON(h, "GET", "/api/orders", "", demo)
	var allOrders []Order
	_ = json.Unmarshal(rec.Body.Bytes(), &allOrders)
	if len(allOrders) != 1 {
		t.Errorf("admin sees %d orders, want 1", len(allOrders))
	}

	if rec := doJSON(h, "POST", "/api/orders/"+order.ID+"/pay", "", demo); rec.Code != http.StatusOK {
		t.Fatalf("admin pay = %d", rec.Code)
	}
	rec = doJSON(h, "GET", "/api/vps", "", user)
	var userVps []VPS
	_ = json.Unmarshal(rec.Body.Bytes(), &userVps)
	if len(userVps) != 1 || userVps[0].Name != "srv-milik" {
		t.Errorf("user vps = %+v", userVps)
	}
}
