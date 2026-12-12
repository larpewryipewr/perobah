import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { setDoc, doc, getDoc, deleteDoc, collection, getDocs, setLogLevel } from 'firebase/firestore'
setLogLevel('silent')
const app = await initializeTestEnvironment({
  projectId: 'demo-perobah',
  firestore: { host: '127.0.0.1', port: 8532, rules: readFileSync('../firestore.rules', 'utf8') },
})
try {
  await app.clearFirestore()
  const anon = app
    .authenticatedContext('guest', { firebase: { sign_in_provider: 'anonymous' } })
    .firestore()
  const user = app
    .authenticatedContext('member', { firebase: { sign_in_provider: 'google.com' } })
    .firestore()
  const stranger = app.unauthenticatedContext().firestore()
  const wallet = 'perobahWallets/guest',
    profile = 'perobahProfiles/guest',
    balance = { coins: 25 }
  await assertSucceeds(setDoc(doc(anon, wallet), balance))
  await assertSucceeds(getDoc(doc(anon, wallet)))
  await assertSucceeds(setDoc(doc(user, 'perobahWallets/member'), balance))
  for (const db of [user, stranger]) {
    await assertFails(getDoc(doc(db, wallet)))
    await assertFails(setDoc(doc(db, wallet), balance))
    await assertFails(getDoc(doc(db, profile)))
  }
  for (const fields of [{ coins: -1 }, { coins: 1.5 }, { coins: 10000001 }, { coins: 1, admin: true }])
    await assertFails(setDoc(doc(anon, wallet), fields))
  await assertFails(getDocs(collection(anon, 'perobahWallets')))
  await assertFails(deleteDoc(doc(anon, wallet)))
  await assertSucceeds(setDoc(doc(anon, profile), { xp: 0, items: '[]' }))
  await assertSucceeds(setDoc(doc(anon, profile), { xp: 100, items: '[0,6,321,401]' }))
  await assertFails(setDoc(doc(anon, profile), { xp: 99, items: '[]' }))
  await assertFails(setDoc(doc(anon, profile), { xp: 111, items: '[not JSON]' }))
  await assertFails(setDoc(doc(anon, profile), { xp: 123, items: '[]', coins: 5 }))
  await assertFails(setDoc(doc(anon, 'perobahChat/guest'), { message: 'chat' }))
  console.log(
    'PASS Firestore rules, guest, Google, signed out, cross-account isolation and input validation',
  )
} finally {
  await app.cleanup()
}
