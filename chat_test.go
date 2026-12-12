package main

import (
	"encoding/json"
	"strings"
	"testing"
	"time"
)

func TestChat(t *testing.T) {
	var gate chatGate
	t0 := time.Now()
	for _, tc := range []struct {
		ms   int
		msg  string
		want bool
	}{
		{0, "привет", true}, {140, "spam", false}, {600, "Привет", false}, {800, "ok", true},
		{1500, strings.Repeat("x", 141), false}, {1600, "data:audio/unknown;base64,ABCD", false},
		{1700, "data:audio/webm;codecs=opus;base64,YQ==", true}, {2900, "data:audio/mp4;base64,YQ==", true},
		{3500, "a\u202eb", false},
	} {
		raw, _ := json.Marshal(tc.msg)
		if gate.accept(raw, t0.Add(time.Duration(tc.ms)*time.Millisecond)) != tc.want {
			t.Error(tc)
		}
	}
}
