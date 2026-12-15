package main

import (
	"encoding/json"
	"net/http"
	"testing"
)

func createTestOrder(t *testing.T, h http.Handler, cookie *http.Cookie) Order {
	t.Helper()
	rec := doJSON(h, "POST", "/api/orders", `{"name":"srv-bayar","planId":"kvm2","region":"Jakarta"}`, cookie)
	if rec.Code != http.StatusCreated {
		t.Fatalf("create order = %d, body %s", rec.Code, rec.Body.String())
	}
	var order Order
	if err := json.Unmarshal(rec.Body.Bytes(), &order); err != nil {
		t.Fatal(err)
	}
	return order
}

func TestOrdersRequireSession(t *testing.T) {
	h, _ := testHandler(t)
	if rec := doJSON(h, "POST", "/api/orders", `{}`); rec.Code != http.StatusUnauthorized {
		t.Errorf("create order without cookie = %d, want 401", rec.Code)
	}
	if rec := doJSON(h, "GET", "/api/orders", ""); rec.Code != http.StatusUnauthorized {
		t.Errorf("list orders without cookie = %d, want 401", rec.Code)
	}
}

func TestCreateOrderUsesServerPrice(t *testing.T) {
	h, _ := testHandler(t)
	cookie := loginCookie(t, h)
	order := createTestOrder(t, h, cookie)
	if order.Status != "pending" || order.Amount != 89900 || order.Plan != "KVM 2" {
		t.Errorf("order = %+v, want pending KVM 2 89900", order)
	}
	if order.ID == "" || order.CPU != "2 vCPU" || order.RAM != "8 GB" || order.Disk != "100 GB" {
		t.Errorf("order specs = %+v", order)
	}

	rec := doJSON(h, "GET", "/api/orders", "", cookie)
	var list []Order
	_ = json.Unmarshal(rec.Body.Bytes(), &list)
	if len(list) != 1 || list[0].ID != order.ID {
		t.Errorf("list = %+v", list)
	}
}

func TestCreateOrderRejectsUnknownPlan(t *testing.T) {
	h, _ := testHandler(t)
	cookie := loginCookie(t, h)
	rec := doJSON(h, "POST", "/api/orders", `{"name":"srv-x","planId":"nope","region":"Jakarta"}`, cookie)
	if rec.Code != http.StatusBadRequest {
		t.Errorf("unknown plan = %d, want 400", rec.Code)
	}
}

func TestOrderConfirmThenPayProvisionsVps(t *testing.T) {
	h, _ := testHandler(t)
	cookie := loginCookie(t, h)
	order := createTestOrder(t, h, cookie)

	rec := doJSON(h, "POST", "/api/orders/"+order.ID+"/confirm", "", cookie)
	if rec.Code != http.StatusOK {
		t.Fatalf("confirm = %d", rec.Code)
	}
	var confirmed Order
	_ = json.Unmarshal(rec.Body.Bytes(), &confirmed)
	if confirmed.Status != "review" {
		t.Errorf("status after confirm = %q, want review", confirmed.Status)
	}

	rec = doJSON(h, "POST", "/api/orders/"+order.ID+"/pay", "", cookie)
	if rec.Code != http.StatusOK {
		t.Fatalf("pay = %d, body %s", rec.Code, rec.Body.String())
	}
	var paid Order
	_ = json.Unmarshal(rec.Body.Bytes(), &paid)
	if paid.Status != "paid" {
		t.Errorf("status after pay = %q, want paid", paid.Status)
	}

	rec = doJSON(h, "GET", "/api/vps", "", cookie)
	var vps []VPS
	_ = json.Unmarshal(rec.Body.Bytes(), &vps)
	if len(vps) != 3 {
		t.Fatalf("vps count = %d, want 3", len(vps))
	}
	if vps[2].Name != "srv-bayar" || vps[2].Plan != "KVM 2" || vps[2].Status != "running" {
		t.Errorf("provisioned vps = %+v", vps[2])
	}

	doJSON(h, "POST", "/api/orders/"+order.ID+"/pay", "", cookie)
	rec = doJSON(h, "GET", "/api/vps", "", cookie)
	_ = json.Unmarshal(rec.Body.Bytes(), &vps)
	if len(vps) != 3 {
		t.Errorf("pay twice created duplicate vps: %d", len(vps))
	}
}
