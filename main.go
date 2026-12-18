package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net"
	"net/http"
	"net/url"
	"os/exec"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

//go:embed assets/index.html
var page []byte

type peer struct {
	ws  *websocket.Conn
	out chan []byte
	id  string
}
type room struct {
	limit   int
	host    *peer
	players map[string]*peer
}
type message struct {
	Type string          `json:"t"`
	Code string          `json:"code"`
	Data json.RawMessage `json:"d"`
}

var rooms = map[string]*room{}
var lock sync.Mutex
var valid = regexp.MustCompile("^[A-Z2-9]{5}$")

func randomID() string {
	var buf [5]byte
	if _, e := rand.Read(buf[:]); e != nil {
		panic(e)
	}
	for i, b := range buf {
		buf[i] = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b%32]
	}
	return string(buf[:])
}
func (p *peer) send(kind string, id string, d json.RawMessage) {
	data, _ := json.Marshal(map[string]any{"t": kind, "id": id, "d": d})
	select {
	case p.out <- data:
	default:
		p.ws.Close()
	}
}
func (p *peer) writer() {
	tick := time.NewTicker(10 * time.Second)
	defer tick.Stop()
	defer p.ws.Close()
	for {
		select {
		case data, ok := <-p.out:
			if !ok {
				return
			}
			p.ws.SetWriteDeadline(time.Now().Add(4 * time.Second))
			if p.ws.WriteMessage(websocket.TextMessage, data) != nil {
				return
			}
		case <-tick.C:
			if p.ws.WriteControl(websocket.PingMessage, nil, time.Now().Add(3*time.Second)) != nil {
				return
			}
		}
	}
}

var upgrade = websocket.Upgrader{CheckOrigin: func(r *http.Request) bool {
	o := r.Header.Get("Origin")
	u, _ := url.Parse(o)
	return u != nil && (u.Hostname() == "127.0.0.1" || u.Hostname() == "localhost") || o == "null" || o == "file://" || o == "" || u != nil && strings.EqualFold(u.Host, r.Host)
}}

func play(w http.ResponseWriter, r *http.Request) {
	ws, err := upgrade.Upgrade(w, r, nil)
	if err != nil {
		return
	}
	p := &peer{ws, make(chan []byte, 48), randomID()}
	go p.writer()
	defer close(p.out)
	ws.SetReadLimit(65536)
	renew := func() error { return ws.SetReadDeadline(time.Now().Add(30 * time.Second)) }
	ws.SetPongHandler(func(string) error { return renew() })
	ws.SetReadDeadline(time.Now().Add(8 * time.Second))
	var m message
	if ws.ReadJSON(&m) != nil || m.Type != "join" || len(m.Data) > 1600 {
		return
	}
	renew()
	code := m.Code
	lock.Lock()
	var a *room
	if code == "" && len(rooms) < 128 {
		for code = randomID(); rooms[code] != nil; code = randomID() {
		}
		var settings struct {
			Duel bool `json:"duel"`
		}
		json.Unmarshal(m.Data, &settings)
		limit := 15
		if settings.Duel {
			limit = 2
		}
		a = &room{limit, p, map[string]*peer{}}
		rooms[code] = a
	} else if valid.MatchString(code) {
		a = rooms[code]
	}
	if a == nil || len(a.players) >= a.limit {
		lock.Unlock()
		p.send("error", "", nil)
		return
	}
	for a.players[p.id] != nil {
		p.id = randomID()
	}
	a.players[p.id] = p
	p.send("hello", p.id, json.RawMessage(fmt.Sprintf(`{"code":"%s","host":%t}`, code, p == a.host)))
	if a.host != p {
		a.host.send("join", p.id, m.Data)
	}
	lock.Unlock()
	defer func() {
		lock.Lock()
		defer lock.Unlock()
		delete(a.players, p.id)
		if a.host == p {
			delete(rooms, code)
			for _, other := range a.players {
				other.send("end", "", nil)
				other.ws.WriteControl(websocket.CloseMessage, nil, time.Now().Add(time.Millisecond*50))
				other.ws.Close()
			}
		} else if rooms[code] == a {
			a.host.send("leave", p.id, nil)
		}
	}()
	last := time.Now()
	count := 0
	var chat chatGate
	for {
		m = message{}
		if ws.ReadJSON(&m) != nil {
			return
		}
		if time.Since(last) > time.Second {
			last = time.Now()
			count = 0
		}
		count++
		if count > 120 {
			return
		}
		lock.Lock()
		if m.Type == "chat" && chat.accept(m.Data, time.Now()) {
			for _, other := range a.players {
				if other != p {
					other.send("chat", p.id, m.Data)
				}
			}
		}
		if a.host == p && m.Type == "kick" {
			if other := a.players[m.Code]; other != nil && other != p {
				other.send("kicked", p.id, nil)
				time.AfterFunc(250*time.Millisecond, func() { other.ws.Close() })
			}
		} else if a.host == p && m.Type == "frame" {
			for _, other := range a.players {
				if other != p {
					other.send("frame", p.id, m.Data)
				}
			}
		} else if a.host != p && m.Type == "key" && len(m.Data) < 1024 && rooms[code] == a {
			a.host.send("key", p.id, m.Data)
		}
		lock.Unlock()
	}
}
func main() {
	lan := flag.Bool("lan", false, "Allow network play on this computer")
	headless := flag.Bool("server", false, "Skip opening a browser")
	port := flag.Int("port", 8765, "HTTP port")
	flag.Parse()
	host := "127.0.0.1"
	if *lan {
		host = "0.0.0.0"
	}
	l, e := net.Listen("tcp4", fmt.Sprintf("%s:%d", host, *port))
	if e != nil && !*lan {
		l, e = net.Listen("tcp4", "127.0.0.1:0")
	}
	if e != nil {
		log.Fatal(e)
	}
	*port = l.Addr().(*net.TCPAddr).Port
	local := fmt.Sprintf("http://127.0.0.1:%d/", *port)
	addresses := []string{}
	fmt.Println("PEROBAH!   ", local, "   Ctrl+C = stop")
	if *lan {
		addrs, _ := net.InterfaceAddrs()
		for _, addr := range addrs {
			if n, ok := addr.(*net.IPNet); ok && n.IP.To4() != nil && !n.IP.IsLoopback() {
				addresses = append(addresses, fmt.Sprintf("%s:%d", n.IP, *port))
				fmt.Printf("LAN: http://%s:%d/\n", n.IP, *port)
			}
		}
	}
	http.HandleFunc("/ws", play)
	http.HandleFunc("/lan", func(w http.ResponseWriter, r *http.Request) {
		host, _, _ := net.SplitHostPort(r.RemoteAddr)
		if !net.ParseIP(host).IsLoopback() {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(addresses)
	})
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Write(page)
	})
	if !*headless {
		if runtime.GOOS == "windows" {
			exec.Command("rundll32", "url.dll,FileProtocolHandler", local).Start()
		} else {
			exec.Command("xdg-open", local).Start()
		}
	}
	s := http.Server{ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(s.Serve(l))
}
