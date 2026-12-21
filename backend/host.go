package main

import (
	"context"
	"fmt"
	"log"
	"net"
	"os"
	"strconv"
	"strings"
	"time"

	"golang.org/x/crypto/ssh"
)

// HostConfig menyimpan kredensial SSH ke VPS Hostinger milik admin.
// Semua koneksi dilakukan dari backend; kunci tidak pernah dikirim ke browser.
type HostConfig struct {
	Host    string
	Port    string
	User    string
	KeyPath string
	HostKey string
}

type Host struct {
	cfg HostConfig
}

type HostLive struct {
	Connected     bool    `json:"connected"`
	Error         string  `json:"error,omitempty"`
	Hostname      string  `json:"hostname,omitempty"`
	OS            string  `json:"os,omitempty"`
	Kernel        string  `json:"kernel,omitempty"`
	UptimeSeconds int64   `json:"uptimeSeconds,omitempty"`
	Load1         float64 `json:"load1,omitempty"`
	CPUCores      int     `json:"cpuCores,omitempty"`
	CPUUsagePct   int     `json:"cpuUsagePct"`
	MemTotalMB    int64   `json:"memTotalMB,omitempty"`
	MemUsedMB     int64   `json:"memUsedMB,omitempty"`
	DiskTotalGB   float64 `json:"diskTotalGB,omitempty"`
	DiskUsedGB    float64 `json:"diskUsedGB,omitempty"`
	DiskUsagePct  int     `json:"diskUsagePct"`
	UpdatedAt     string  `json:"updatedAt,omitempty"`
}

func newHostFromEnv() *Host {
	port := strings.TrimSpace(os.Getenv("VPS_SSH_PORT"))
	if port == "" {
		port = "22"
	}
	user := strings.TrimSpace(os.Getenv("VPS_SSH_USER"))
	if user == "" {
		user = "root"
	}
	keyPath := strings.TrimSpace(os.Getenv("VPS_SSH_KEY"))
	if keyPath == "" {
		keyPath = "/run/secrets/vps_ed25519"
	}
	return &Host{cfg: HostConfig{
		Host:    strings.TrimSpace(os.Getenv("VPS_SSH_HOST")),
		Port:    port,
		User:    user,
		KeyPath: keyPath,
		HostKey: strings.TrimSpace(os.Getenv("VPS_SSH_HOST_KEY")),
	}}
}

func (h *Host) enabled() bool {
	return h != nil && h.cfg.Host != "" && h.cfg.KeyPath != ""
}

func (h *Host) hostKeyCallback() (ssh.HostKeyCallback, string, error) {
	if h.cfg.HostKey == "" {
		return ssh.InsecureIgnoreHostKey(), "", nil
	}
	pub, _, _, _, err := ssh.ParseAuthorizedKey([]byte(h.cfg.HostKey))
	if err != nil {
		return nil, "", fmt.Errorf("host key tidak valid")
	}
	return ssh.FixedHostKey(pub), pub.Type(), nil
}

func (h *Host) run(ctx context.Context, command string) (string, error) {
	if !h.enabled() {
		return "", fmt.Errorf("ssh belum dikonfigurasi")
	}
	rawKey, err := os.ReadFile(h.cfg.KeyPath)
	if err != nil {
		log.Printf("host ssh: read key: %v", err)
		return "", fmt.Errorf("kunci ssh tidak dapat dibaca")
	}
	signer, err := ssh.ParsePrivateKey(rawKey)
	if err != nil {
		log.Printf("host ssh: parse key: %v", err)
		return "", fmt.Errorf("kunci ssh tidak valid")
	}
	hostKey, hostKeyAlgo, err := h.hostKeyCallback()
	if err != nil {
		log.Printf("host ssh: host key: %v", err)
		return "", err
	}
	cfg := &ssh.ClientConfig{
		User:            h.cfg.User,
		Auth:            []ssh.AuthMethod{ssh.PublicKeys(signer)},
		HostKeyCallback: hostKey,
		Timeout:         5 * time.Second,
	}
	if hostKeyAlgo != "" {
		cfg.HostKeyAlgorithms = []string{hostKeyAlgo}
	}
	addr := net.JoinHostPort(h.cfg.Host, h.cfg.Port)
	client, err := ssh.Dial("tcp", addr, cfg)
	if err != nil {
		log.Printf("host ssh: dial %s: %v", addr, err)
		return "", fmt.Errorf("gagal terhubung ke server")
	}
	defer client.Close()

	session, err := client.NewSession()
	if err != nil {
		return "", fmt.Errorf("gagal membuka sesi ssh")
	}
	defer session.Close()

	type result struct {
		out []byte
		err error
	}
	done := make(chan result, 1)
	go func() {
		out, err := session.CombinedOutput(command)
		done <- result{out: out, err: err}
	}()
	select {
	case <-ctx.Done():
		_ = session.Close()
		return "", fmt.Errorf("waktu koneksi ke server habis")
	case <-time.After(12 * time.Second):
		_ = session.Close()
		return "", fmt.Errorf("waktu koneksi ke server habis")
	case res := <-done:
		if res.err != nil {
			return "", fmt.Errorf("perintah server gagal")
		}
		return strings.TrimRight(string(res.out), "\r\n"), nil
	}
}

const hostMetricsScript = `LC_ALL=C
echo "HOSTNAME=$(hostname 2>/dev/null)"
echo "OS=$(. /etc/os-release 2>/dev/null; printf '%s' "$PRETTY_NAME")"
echo "KERNEL=$(uname -r)"
echo "UPTIME=$(awk '{printf "%d", $1}' /proc/uptime 2>/dev/null)"
echo "LOAD1=$(awk '{print $1}' /proc/loadavg 2>/dev/null)"
echo "CPUS=$(nproc 2>/dev/null || grep -c '^processor' /proc/cpuinfo 2>/dev/null)"
read _ a b c d e f g h i j < /proc/stat
t1=$((a+b+c+d+e+f+g+h)); i1=$((d+e))
sleep 0.35
read _ a b c d e f g h i j < /proc/stat
t2=$((a+b+c+d+e+f+g+h)); i2=$((d+e))
echo "CPU_USAGE=$(awk -v t1="$t1" -v t2="$t2" -v i1="$i1" -v i2="$i2" 'BEGIN{d=t2-t1; u=i2-i1; if(d>0){v=(1-u/d)*100; if(v<0)v=0; if(v>100)v=100; printf "%.0f", v} else printf "0"}')"
awk '/^MemTotal:/{t=$2} /^MemAvailable:/{a=$2} END{printf "MEM_TOTAL_KB=%d\nMEM_USED_KB=%d\n", t, t-a}' /proc/meminfo
echo "DISK=$(df -Pk / | awk 'NR==2{printf "%s %s %s", $2, $3, $5}')"
echo "UPDATED=$(date +%s)"`

func parseHostMetrics(raw string) HostLive {
	live := HostLive{Connected: true}
	values := map[string]string{}
	for _, line := range strings.Split(raw, "\n") {
		line = strings.TrimSpace(line)
		key, val, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		values[strings.TrimSpace(key)] = strings.TrimSpace(val)
	}
	live.Hostname = values["HOSTNAME"]
	live.OS = values["OS"]
	live.Kernel = values["KERNEL"]
	live.UptimeSeconds, _ = strconv.ParseInt(values["UPTIME"], 10, 64)
	live.Load1, _ = strconv.ParseFloat(values["LOAD1"], 64)
	live.CPUCores, _ = strconv.Atoi(values["CPUS"])
	live.CPUUsagePct, _ = strconv.Atoi(values["CPU_USAGE"])
	memTotalKB, _ := strconv.ParseInt(values["MEM_TOTAL_KB"], 10, 64)
	memUsedKB, _ := strconv.ParseInt(values["MEM_USED_KB"], 10, 64)
	live.MemTotalMB = memTotalKB / 1024
	live.MemUsedMB = memUsedKB / 1024

	diskFields := strings.Fields(values["DISK"])
	if len(diskFields) >= 3 {
		totalKB, _ := strconv.ParseFloat(diskFields[0], 64)
		usedKB, _ := strconv.ParseFloat(diskFields[1], 64)
		live.DiskTotalGB = round1(totalKB / 1024 / 1024)
		live.DiskUsedGB = round1(usedKB / 1024 / 1024)
		live.DiskUsagePct, _ = strconv.Atoi(strings.TrimSuffix(diskFields[2], "%"))
	}
	if live.Hostname == "" && live.OS == "" && live.Kernel == "" {
		return HostLive{Connected: false, Error: "Data server tidak dapat dibaca."}
	}
	live.UpdatedAt = time.Now().Format(time.RFC3339)
	return live
}

func round1(v float64) float64 {
	return float64(int(v*10+0.5)) / 10
}

func (h *Host) Live(ctx context.Context) HostLive {
	if !h.enabled() {
		return HostLive{Connected: false, Error: "VPS belum terhubung ke panel."}
	}
	raw, err := h.run(ctx, hostMetricsScript)
	if err != nil {
		return HostLive{Connected: false, Error: "VPS tidak dapat dihubungi saat ini."}
	}
	return parseHostMetrics(raw)
}

// Console hanya mengizinkan perintah baca yang aman dijalankan lewat SSH root.
func (h *Host) Console(ctx context.Context, command string) (string, error) {
	switch command {
	case "", "clear":
		return "", nil
	case "help":
		return "Hostinger shell. Perintah: uptime, whoami, hostname, pwd, ls, date, df -h, free -m, uname -a, clear", nil
	case "whoami", "pwd", "hostname", "ls", "date", "uptime", "uname -a", "df -h", "free -m":
		return h.run(ctx, command)
	default:
		return fmt.Sprintf("bash: %s: command not found", command), nil
	}
}

// Reboot menjadwalkan reboot nyata di VPS beberapa detik setelah respons dikirim.
func (h *Host) Reboot(ctx context.Context) error {
	if !h.enabled() {
		return fmt.Errorf("ssh belum dikonfigurasi")
	}
	command := `if command -v systemd-run >/dev/null 2>&1 && systemd-run --quiet --collect --on-active=3s systemctl reboot >/dev/null 2>&1; then echo scheduled; else shutdown -r +1 >/dev/null 2>&1 && echo scheduled; fi`
	out, err := h.run(ctx, command)
	if err != nil {
		return err
	}
	if !strings.Contains(out, "scheduled") {
		return fmt.Errorf("reboot tidak dapat dijadwalkan")
	}
	return nil
}
