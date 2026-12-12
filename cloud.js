const key = typeof __PB_FIREBASE_KEY__ === 'string' ? __PB_FIREBASE_KEY__ : ''
const project = typeof __PB_FIREBASE_PROJECT__ === 'string' ? __PB_FIREBASE_PROJECT__ : ''
export const configured = !!(key && project)
const path =
  'https://firestore.googleapis.com/v1/projects/' +
  project +
  '/databases/(default)/documents/perobahWallets/'
async function request(url, opts = {}, allowMissing = false) {
  let controller = new AbortController(),
    timeout = setTimeout(() => controller.abort(), 9000)
  try {
    let res = await fetch(url, { ...opts, signal: controller.signal })
    let data = await res.json()
    if (
      res.status === 404 &&
      allowMissing &&
      data.error?.status === 'NOT_FOUND' &&
      /document/i.test(data.error.message)
    )
      return null
    if (!res.ok) throw Error(data.error?.message?.split(' ')[0] || 'HTTP_' + res.status)
    return data
  } finally {
    clearTimeout(timeout)
  }
}
async function account() {
  let session = JSON.parse(localStorage.getItem('pbAuth') || 'null')
  if (session && session.until > Date.now()) return session
  let sign = session
    ? await request('https://securetoken.googleapis.com/v1/token?key=' + key, {
        method: 'POST',
        body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: session.refresh }),
      })
    : await request('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + key, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true }),
      })
  session = {
    email: session?.email || '',
    uid: sign.localId || sign.user_id,
    token: sign.idToken || sign.id_token,
    refresh: sign.refreshToken || sign.refresh_token,
    until: Date.now() + 3300000,
  }
  if (!session.token || !session.uid) throw Error('AUTH')
  localStorage.setItem('pbAuth', JSON.stringify(session))
  return session
}
let queue = Promise.resolve()
export function syncWallet(profile, save, status) {
  queue = queue
    .then(async () => {
      status('sync')
      let { uid, token } = await account()
      const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }
      let url = path + uid
      const remote = await request(url, { headers }, true)
      const base = Number(localStorage.getItem('pbBase') ?? profile.coins)
      const coins = profile.coins
      const value = remote ? Number(remote.fields.coins.integerValue) + coins - base : coins
      if (!Number.isSafeInteger(value) || value < 0) throw Error('CONFLICT')
      if (!remote || value !== Number(remote.fields.coins.integerValue)) {
        let pre = remote ? 'updateTime=' + encodeURIComponent(remote.updateTime) : 'exists=false'
        await request(url + '?currentDocument.' + pre, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ fields: { coins: { integerValue: String(value) } } }),
        })
      }
      profile.coins += value - coins
      localStorage.setItem('pbBase', String(value))
      save()
      if (Array.isArray(profile.owned)) {
        try {
          const u = url.replace('perobahWallets', 'perobahProfiles')
          const doc = await request(u, { headers }, true)
          const fields = doc?.fields
          const remoteItems = JSON.parse(fields?.items?.stringValue || '[]')
          profile.owned = [...new Set([...profile.owned, ...remoteItems.filter(Number.isInteger)])]
          profile.fest = profile.owned.includes(11)
          profile.xp = Math.max(profile.xp, Number(fields?.xp?.integerValue || 0))
          const items = JSON.stringify(profile.owned)
          if (items !== fields?.items?.stringValue || Number(fields?.xp?.integerValue) !== profile.xp)
            await request(
              u +
                '?currentDocument.' +
                (doc ? 'updateTime=' + encodeURIComponent(doc.updateTime) : 'exists=false'),
              {
                headers,
                method: 'PATCH',
                body: JSON.stringify({
                  fields: { xp: { integerValue: String(profile.xp) }, items: { stringValue: items } },
                }),
              },
            )
          profile.synced = true
        } catch {
          profile.synced = false
        }
        save()
      }
      status('ok')
    })
    .catch((err) => status('local', String(err.message).slice(0, 55)))
  return queue
}
export const identity = () => {
  try {
    return JSON.parse(localStorage.getItem('pbAuth'))
  } catch {
    return null
  }
}
export async function changeAccount(action, email, password) {
  await queue
  let old = identity()
  let next,
    storage = localStorage
  if (action === 'logout') {
    next = JSON.parse(storage.getItem('pbGuest') || 'null')
  } else {
    const link = action === 'link'
    if (link) old = await account()
    const response =
      action === 'google'
        ? await googleLogin()
        : await request(
            'https://identitytoolkit.googleapis.com/v1/accounts:' +
              (link ? 'update' : 'signInWithPassword') +
              '?key=' +
              key,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email,
                password,
                returnSecureToken: true,
                ...(link ? { idToken: old.token } : {}),
              }),
            },
          )
    if (!response.localId || !response.idToken || !response.refreshToken) throw Error('AUTH')
    next = {
      uid: response.localId,
      token: response.idToken,
      refresh: response.refreshToken,
      until: Date.now() + 3300000,
      email: response.email || email,
    }
    if (link) {
      if (next.uid !== old.uid) throw Error('AUTH')
      storage.setItem('pbAuth', JSON.stringify(next))
      storage.removeItem('pbGuest')
      return
    }
    if (!old?.email) storage.setItem('pbGuest', JSON.stringify(old))
  }
  const slot = (s) => 'pbProfile/' + (s?.uid || 'offline')
  storage.setItem(
    slot(old),
    JSON.stringify({ data: storage.getItem('perobah'), base: storage.getItem('pbBase') }),
  )
  const saved = JSON.parse(storage.getItem(slot(next)) || '{}')
  for (const [k, v] of [
    ['perobah', saved.data],
    ['pbBase', saved.base],
    ['pbAuth', next ? JSON.stringify(next) : null],
  ]) {
    if (v == null) storage.removeItem(k)
    else storage.setItem(k, v)
  }
  storage.removeItem(slot(next))
  if (action === 'logout') storage.removeItem('pbGuest')
}
async function googleLogin() {
  if (!/^https?:$/.test(location.protocol) || /; wv\)/.test(navigator.userAgent))
    throw Error('Google • открой игру в браузере через HTTPS или localhost')
  const base = 'https://www.gstatic.com/firebasejs/10.14.1/'
  const [core, auth] = await Promise.all([
    import(base + 'firebase-app.js'),
    import(base + 'firebase-auth.js'),
  ])
  const app = core.initializeApp({
    apiKey: key,
    authDomain: project + '.firebaseapp.com',
    projectId: project,
    appId: typeof __PB_FIREBASE_APP__ === 'string' ? __PB_FIREBASE_APP__ : '',
  })
  const client = auth.getAuth(app)
  await auth.setPersistence(client, auth.inMemoryPersistence)
  const { user } = await auth.signInWithPopup(client, new auth.GoogleAuthProvider())
  return {
    localId: user.uid,
    idToken: await user.getIdToken(),
    refreshToken: user.refreshToken,
    email: user.email,
  }
}
