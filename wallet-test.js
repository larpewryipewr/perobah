import { syncWallet } from './cloud.js'
import assert from 'node:assert/strict'
const store = new Map()
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }
let coins,
  change = 0,
  offline = false
globalThis.fetch = async (url, options) => {
  if (offline) throw Error('offline')
  const reply = (status, obj) => ({ ok: status < 300, status, json: async () => obj })
  if (url.includes('accounts:signUp'))
    return reply(200, { localId: 'mock', idToken: 'test', refreshToken: 'test' })
  assert(url.includes('perobahWallets/mock'))
  assert.equal(options.headers.Authorization, 'Bearer test')
  if (options.method === 'PATCH') {
    assert(url.includes(change ? 'currentDocument.updateTime=' + change : 'currentDocument.exists=false'))
    coins = Number(JSON.parse(options.body).fields.coins.integerValue)
    change++
  }
  if (!change) return reply(404, { error: { status: 'NOT_FOUND', message: 'Document missing' } })
  return reply(200, { fields: { coins: { integerValue: String(coins) } }, updateTime: String(change) })
}
let p = { coins: 120 },
  status
const sync = () =>
  syncWallet(
    p,
    () => {},
    (s) => (status = s),
  )
await sync()
assert.equal(coins, 120)
assert.equal(status, 'ok')
p.coins -= 90
await sync()
assert.equal(coins, 30)
offline = true
p.coins += 100
await sync()
assert.equal(status, 'local')
assert.equal(coins, 30)
coins += 10
change++
offline = false
await sync()
assert.equal(coins, 140)
assert.equal(p.coins, 140)
console.log('PASS mock Firebase Auth, Firestore creation, spend and offline recovery')
import { identity, changeAccount } from './cloud.js'
localStorage.removeItem = (k) => store.delete(k)
store.set('perobah', JSON.stringify({ name: 'one', coins: 140, xp: 70 }))
const password = 'local-mock-only'
globalThis.fetch = async (url, options) => {
  const body = JSON.parse(options.body)
  assert.equal(body.password, password)
  let uid = body.email === 'test@example.invalid' ? 'mock' : 'other'
  if (url.includes('accounts:update')) assert.equal(body.idToken, 'test')
  else assert(url.includes('accounts:signInWithPassword'))
  return {
    ok: true,
    json: async () => ({
      localId: uid,
      idToken: 'mockToken',
      refreshToken: 'mockRenew',
      email: body.email,
    }),
  }
}
await changeAccount('link', 'test@example.invalid', password)
assert.equal(identity().uid, 'mock')
await changeAccount('logout')
assert(!identity() && !store.has('perobah') && !store.has('pbBase'))
store.set('perobah', 'guest')
await changeAccount('login', 'other@example.invalid', password)
assert.equal(identity().uid, 'other')
assert(!store.has('perobah'))
await changeAccount('logout')
assert.equal(store.get('perobah'), 'guest')
await changeAccount('login', 'test@example.invalid', password)
assert.equal(JSON.parse(store.get('perobah')).xp, 70)
assert.equal(store.get('pbBase'), '140')
assert(![...store.values()].some((s) => s.includes(password)))
console.log('PASS mocked account linking, separate profiles, sign out, login and balance')
let fields = { xp: { integerValue: '220' }, items: { stringValue: '[0,6,323]' } }
globalThis.fetch = async (url, options) => {
  assert(url.includes('perobahWallets/mock') || url.includes('perobahProfiles/mock'))
  if (url.includes('perobahWallets'))
    return { ok: true, json: async () => ({ fields: { coins: { integerValue: '140' } }, updateTime: '1' }) }
  if (options.method === 'PATCH') {
    assert(url.includes('currentDocument.updateTime=2'))
    fields = JSON.parse(options.body).fields
  }
  return { ok: true, json: async () => ({ fields, updateTime: '2' }) }
}
p.owned = [0, 321]
p.xp = 70
await sync()
assert(p.synced)
assert.equal(p.xp, 220)
assert.deepEqual(JSON.parse(fields.items.stringValue), [0, 321, 6, 323])
p.xp += 50
await sync()
assert.equal(fields.xp.integerValue, '270')
console.log('PASS mock profile merge, XP, purchases')
