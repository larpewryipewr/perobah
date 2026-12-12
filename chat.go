package main

import (
	"encoding/json"
	"regexp"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

var voiceMessage = regexp.MustCompile(`^data:audio/(webm(;codecs=opus)?|mp4(;codecs=mp4a\.40\.2)?);base64,[a-zA-Z0-9+/]+={0,2}$`)

type chatGate struct {
	at   time.Time
	last string
}

func (g *chatGate) accept(raw json.RawMessage, now time.Time) bool {
	if len(raw) >= 30000 || now.Sub(g.at) < 450*time.Millisecond {
		return false
	}
	var msg string
	if json.Unmarshal(raw, &msg) != nil {
		return false
	}
	if strings.HasPrefix(msg, "data:audio/") {
		if len(msg) > 29500 || !voiceMessage.MatchString(msg) {
			return false
		}
		msg = ""
	} else {
		msg = strings.TrimSpace(msg)
		if msg == "" || utf8.RuneCountInString(msg) > 140 || strings.IndexFunc(msg, func(r rune) bool { return unicode.IsControl(r) || unicode.Is(unicode.Cf, r) }) >= 0 {
			return false
		}
		if strings.EqualFold(msg, g.last) && now.Sub(g.at) < 3*time.Second {
			return false
		}
	}
	g.at, g.last = now, msg
	return true
}
