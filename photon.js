import Photon from 'photon-realtime'
export const appId = typeof __PB_PHOTON_ID__ === 'string' ? __PB_PHOTON_ID__ : ''
const LB = Photon.LoadBalancing.LoadBalancingClient
export function photonSocket(region) {
  let client = new LB(Photon.ConnectionProtocol.Wss, appId, 'perobah-1.3')
  let code,
    host,
    master,
    profile,
    closed = false,
    joined = false,
    denied = new Set()
  const sock = {
    readyState: 0,
    bufferedAmount: 0,
    close() {
      if (closed) return
      closed = true
      sock.readyState = 3
      try {
        client.disconnect()
      } catch {}
    },
    send(payload) {
      let msg = JSON.parse(payload)
      if (msg.t === 'chat') return client.raiseEvent(15, payload)
      if (msg.t === 'join') {
        code = msg.code
        profile = msg.d
        host = !code
        if (host) {
          code = Array.from(
            crypto.getRandomValues(new Uint8Array(5)),
            (n) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32],
          ).join('')
          client.createRoom('PB-' + code, {
            maxPlayers: profile.duel ? 2 : 15,
            isVisible: false,
            isOpen: true,
          })
        } else client.joinRoom('PB-' + code)
      } else if (host && msg.t === 'frame') client.raiseEvent(12, payload)
      else if (!host && msg.t === 'key') client.raiseEvent(13, payload, { targetActors: [master] })
      else if (host && msg.t === 'kick') {
        let n = Number(msg.code)
        if (n !== master) {
          denied.add(n)
          client.raiseEvent(14, 'kick', { targetActors: [n] })
          deliver('leave', String(n), null)
        }
      }
    },
  }
  function deliver(t, id, d) {
    if (!closed) sock.onmessage?.({ data: JSON.stringify({ t, id, d }) })
  }
  function stop(reason) {
    if (!closed) {
      sock.close()
      sock.onclose?.({ reason })
    }
  }
  client.onError = (n) => stop('Photon ' + n)
  client.onOperationResponse = (n) => {
    if (n) stop('Photon ' + n)
  }
  client.onStateChange = (state) => {
    if (closed) return
    if (state === LB.State.JoinedLobby && !code) {
      sock.readyState = 1
      sock.onopen?.()
    }
    if (state === LB.State.Joined && !joined) {
      joined = true
      const nr = client.myActor().actorNr
      master = client.myRoomMasterActorNr()
      if (host) master = nr
      deliver('hello', String(nr), { host, code })
      if (!host) client.raiseEvent(11, JSON.stringify(profile), { targetActors: [master] })
    }
    if (state === LB.State.Error || state === LB.State.Disconnected) stop('Photon')
  }
  client.onActorLeave = (actor) => {
    if (actor.actorNr === master && !host) stop('Photon')
    else if (host && !denied.has(actor.actorNr)) deliver('leave', String(actor.actorNr), null)
  }
  client.onEvent = (event, payload, nr) => {
    if (closed || denied.has(nr) || typeof payload !== 'string') return
    try {
      if (event === 15 && payload.length < 30000) deliver('chat', String(nr), JSON.parse(payload).d)
      if (host && event === 11 && payload.length < 1600) deliver('join', String(nr), JSON.parse(payload))
      if (host && event === 13 && payload.length < 1024) deliver('key', String(nr), JSON.parse(payload).d)
      if (!host && nr === master && event === 12) sock.onmessage?.({ data: payload })
      if (!host && nr === master && event === 14) deliver('kicked', '', null)
    } catch {}
  }
  queueMicrotask(() => {
    if (!closed)
      try {
        client.connectToRegionMaster(region)
      } catch {
        stop('Photon')
      }
  })
  return sock
}
