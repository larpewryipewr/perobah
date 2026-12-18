import { packs, readPack } from './mods.js'
import { nearItem } from './furniture.js'
import { legalControl } from './guard.js'
import { hiddenEggs } from './places.js'
import { acceptChat } from './chat.js'
import cards from './cards.json'
import { capacity } from './data.js'
import { districtScene } from './newArt.js'
import { isCity } from './district.js'
import { drone, television } from './extras.js'
import { prices, roles, phrases } from './data.js'
import { city, dimension } from './district.js'
import { identity, changeAccount } from './cloud.js'
import thumbs from './icons.json'
import { prop, gear, present } from './art.js'
import { L, list, language, names, hatsList, boots, suits, stuff, palette, arenas, modes } from './data.js'
import { layout, giftSpots, trace } from './game.js'
import { configured, syncWallet } from './cloud.js'
import { appId, photonSocket } from './photon.js'
import { T, setupScene, chicken, group, pi, cos, sin, box, cyl, ball, bake } from './art.js'
import { icon } from './icons.js'
const $ = (id) => document.getElementById(id)
for (let b of document.querySelectorAll('[data-icon]'))
  b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon))
const mobile = matchMedia('(pointer:coarse)').matches || /Android/i.test(navigator.userAgent)
if (/; wv\)/.test(navigator.userAgent)) $('full').hidden = true
const profile = {
  hat: 6,
  suit: 0,
  shoe: 0,
  fest: false,
  best: 0,
  lang: 'ru',
  coins: 0,
  xp: 0,
  bg: 1,
  drone: 0,
  weapon: 0,
  owned: [0, 1, 6],
  name: 'Искра',
  audio: true,
}
try {
  Object.assign(profile, JSON.parse(localStorage.perobah))
} catch {}
delete profile.photon
language(profile.lang)
if (!profile.owned.includes(6)) profile.owned.push(6)
function save() {
  badge()
  $('coins').innerHTML = icon('coin') + profile.coins
  $('sound').innerHTML = icon(profile.audio ? 'sound' : 'mute')
  try {
    localStorage.perobah = JSON.stringify(profile)
  } catch {}
}
save()
if (!$('world').getContext('webgl2', { antialias: true, alpha: false })) {
  $('menu').innerHTML =
    '<div style="background:#172849;padding:3em;height:100%">Для игры нужен WebGL 2. Обнови браузер или Android System WebView и включи аппаратное ускорение.</div>'
  throw new Error('WebGL2 required')
}
const renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: true, alpha: false })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
let menu = setupScene(true, mobile, profile.bg),
  cam = new T.PerspectiveCamera(36, 1, 0.05, 160)
cam.position.set(0, 3.54, 8.35)
cam.lookAt(0, 2.13, 0)
let hero = chicken(menu, profile.hat, 0, true, profile),
  time = 0
let buddy
previewHat(profile)
function resize() {
  let w = innerWidth,
    h = innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt((mobile ? 1200000 : 2500000) / (w * h))))
  if (!$('hud').hidden && state?.map === 4) renderer.setPixelRatio(Math.min(1, renderer.getPixelRatio()))
  renderer.setSize(w, h)
  cam.fov = 36
  cam.setViewOffset(w, h, w * (w / h > 2 ? 0.18 : 0.2), -h * 0.022, w, h)
  cam.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)
function snow(s) {
  let f = s.userData.snow
  if (f && (s !== scene || state?.map === 1)) {
    let a = f.geometry.attributes.position
    for (let i = 1; i < a.array.length; i += 3) {
      a.array[i] -= 0.018
      if (a.array[i] < 0) a.array[i] = 18
    }
    a.needsUpdate = true
  }
}
function menuFrame() {
  hero.root.position.y = 0.414
  hero.root.rotation.y = 0.57 + sin(time * 0.88) * 0.068
  hero.body.position.y = 0.027 * sin(time * 3.1)
  hero.gun.rotation.x = -0.19 + 0.03 * sin(time * 3.1)
  buddy.position.y = 2.92 + sin(time * 2.7) * 0.09
  buddy.rotation.z = 0.063 * sin(time * 2)
  snow(menu)
  renderer.render(menu, cam)
}
let last = 0
function loop(now) {
  const dt = Math.min(0.115, (now - last) / 1000)
  last = now
  time += dt
  if (state) playFrame(dt)
  else if (!modal || modal === 'shop' || renderer.shadowMap.needsUpdate) menuFrame()
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
import { start, addPlayer, tick, bots, block, construct, clamp } from './game.js'
let state,
  mode = 0,
  local = 'me',
  paused = false,
  scene,
  camera,
  boxGroup,
  models = {},
  pieces = new Map(),
  controls = {},
  my = {},
  isHost = true,
  socket,
  room = '',
  yaw = 0,
  pitch = 0.13,
  gun = 0,
  currentLife = 0,
  nettime = 0,
  waiting = false,
  finished = false
let ctx,
  notice,
  modal = '',
  selected = 0
function beep(f = 510, d = 0.077, end = 710, amp = 0.047, type = 'sine') {
  if (!profile.audio) return
  try {
    ctx = ctx || new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    const o = ctx.createOscillator(),
      v = ctx.createGain(),
      t = ctx.currentTime
    o.type = type
    o.connect(v)
    v.connect(ctx.destination)
    v.gain.setValueAtTime(amp, t)
    v.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.frequency.value = f
    o.frequency.exponentialRampToValueAtTime(end, t + d)
    o.start()
    o.stop(t + d)
  } catch {}
}
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button')) beep()
  },
  true,
)
function toast(text, ms = 1750) {
  clearTimeout(notice)
  $('toast').hidden = false
  $('toast').textContent = text
  notice = setTimeout(() => ($('toast').hidden = true), ms)
}
const btn = (id, title, cls = 'blue') =>
  '<button id="' + id + '" class="wide ' + cls + '">' + title + '</button>'
function popup(kind, title, html, close, ready) {
  $('veil').className = kind
  $('dialog').scrollTop = 0
  modal = kind
  $('veil').hidden = false
  $('dialog').innerHTML =
    '<h2>' +
    title +
    '</h2>' +
    html +
    (close
      ? '<button id="close" class="navy square close" aria-label="Закрыть">' + icon('close') + '</button>'
      : '')
  if (close) {
    $('close').onclick = close
    $('close').ariaLabel = L('Закрыть', 'Close')
  }
  ready?.()
}
function hide() {
  modal = ''
  $('dialog').replaceChildren()
  $('veil').hidden = true
}
$('sound').onclick = () => {
  profile.audio = !profile.audio
  save()
  beep()
}
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast(L('Полный экран недоступен', 'Fullscreen unavailable'))
  }
}
const giftIcon =
  '<svg viewBox="0 0 48 48"><path d="M24 18C-6 13 14 -7 24 16C34 -7 54 13 24 18" fill="none" stroke="#ffe05c" stroke-width="5"/><rect x="5" y="19" width="38" height="25" rx="3" fill="#ecf8ff"/><rect x="1" y="14" width="46" height="10" rx="2" fill="#53dceb"/><path d="M20 14h8v30h-8Z" fill="#ffc01d"/></svg>'
const paperIcon =
  '<svg viewBox="0 0 48 48"><rect x="3" y="6" width="42" height="36" rx="4" fill="white"/><path d="M10 15h28M10 23h10m5 0h13M10 31h10m5 0h13" stroke="#254874" stroke-width="4"/></svg>'
const picked = Number(new URLSearchParams(location.search).get('map') ?? 15)
let map = Number.isInteger(picked) && picked >= 0 && picked < arenas().length ? picked : 10,
  onlineMode = 0,
  region = profile.region || 'eu',
  shopTab = 0,
  buildItem = 0,
  turn = 0,
  zoom = false,
  sceneMap = -1,
  revision = -1,
  networkChoice = appId ? 'photon' : 'lan',
  syncState = 'local',
  syncError = '',
  eventNotice = 0
let eventModels = [],
  lines = []
function menuText() {
  badge()
  document.documentElement.lang = profile.lang
  document.title = L('ПероБах! 1.4 • Большие города', 'Perobah! 1.4 • Big cities')
  $('lang').textContent = profile.lang.toUpperCase()
  $('news').innerHTML = paperIcon + L('Новости', 'News')
  $('event').innerHTML = giftIcon + L('Новый год', 'New Year')
  $('wear').innerHTML = icon('shirt') + L('МАГАЗИН', 'SHOP')
  $('mapname').innerHTML = '<span>' + L('КАРТА', 'MAP') + '</span>' + arenas()[map]
  $('play').innerHTML = icon('play') + L('ИГРАТЬ', 'PLAY')
  document.querySelector('.caption').textContent = L('РЕЖИМ ИГРЫ', 'GAME MODE')
  document
    .querySelectorAll('#choices button')
    .forEach(
      (b, i) =>
        (b.innerHTML =
          icon(b.dataset.icon) +
          list('Бой с ботами|По сети|Песочница', 'Bot match|Online|Sandbox')[i] +
          '<i></i>'),
    )
  $('rotate').innerHTML = icon('rotate') + L('Поверни устройство горизонтально', 'Rotate to landscape')
  $('pack').textContent = L('Арсенал', 'Gear') + (mobile ? '' : ' [R]')
  for (let [i, id] of ['help', 'sound', 'full', 'pause', 'coins', 'lang', 'prevMap', 'nextMap'].entries())
    $(id).ariaLabel = list(
      'Помощь|Звук|Полный экран|Пауза|Монеты|Язык|Назад|Вперёд',
      'Help|Audio|Fullscreen|Pause|Coins|Language|Previous|Next',
    )[i]
}
$('lang').onclick = () => {
  const options = { ru: 'Русский', en: 'English', es: 'Español', de: 'Deutsch' }
  popup(
    'languages',
    'Language',
    Object.entries(options)
      .map(([k, n]) => btn('lng' + k, n, k === profile.lang ? 'blue' : 'navy'))
      .join(''),
    hide,
  )
  for (let k in options)
    $('lng' + k).onclick = () => {
      profile.lang = k
      language(k)
      save()
      menuText()
      hide()
    }
}
$('prevMap').onclick = () => {
  map = (map + arenas().length - 1) % arenas().length
  menuText()
}
$('nextMap').onclick = () => {
  map = (map + 1) % arenas().length
  menuText()
}
$('mapname').onclick = () => gallery()
function gallery(back = hide) {
  const items = arenas()
  popup(
    'maps',
    L('Карты', 'Maps') + ' <small> / ' + items.length + '</small>',
    '<div id="atlas">' +
      [15, 16, 17, 10, 11, 12, 13, 14, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6]
        .map(
          (i) =>
            '<button id="map' +
            i +
            '" class="' +
            (i === map ? 'blue' : 'navy') +
            '"><img alt="" src="' +
            cards[i] +
            '"><span>' +
            items[i] +
            '</span>' +
            (i >= 15
              ? '<em>1.4</em>'
              : i >= 10
                ? '<em>1.3' + (profile.owned.includes(500 + i) ? ' ✓' : '') + '</em>'
                : '') +
            '</button>',
        )
        .join('') +
      '</div>',
    back,
  )
  items.forEach(
    (v, i) =>
      ($('map' + i).onclick = () => {
        map = i
        menuText()
        back()
      }),
  )
}
function badge() {
  $('nick').textContent = profile.name
  $('lvl').textContent = L('УР. ', 'LV. ') + (1 + Math.floor(profile.xp / 100))
  $('xp').style.width = (profile.xp % 100) + '%'
  $('user').textContent = identity()?.email ? L('Профиль', 'Profile') : L('Аккаунт', 'Account')
  $('bg').textContent = L('Фон', 'Scene')
}
function cleanName(value) {
  return value
    .replace(/[^a-zа-я0-9ё_ -]/gi, '')
    .trim()
    .slice(0, 12)
}
$('rename').onclick = () => {
  popup(
    'nickname',
    L('Сменить ник', 'Change nickname'),
    '<input maxlength="12" id="renameValue" autocomplete="off">' +
      btn('setName', L('Сохранить', 'Save'), 'primary'),
    hide,
  )
  let field = $('renameValue')
  field.value = profile.name
  field.select()
  $('setName').onclick = () => {
    let n = cleanName(field.value)
    if (!n) return toast(L('Введи ник буквами или цифрами', 'Use letters or digits'))
    profile.name = n
    save()
    hide()
  }
  field.onkeydown = (e) => {
    if (e.key === 'Enter') $('setName').click()
  }
}
$('bg').onclick = () => {
  popup(
    'background',
    L('Фон меню', 'Menu background'),
    '<div class="scenes">' +
      arenas()
        .slice(0, 4)
        .map(
          (a, i) =>
            '<button id="theme' +
            i +
            '" class="navy ' +
            (profile.bg === i ? 'chosen' : '') +
            '"><i></i>' +
            a +
            '</button>',
        )
        .join('') +
      '</div>',
    hide,
  )
  for (let i = 0; i < 4; i++)
    $('theme' + i).onclick = () => {
      profile.bg = i
      releaseScene(menu)
      menu = setupScene(true, mobile, i)
      previewHat(profile)
      save()
      hide()
    }
}
function releaseScene(s) {
  s.userData.release?.()
  const sign = s.userData.sign
  if (sign) {
    sign.geometry.dispose()
    sign.material.map.dispose()
    sign.material.dispose()
  }
  s.traverse((o) => {
    if (o.isDirectionalLight) o.shadow.map?.dispose()
    if (o.isPoints || o.material?.isShaderMaterial) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  dispose(s)
}
$('user').onclick = () => {
  if (!configured)
    return popup(
      'account',
      L('Аккаунт', 'Account'),
      L(
        'Прогресс на этом устройстве. В сборке отключён Firebase.',
        'Progress is local. Firebase is disabled in this build.',
      ),
      hide,
    )
  const signed = identity()?.email
  popup(
    'account',
    L('Аккаунт', 'Account'),
    '<div class="newsitem"><b id="owner"></b><p id="emailInfo"></p><div class="bar"><i style="width:' +
      (profile.xp % 100) +
      '%"></i></div><p>' +
      (profile.xp % 100) +
      ' / 100 XP</p></div>' +
      (signed
        ? btn('logout', L('Выйти', 'Sign out'))
        : btn('google', 'Google') +
          '<form id="credentials"><label>' +
          L('Почта', 'Email') +
          '<input type="email" required autocomplete="username" id="mail"></label><label>' +
          L('Пароль • от 6 символов', 'Password • 6 or more characters') +
          '<input type="password" minlength="6" required autocomplete="current-password" id="pass"></label><div class="row"><button id="login" class="blue">' +
          L('Войти', 'Sign in') +
          '</button><button id="link" class="primary">' +
          L('Регистрация', 'Register') +
          '</button></div></form>') +
      '<p id="authNote"></p><p>' +
      L('Покупки и уровень', 'Purchases and level') +
      ' • ' +
      (profile.synced ? 'Firebase' : L('на устройстве', 'local')) +
      '</p>',
    hide,
  )
  $('owner').textContent = profile.name + '  •  ' + $('lvl').textContent
  $('emailInfo').textContent =
    signed || L('Гость • регистрация сохранит твой прогресс', 'Guest • register to keep your progress')
  async function execute(action) {
    let email = $('mail')?.value.trim(),
      password = $('pass')?.value
    const controls = [...$('dialog').querySelectorAll('button,input')]
    controls.forEach((b) => (b.disabled = true))
    $('authNote').textContent = L('Подключение…', 'Connecting…')
    try {
      await changeAccount(action, email, password)
      location.reload()
    } catch (err) {
      controls.forEach((b) => (b.disabled = false))
      $('authNote').textContent =
        action === 'google'
          ? String(err.code || err.message).slice(0, 125)
          : err.message.includes('EMAIL_EXISTS')
            ? L('Этот адрес уже зарегистрирован. Нажми «Войти».', 'Email already registered. Use Sign in.')
            : L(
                'Проверь почту, пароль и подключение к Firebase.',
                'Check your email, password and Firebase connection.',
              )
    }
  }
  if ($('google')) $('google').onclick = () => execute('google')
  if (signed) $('logout').onclick = () => execute('logout')
  else
    $('credentials').onsubmit = (e) => {
      e.preventDefault()
      execute(e.submitter?.id || 'login')
    }
}

function cloud() {
  profile.synced = false
  if (!configured) {
    syncState = 'local'
    return
  }
  syncWallet(profile, save, (state, error) => {
    syncState = state
    syncError = error || ''
    if (modal === 'wallet') wallet()
  })
}
function wallet() {
  let note =
    syncState === 'ok'
      ? L('Монеты сохранены в Firebase.', 'Coins saved to Firebase.')
      : syncState === 'sync'
        ? L('Синхронизация…', 'Syncing…')
        : L(
            'Монеты на этом устройстве. Сервер Firebase пока недоступен.',
            'Coins saved on this device. Firebase is unavailable.',
          )
  popup(
    'wallet',
    L('Мои монеты', 'My coins'),
    '<b>' +
      profile.coins +
      '</b><p>' +
      note +
      '</p><p id="syncError"></p><p>' +
      (identity()?.email
        ? L('Вход по почте.', 'Signed in with email.')
        : L(
            'У анонимного профиля нет пароля. Не очищай данные игры, чтобы не потерять доступ.',
            'This anonymous profile has no password. Clearing game data will remove access.',
          )) +
      '</p>' +
      btn('retry', L('Синхронизировать', 'Sync now')),
    hide,
  )
  $('syncError').textContent = syncError
  $('retry').onclick = cloud
  $('retry').disabled = !configured || syncState === 'sync'
}
$('coins').onclick = wallet
function collected13() {
  return profile.owned.includes(12) && profile.owned.includes(324)
}
function eggCount() {
  return hiddenEggs.filter((_, i) => profile.owned.includes(510 + i)).length
}
function tourEgg(p) {
  const egg = scene?.userData.egg
  if (!egg) return
  const id = 500 + state.map
  egg.visible = !profile.owned.includes(id)
  if (!egg.visible) return
  egg.position.y = 0.82 + sin(time * 2.7) * 0.123
  egg.rotation.y = time * 2.2
  if (p.hp > 0 && Math.hypot(p.x - egg.position.x, p.z - egg.position.z) < 1.55 && p.y < 2) {
    egg.visible = false
    profile.owned.push(id)
    const all = eggCount() === 5
    if (all && !profile.owned.includes(26)) profile.owned.push(26)
    beep(632, 0.37, 1490)
    toast(
      all
        ? L('Открыта шапка «Золотое яйцо»!', 'Golden Egg unlocked!')
        : L('Золотые яйца', 'Golden eggs') + ' • ' + eggCount() + '/5',
      3600,
    )
    save()
    cloud()
  }
}
$('news').onclick = () =>
  popup(
    'news',
    L('Новости', 'News'),
    '<article class="newsitem wide13"><b>' +
      '1.4 • Qitin</b><p>' +
      L(
        'Три больших города, моды, сон и сиденья. В песочнице поставь мебель и нажми H. Стрельба снижает прочность построек.',
        'Three cities, mods and furniture. Place a seat or bed in Sandbox and press H. Shots damage props.',
      ) +
      '</p></article><article class="newsitem wide13"><b>' +
      L('1.3 • Что нового?', '1.3 • What’s new?') +
      '</b><div class="strip13">' +
      cards
        .slice(10, 15)
        .map((src, i) => '<img src="' + src + '" alt="' + arenas()[10 + i] + '">')
        .join('') +
      '</div><p>' +
      L(
        'Пять карт, 12 новых пушек, 15 костюмов, 15 шапок, 7 пар обуви и 24 предмета для стройки.',
        'Take a trip across five islands. Try 12 new blasters, 15 outfits, 15 hats, 7 pairs of shoes and 24 building objects.',
      ) +
      '</p><p>' +
      L(
        'Найди по золотому яйцу на каждой новой карте, чтобы открыть шапку «Золотое яйцо».',
        'Find a golden egg on each new map to unlock the Golden Egg hat.',
      ) +
      '</p>' +
      btn(
        'newsMaps',
        L('Карты', 'Maps') + ' • ' + L('Золотые яйца', 'Golden eggs') + ' ' + eggCount() + '/5',
      ) +
      '</article>' +
      '<article id="love13" class="newsitem"><b>' +
      L('Спасибо за 20 лайков!', 'Thanks for 20 likes!') +
      '</b><button class="shot13" id="photo13" aria-label="' +
      L('Открыть фото', 'View photo') +
      '"><img alt="ПероБах! 1.0" src="' +
      __PB_PHOTO__ +
      '"><span>♥ 20</span></button><p>' +
      L(
        'Спасибо за поддержку на EasyCode Lab! Забирай капитанскую фуражку и пушку «Плюх» в подарок.',
        'Your support on EasyCode Lab gave us a reason to celebrate. Enjoy a captain’s hat and the Splash blaster!',
      ) +
      '</p>' +
      btn(
        'gift13',
        collected13() ? L('Получено', 'Claimed') : L('Забрать подарок', 'Claim gift'),
        'primary',
      ) +
      '<a class="labLink" href="https://easycode-lab.ru/projects/easycode44712237" target="_blank" rel="noopener noreferrer">' +
      L('Перейти в EasyCode Lab', 'Visit EasyCode Lab') +
      ' ↗</a></article>' +
      '<article class="newsitem"><b>' +
      L('ПероБах! 1.2', 'Perobah! 1.2') +
      '</b><p>' +
      L(
        'v1xelHouse, Порт маяка и Неон-парк, 10 предметов и 3 пушки. В домах Мегаполиса ищи секретную студию!',
        'Three new maps, 10 objects and 3 blasters. Find the secret studio inside Metro!',
      ) +
      '</p></article><article class="newsitem"><b>' +
      L('ПероБах! будет скоро в Easycode Lab', 'Perobah! Coming soon to Easycode Lab') +
      '</b><p>' +
      L('Следи за новостями. Дату выхода объявим здесь.', 'Watch this space for the release date.') +
      '</p></article><article class="newsitem"><b>' +
      L('ПероБах 1.1 что нового', 'Perobah 1.1 — What’s new') +
      '</b><p>' +
      L(
        'Снежный городок, Лунная база и Каньон. В арсенале 19 новинок, в песочнице — 18 предметов. Собирай подарки, примеряй костюмы и играй за синих или красных.',
        'Snow village, Moon base and Canyon. Try 19 new items, build with 18 props, collect presents, dress up and play Blue vs Red.',
      ) +
      '</p></article>' +
      btn('toEvent', L('Новогоднее событие', 'New Year event'), 'primary'),
    hide,
    () => {
      $('newsMaps').onclick = () => gallery()
      $('photo13').onclick = () => {
        popup(
          'picture',
          L('Спасибо за 20 лайков!', 'Thanks for 20 likes!'),
          '<img style="display:block;width:100%;border-radius:.6em" alt="ПероБах! 1.0" src="' +
            __PB_PHOTO__ +
            '">',
          () => {
            $('news').click()
            $('love13').scrollIntoView({ block: 'start' })
          },
        )
      }
      $('gift13').disabled = collected13()
      $('gift13').onclick = () => {
        if (collected13()) return
        profile.owned = [...new Set([...profile.owned, 12, 324])]
        save()
        cloud()
        beep(680, 0.29, 1280)
        $('gift13').textContent = L('Получено', 'Claimed')
        $('gift13').disabled = true
      }
      $('toEvent').onclick = eventPage
    },
  )
function eventPage() {
  popup(
    'event',
    L('Новогодняя охота', 'New Year hunt'),
    '<p>' +
      L(
        'Собери пять подарков в Снежном городке за один матч. Они лежат в центре и на четырёх дорогах к нему. Задание доступно с ботами и в сетевых боях.',
        'Collect five presents in a single match at Snow village. Find one in the center and one on each of the four roads. Play solo or online.',
      ) +
      '</p><article class="newsitem"><b>' +
      L('Награда • шапка эльфа и 150 монет', 'Reward • Elf hat and 150 coins') +
      '</b><p>' +
      (profile.fest
        ? L('Получено', 'Claimed')
        : L('Личный рекорд', 'Personal best') + '  ' + profile.best + ' / 5') +
      '</p></article>' +
      btn('hunt', L('В СНЕЖНЫЙ ГОРОДОК', 'PLAY SNOW VILLAGE'), 'primary'),
    hide,
  )
  $('hunt').onclick = () => {
    map = 1
    choices[0].click()
    menuText()
    launch()
  }
}
$('event').onclick = eventPage
menuText()
const instructions = () =>
  '<p>' +
  L(
    'В обычных боях побеждает лидер через 3 минуты. Лимита очков нет. Перезарядка — X или ↻. Дуэль до 5. За победу — 25 монет и 50 XP, за другой результат — 15 XP. Каждый уровень требует 100 XP.',
    'Unlimited points for 3 minutes. Reload with X or ↻. Duels to 5. A win earns 25 coins and 50 XP, other results earn 15 XP. Level up every 100 XP.',
  ) +
  '</p><p>' +
  (mobile
    ? L(
        'Слева движение, справа обзор. Жёлтая кнопка — огонь. Для выбора нажми «Арсенал». Для приближения с «Орлиным глазом» нажми ×3.',
        'Move on the left and look on the right. Yellow fires. Open Gear to pick an item. Use ×3 with Eagle eye.',
      )
    : L(
        'WASD — движение, мышь — обзор, ЛКМ — огонь, пробел — прыжок. R — арсенал, колесо — смена. Q — яйцо, E — дым. ПКМ — прицел «Орлиного глаза». Esc — пауза.',
        'WASD to move, mouse to look, left click to fire, Space to jump. R for gear, wheel to switch. Q for egg, E for smoke. Right click to zoom with Eagle eye. Esc to pause.',
      )) +
  '</p><p>' +
  (mobile
    ? L(
        'Песочница • выбери предмет на панели и коснись кубиков для установки или удаления.',
        'Sandbox • tap the toolbar to select, then tap the cubes to place or remove.',
      )
    : L(
        'Песочница • T — предметы, F — поставить или убрать, G — повернуть, B — боты. Tab — игроки в сетевом матче.',
        'Sandbox • T for items, F to place or remove, G to rotate, B for bots. Tab shows online players.',
      )) +
  '</p>'
$('help').onclick = () => popup('help', L('Как играть', 'How to play'), instructions(), hide)
function previewHat(p) {
  dispose(hero.root)
  hero = chicken(menu, p.hat, 0, true, p)
  if (p.weapon) gear(hero, p.weapon)
  if (buddy) dispose(buddy)
  buddy = drone(menu, p.drone)
  buddy.position.set(1.86, 2.9, 0.05)
  buddy.rotation.y = -0.46
  renderer.shadowMap.needsUpdate = true
}
const keysShop = ['hat', 'suit', 'shoe', 'weapon', 'drone']
function openShop() {
  $('dock').hidden = $('bottomBar').hidden = true
  let tabNames = list('Шапки|Костюмы|Обувь|Пушки|Дроны', 'Hats|Suits|Shoes|Gear|Drones'),
    items = [
      hatsList(),
      suits(),
      boots(),
      names(),
      list('Обычный • 0', 'Basic • 0').concat(L('Военный • 1700', 'Military • 1700')),
    ][shopTab]
  let key = keysShop[shopTab],
    code = shopTab * 100 + selected
  let owned = !selected || profile.owned.includes(code)
  let cost =
    shopTab === 4
      ? selected * 1700
      : shopTab === 3
        ? prices[selected]
        : shopTab === 0
          ? [
              0, 0, 80, 120, 180, 240, 0, 65, 85, 110, 95, 0, 0, 75, 125, 150, 185, 75, 225, 100, 150, 175,
              250, 100, 125, 260, 0,
            ][selected]
          : [
              0, 50, 90, 120, 150, 180, 75, 100, 125, 160, 175, 200, 225, 100, 175, 225, 130, 100, 85, 200,
              275,
            ][selected]
  let locked =
    (code === 11 && !profile.fest) || (code === 26 && !owned) || ((code === 12 || code === 324) && !owned)
  popup(
    'shop',
    L('Магазин', 'Shop'),
    '<div class="row">' +
      tabNames
        .map(
          (x, i) =>
            '<button class="' +
            (shopTab === i ? 'blue' : 'navy') +
            '" id="shopTab' +
            i +
            '">' +
            x +
            '</button>',
        )
        .join('') +
      '</div><div class="row"><button id="prev" class="navy square">❮</button><div style="text-align:center">' +
      items[selected] +
      '</div><button id="next" class="navy square">❯</button></div><div class="sub">' +
      (selected + 1) +
      ' / ' +
      items.length +
      '</div>' +
      (shopTab < 4
        ? '<button class="jump13" id="firstNew">1.3  •  ' + L('Новинки', 'New items') + '  ❯</button>'
        : '') +
      (shopTab === 4
        ? '<p style="text-align:center">' +
          (selected
            ? L('Даёт щит на 1 секунду каждые 16 секунд.', 'Grants a 1-second shield every 16 seconds.')
            : L('Летает рядом с тобой.', 'Flies alongside you.')) +
          '</p>'
        : '') +
      btn(
        'buy',
        locked
          ? L('ЗА СОБЫТИЕ', 'EVENT REWARD')
          : owned
            ? profile[key] === selected
              ? L('НАДЕТО', 'EQUIPPED')
              : L('НАДЕТЬ', 'EQUIP')
            : L('КУПИТЬ ЗА ', 'BUY FOR ') + cost + icon('coin'),
        'primary',
      ),
    closeShop,
  )
  if ($('firstNew'))
    $('firstNew').onclick = () => {
      selected = [12, 6, 6, 24][shopTab]
      openShop()
    }
  previewHat({ ...profile, [key]: selected })
  $('prev').onclick = () => {
    selected = (selected + items.length - 1) % items.length
    openShop()
  }
  $('next').onclick = () => {
    selected = (selected + 1) % items.length
    openShop()
  }
  tabNames.forEach(
    (v, i) =>
      ($('shopTab' + i).onclick = () => {
        shopTab = i
        selected = profile[keysShop[i]]
        openShop()
      }),
  )
  $('buy').onclick = () => {
    if (locked) {
      closeShop()
      if (code === 11) eventPage()
      else {
        $('news').click()
        if (code !== 26) $('love13').scrollIntoView({ block: 'start' })
      }
      return
    }
    if (!owned) {
      if (profile.coins < cost) return toast(L('Недостаточно монет', 'Not enough coins'))
      profile.coins -= cost
      profile.owned.push(code)
      cloud()
    }
    profile[key] = selected
    save()
    closeShop()
  }
}
function closeShop() {
  hide()
  $('dock').hidden = $('bottomBar').hidden = false
  previewHat(profile)
}
$('wear').onclick = () => {
  shopTab = 0
  selected = profile.hat
  openShop()
}

function dispose(g) {
  g.removeFromParent()
  g.traverse((o) => {
    if (o.isMesh && o.material.vertexColors) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
}

const choices = Array.from(document.querySelectorAll('.choice'))
choices.forEach(
  (b, i) =>
    (b.onclick = () => {
      mode = i
      choices.forEach((a, j) => a.classList.toggle('on', i === j))
    }),
)
$('play').onclick = () => (mode === 1 ? network() : launch())
function network() {
  const isPhoton = networkChoice === 'photon'
  popup(
    'net',
    L('Игра по сети', 'Online play'),
    '<div class="row"><button id="ph" class="' +
      (isPhoton ? 'blue' : 'navy') +
      '">Photon</button><button id="lan" class="' +
      (!isPhoton ? 'blue' : 'navy') +
      '">' +
      L('Свой сервер', 'Custom server') +
      '</button></div><div class="row"><label>' +
      L('Имя', 'Name') +
      '<input id="nickname" maxlength="12" autocomplete="off"></label><label>' +
      L('Код для входа', 'Room code') +
      '<input id="code" maxlength="5" autocomplete="off" placeholder="' +
      L('Создать', 'Create') +
      '" style="text-transform:uppercase"></label></div>' +
      (isPhoton
        ? '<div class="row">' +
          ['eu', 'us', 'asia']
            .map(
              (v) =>
                '<button id="r' +
                v +
                '" class="' +
                (v === region ? 'blue' : 'navy') +
                '">' +
                v.toUpperCase() +
                '</button>',
            )
            .join('') +
          '</div>'
        : '<label>' +
          L('Адрес сервера', 'Server address') +
          '<input id="address" autocapitalize="off" placeholder="192.168.1.5:8765"></label>') +
      '<div id="netSetup"><div class="row"><button id="netMode" class="navy"></button><button id="netMap" class="navy"></button></div></div><p id="netInfo"></p>' +
      btn('join', L('СОЗДАТЬ КОМНАТУ', 'CREATE ROOM'), 'primary'),
    () => {
      disconnect()
      hide()
    },
  )
  $('nickname').value = profile.name
  $('code').oninput = () => {
    const existing = !!$('code').value.trim()
    $('netSetup').hidden = existing
    $('join').textContent = existing ? L('ВОЙТИ', 'JOIN') : L('СОЗДАТЬ КОМНАТУ', 'CREATE ROOM')
  }
  function refresh() {
    $('netMode').textContent = modes()[onlineMode] + (onlineMode === 3 ? '' : ' • 15') + ' ›'
    $('netMap').textContent = arenas()[map] + ' ›'
    menuText()
  }
  $('netMode').onclick = () => {
    onlineMode = (onlineMode + 1) % modes().length
    refresh()
  }
  $('netMap').onclick = () => {
    const fields = ['nickname', 'address', 'code'].map((id) => [id, $(id)?.value])
    gallery(() => {
      network()
      for (let [id, v] of fields) if ($(id)) $(id).value = v || ''
      $('code').oninput()
    })
  }
  refresh()
  $('netInfo').textContent = isPhoton
    ? L(
        'Оставь код пустым для создания комнаты. Отправь друзьям регион и код из пяти символов.',
        'Leave the code blank to create a room. Share the region and five-character code with friends.',
      )
    : L(
        'Укажи адрес сервера и код комнаты. Пустой код создаёт комнату.',
        'Enter the server address. A blank code creates a room.',
      )
  function swap(kind, r) {
    let n = $('nickname').value,
      c = $('code').value,
      addr = $('address')?.value
    disconnect()
    networkChoice = kind
    region = r || region
    network()
    $('nickname').value = n
    $('code').value = c
    $('code').oninput()
    if ($('address') && addr) $('address').value = addr
  }
  $('ph').disabled = !appId
  $('ph').onclick = () => swap('photon')
  $('lan').onclick = () => swap('lan')
  if (isPhoton) for (let r of ['eu', 'us', 'asia']) $('r' + r).onclick = () => swap('photon', r)
  else {
    $('address').value = location.host || profile.address || ''
    if (['127.0.0.1', 'localhost'].includes(location.hostname))
      fetch('/lan')
        .then((r) => (r.ok ? r.json() : null))
        .then((info) => {
          if (!info || modal !== 'net' || !$('address')) return
          $('netInfo').textContent = info.length
            ? L('Для друзей в сети — ', 'Share with friends — ') + info.join(' • ')
            : L(
                'Для игры с друзьями запусти LAN или укажи их сервер.',
                'Run LAN for friends or enter their server.',
              )
        })
        .catch(() => {})
  }
  $('join').onclick = connect
}
function disconnect() {
  if (socket) {
    socket.onclose = socket.onmessage = null
    socket.close()
    socket = null
  }
  room = ''
  waiting = false
}
function wire(msg) {
  if (socket?.readyState === 1 && socket.bufferedAmount < 220000)
    socket.send(
      JSON.stringify(msg, (key, val) =>
        typeof val === 'number' && !Number.isInteger(val) ? Math.round(val * 1000) / 1000 : val,
      ),
    )
}
let sentRevision = -1,
  sendFull = 0
const props = [
  'id',
  'name',
  'x',
  'y',
  'z',
  'a',
  'pitch',
  'run',
  'life',
  'hat',
  'suit',
  'shoe',
  'scarf',
  'team',
  'gun',
  'hp',
  'score',
  'bot',
  'shield',
  'hit',
  'hurt',
  'kick',
  'vy',
  'wait',
  'egg',
  'smoke',
  'gifts',
  'aim',
  'hook',
  'heat',
  'hot',
  'mag',
  'reload',
  'spin',
  'charge',
  'chill',
  'role',
  'speech',
  'saying',
  'drone',
  'level',
  'delivered',
  'rest',
  'sleep',
]
let sentDamage = -1
function snapshot(s) {
  const packed = networkChoice === 'photon'
  const full = !packed || sentRevision !== s.revision || sentDamage !== s.damageRev || time >= sendFull
  if (full) {
    sentDamage = s.damageRev
    sentRevision = s.revision
    sendFull = time + 1.5
  }
  return {
    ...s,
    boxes: s.sandbox && full ? s.boxes : undefined,
    players: s.players.map((p) =>
      packed ? props.map((k) => p[k]) : Object.fromEntries(props.map((k) => [k, p[k]])),
    ),
  }
}
function transmit(t, d) {
  wire({ t, d: t === 'frame' ? snapshot(d) : d })
}
function applyBuild(p, item, rot) {
  let msg = construct(state, p, item, rot)
  if (p.id === local)
    toast(
      L(
        msg,
        {
          'Блок поставлен': 'Placed',
          'Блок убран': 'Removed',
          'За границей арены': 'Outside arena',
          'Лимит объектов': 'Object limit',
          'Место занято': 'Occupied',
        }[msg] || 'Unavailable',
      ),
      680,
    )
}
function connect() {
  let code = $('code').value.trim().toUpperCase(),
    addr = $('address')?.value.trim()
  if (code && !/^[A-Z2-9]{5}$/.test(code))
    return toast(L('Нужны 5 латинских букв или цифр', 'Enter five Latin letters or digits'))
  disconnect()
  if (networkChoice === 'photon') socket = photonSocket(region)
  else
    try {
      if (!addr) throw Error()
      let url = new URL(
        (addr.includes('://') ? '' : location.protocol === 'https:' ? 'wss://' : 'ws://') + addr,
      )
      if (!['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol)) throw Error()
      url.protocol = ['https:', 'wss:'].includes(url.protocol) ? 'wss:' : 'ws:'
      socket = new WebSocket(url.origin + '/ws')
      profile.address = addr
    } catch {
      return toast(L('Проверь адрес сервера', 'Check server address'))
    }
  profile.net = networkChoice
  profile.region = region
  profile.name = cleanName($('nickname').value) || 'Spark'
  save()
  let ws = socket
  $('join').disabled = true
  $('join').textContent = L('ПОДКЛЮЧЕНИЕ…', 'CONNECTING…')
  ws.onopen = () =>
    wire({
      t: 'join',
      code,
      d: {
        duel: onlineMode === 3,
        owned: profile.owned,
        drone: profile.drone,
        xp: profile.xp,
        name: profile.name,
        hat: profile.hat,
        suit: profile.suit,
        shoe: profile.shoe,
      },
    })
  function failed(message) {
    if (ws !== socket) return
    if (state) leave()
    else {
      disconnect()
      network()
    }
    toast(message, 4200)
  }
  setTimeout(() => {
    if (!state) failed(L('Нет ответа сервера', 'No server response'))
  }, 21000)
  ws.onclose = () =>
    failed(L('Соединение закрыто. Проверь код и сервер.', 'Disconnected. Check the room code and server.'))
  ws.onmessage = (e) => {
    try {
      let { t, id, d } = JSON.parse(e.data)
      if (t === 'chat') return receive(id, d)
      if (t === 'hello') {
        room = d.code
        local = id
        isHost = d.host
        if (isHost) launch()
        else waiting = true
      } else if (t === 'kicked') failed(L('Ведущий исключил тебя из комнаты', 'Removed by the room host'))
      else if (t === 'error') failed(L('Комната закрыта или заполнена', 'Room closed or full'))
      else if (isHost && t === 'join' && state) {
        if (finished) {
          transmit('frame', state)
          return
        }
        sentRevision = -1
        if (!state.players.some((q) => q.id === id)) addPlayer(state, id, d?.name, d?.hat, false, d || {})
        toast(L('Игрок вошёл в комнату', 'Player joined'))
        if (modal === 'roster') roster()
      } else if (isHost && t === 'leave' && state) {
        state.players = state.players.filter((p) => p.id !== id)
        delete controls[id]
        checks.delete(id)
        chatTimes.delete(id)
        if (!state.sandbox || state.hasBots) bots(state)
        if (modal === 'roster') roster()
      } else if (isHost && t === 'key' && d && typeof d === 'object' && state) {
        let p = state.players.find((p) => p.id === id && !p.bot)
        if (p && !validInput(id, d, p)) return
        if (!p) return
        if (state.sandbox && p.hp && d.place != null)
          applyBuild({ ...p, a: Number.isFinite(d.a) ? d.a : p.a }, d.place, d.turn)
        controls[id] = d
      } else if (!isHost && t === 'frame' && d && Array.isArray(d.players)) {
        if (Array.isArray(d.players[0]))
          d.players = d.players.map((row) => Object.fromEntries(props.map((key, i) => [key, row[i]])))
        if (
          d.sandbox &&
          !d.boxes &&
          (waiting || d.revision !== state?.revision || d.damageRev !== state?.damageRev)
        )
          return
        if (waiting && d.over) {
          failed(L('Матч окончен', 'Game over'))
          return
        }
        if (!d.players.some((p) => p.id === local)) return
        if (!d.boxes) d.boxes = state?.boxes || layout(d.map)
        if (isCity(d.map)) d.boxes.city = d.map
        if (waiting) {
          waiting = false
          launch(d)
        } else {
          const changed =
            modal === 'roster' && d.players.map((p) => p.id).join() != state.players.map((p) => p.id).join()
          state = d
          if (changed) roster()
        }
      }
    } catch {
      failed(L('Ошибка сетевого матча', 'Network error'))
    }
  }
}

function clearWorld() {
  quiet()
  historyLines = []
  checks.clear()
  chatTimes.clear()
  tv.clear()
  for (let r of lines) r.removeFromParent()
  lines = []
  for (let g of eventModels) g.removeFromParent()
  eventModels = []
  for (let m of Object.values(models)) {
    dispose(m.root)
    m.tag.remove()
  }
  models = {}
  pieces.forEach((o) => o.removeFromParent())
  pieces.clear()
}
function launch(remote) {
  sentRevision = -1
  hide()
  $('menu').hidden = true
  $('hud').hidden = false
  $('touch').hidden = !mobile
  if (mode !== 1) {
    local = 'me'
    isHost = true
  }
  paused = finished = false
  currentLife = 0
  nettime = 0
  gun = canUse(profile.weapon) ? profile.weapon : 0
  fast = false
  controls = {}
  resetKeys()
  clearWorld()
  zoom = false
  eventNotice = 0
  state =
    remote ||
    start(
      local,
      profile,
      mode === 2 || (mode === 1 && onlineMode === 2),
      map,
      mode === 1 && onlineMode === 1,
      mode === 1 ? onlineMode : 0,
    )
  if (!remote && state.sandbox && selectedPack) state.mod = selectedPack
  if (!scene || sceneMap !== state.map || scene.userData.modded || state.mod?.sky) {
    if (scene) {
      releaseScene(scene)
      boxGroup = null
    }
    sceneMap = state.map
    scene =
      sceneMap >= 7 && !isCity(sceneMap)
        ? districtScene(sceneMap)
        : isCity(sceneMap)
          ? city(T, sceneMap, mobile)
          : setupScene(false, mobile, sceneMap)
    camera = new T.PerspectiveCamera(63, 1, 0.054, 155)
  }
  if (state.mod?.sky && /^#[a-f0-9]{6}$/i.test(state.mod.sky)) {
    scene.background = new T.Color(state.mod.sky)
    if (scene.fog) scene.fog.color.set(state.mod.sky)
    scene.userData.modded = true
  }
  $('modName').textContent = state.mod ? 'Qitin · ' + state.mod.name : ''
  if (state.map === 1 && !state.sandbox)
    eventModels = giftSpots.map(([x, z]) => present(scene, x, z, 0.948, 0xfc1c49))
  if ((state.map === 7 || isCity(state.map)) && !scene.userData.sign) {
    const c = document.createElement('canvas')
    c.width = 768
    c.height = 240
    const a = c.getContext('2d')
    a.fillStyle = '#13243b'
    a.fillRect(0, 0, 768, 240)
    a.fillStyle = '#39ead9'
    a.font = 'bold 54px monospace'
    a.fillText('> Codex_', 42, 87)
    a.fillStyle = '#ffae75'
    a.fillText('+ Claude Code', 42, 173)
    const texture = new T.CanvasTexture(c)
    texture.colorSpace = T.SRGBColorSpace
    const panel = new T.Mesh(new T.PlaneGeometry(3.2, 1), new T.MeshBasicMaterial({ map: texture }))
    if (state.map === 7) {
      panel.position.set(-7, 2.4, -1.92)
      panel.rotation.y = Math.PI
    } else {
      panel.position.set(9.03, 2.1, 16)
      panel.rotation.y = Math.PI / 2
    }
    scene.add(panel)
    scene.userData.sign = panel
  }
  rebuild()
  $('toolbar').hidden = $('build').hidden = !state.sandbox
  $('bots').hidden = !state.sandbox || !isHost || state.rp
  for (let k of ['swap', 'fire', 'egg', 'smoke'])
    $(k).hidden = state.rp || (k === 'egg' && !canUse(2)) || (k === 'smoke' && !canUse(3))
  if (state.rp) gun = 0
  $('pack').textContent = (state.rp ? L('Роли', 'Roles') : L('Арсенал', 'Gear')) + (mobile ? '' : ' [R]')
  $('travel').hidden = !isCity(state.map) || !state.sandbox
  $('tv').hidden = true
  $('tv').textContent = L('Телевизор', 'TV') + (mobile ? '' : ' [Y]')
  $('ret').hidden = state.rp
  if (state.map === 4) renderer.setPixelRatio(Math.min(1, renderer.getPixelRatio()))

  $('people').hidden = mode !== 1
  initChat()
  $('toast').hidden = true
  toolbar()
  if (state.teams)
    toast(
      L('Твоя команда • ', 'Your team • ') +
        (state.players.find((q) => q.id === local)?.team === 1 ? L('Синие', 'Blue') : L('Красные', 'Red')),
      2300,
    )
  if (state.sandbox)
    toast(
      mobile
        ? L('Кубики — строить. Панель внизу — предметы', 'Cubes to build. Toolbar for items.')
        : L('T — предметы   F — строить   G — повернуть   B — боты', 'T items   F build   G turn   B bots'),
      3000,
    )
  grab()
}
function rebuild() {
  if (boxGroup) dispose(boxGroup)
  boxGroup = group(scene)
  for (let b of state.boxes) prop(boxGroup, b, state.map)
  revision = state.revision
  if (boxGroup.children.length) bake(boxGroup)
  tv.refresh(scene, state.boxes)
  renderer.shadowMap.needsUpdate = true
}
let intentionalExit = false
function unlockView() {
  if (document.pointerLockElement) {
    intentionalExit = true
    document.exitPointerLock?.()
  }
}
function grab() {
  if (!mobile && state && !paused && !document.pointerLockElement)
    try {
      $('world')
        .requestPointerLock()
        ?.catch(() => {})
    } catch {}
}
function leave() {
  disconnect()
  paused = true
  state = null
  resize()
  clearWorld()
  hide()
  unlockView()
  $('hud').hidden = true
  $('menu').hidden = false
  renderer.shadowMap.needsUpdate = true
}
function pause() {
  if (paused || !state || finished) return
  paused = true
  resetKeys()
  unlockView()
  popup(
    'pause',
    mode === 1
      ? L('Комната ', 'Room ') + (networkChoice === 'photon' ? region.toUpperCase() + ' ' : '') + room
      : L('Пауза', 'Paused'),
    (mode === 1 ? '<p>' + L('Сетевой матч продолжается.', 'The online match continues.') + '</p>' : '') +
      instructions() +
      (mode === 1 ? btn('playersMenu', L('Игроки', 'Players')) : '') +
      btn('resume', L('ПРОДОЛЖИТЬ', 'RESUME'), 'primary') +
      btn('back', L('В МЕНЮ', 'MAIN MENU'), 'navy'),
    resume,
  )
  if (mode === 1) $('playersMenu').onclick = roster
  $('resume').onclick = resume
  $('back').onclick = leave
}
function resume() {
  if (!finished) {
    hide()
    paused = false
    grab()
  }
}
$('pause').onclick = pause
function finish(p) {
  quiet()
  if (finished) return
  finished = paused = true
  unlockView()
  let rank = [...state.players].sort((a, b) => b.score - a.score)
  let win = state.teams
      ? state.points[p.team] > state.points[3 - p.team]
      : rank[0].score === p.score && p.score > 0 && rank[1]?.score !== p.score,
    reward = win ? 25 : 0,
    xp = win ? 50 : 15
  profile.xp += xp
  profile.coins += reward
  cloud()
  save()
  popup(
    'end',
    win ? L('Победа!', 'Victory!') : L('Раунд окончен', 'Round over'),
    '<div id="ranking"></div><p>' +
      L('Заработано монет', 'Coins earned') +
      ' <b>+' +
      reward +
      '  •  +' +
      xp +
      ' XP</b></p>' +
      (mode === 1 ? '' : btn('again', L('ЕЩЁ РАУНД', 'PLAY AGAIN'), 'primary')) +
      btn('back', L('В МЕНЮ', 'MAIN MENU'), 'blue'),
  )
  for (let q of mode === 1 ? rank : []) {
    let row = document.createElement('div')
    row.style.cssText =
      'display:flex;justify-content:space-between;margin:.26em 0;' + (q === p ? 'color:#ffdc3d' : '')
    row.append(q.name + (q === p ? L(' (ты)', ' (you)') : q.bot ? L(' · бот', ' · bot') : ''))
    let n = document.createElement('span')
    n.textContent = q.score
    row.append(n)
    $('ranking').append(row)
  }
  if ($('again')) $('again').onclick = () => launch()
  $('back').onclick = leave
  beep(390, 0.56, win ? 1100 : 212)
}
let keys = {},
  stick = {},
  looking = {},
  actions = {},
  mouseDown = false
function resetKeys() {
  stopMic()
  my = {}
  keys = {}
  stick = { x: 0, z: 0 }
  looking = {}
  actions = {}
  mouseDown = false
  $('knob').style.transform = 'none'
}
function sheet() {
  paused = true
  zoom = false
  resetKeys()
  unlockView()
}
function roster() {
  if (!state || mode !== 1 || finished) return
  sheet()
  popup(
    'roster',
    L('Игроки', 'Players') + ' • ' + room,
    '<div id="roster"></div>' + btn('continueGame', L('Продолжить', 'Resume')),
    resume,
  )
  $('continueGame').onclick = resume
  for (let q of state.players) {
    let row = document.createElement('div'),
      name = document.createElement('span')
    row.className = 'person'
    name.textContent =
      (state.rp ? roles()[q.role] + ' • ' : q.bot ? '' : L('Ур. ', 'Lv. ') + q.level + ' • ') +
      q.name +
      (q.id === local ? L(' • ты', ' • you') : q.bot ? L(' • бот', ' • bot') : '')
    if (q.team) name.style.color = q.team === 1 ? '#70deff' : '#ff9191'
    row.append(name, String(q.score))
    if (isHost && !q.bot && q.id !== local) {
      let kick = document.createElement('button')
      kick.className = 'navy'
      kick.textContent = L('Исключить', 'Kick')
      kick.onclick = () => {
        wire({ t: 'kick', code: q.id })
        kick.disabled = true
      }
      row.append(kick)
    }
    $('roster').append(row)
  }
}
const ghost = new T.Mesh(
  new T.BoxGeometry(1, 1, 1),
  new T.MeshBasicMaterial({ color: 0x42ffb2, transparent: true, opacity: 0.32, depthWrite: false }),
)
function buildPreview(p) {
  ghost.visible = false
  if (!state.sandbox || !p.hp) return
  let block = construct(state, { ...p, a: yaw }, buildItem, turn, true)
  if (typeof block !== 'object' || block.tv) return
  if (ghost.parent !== scene) scene.add(ghost)
  ghost.visible = true
  ghost.material.color.set(block.erase ? 0xff4558 : 0x23ffa1)
  ghost.position.set(block.x, block.h / 2 + 0.033, block.z)
  ghost.scale.set((block.w || 2) + 0.052, block.h + 0.075, (block.d || 2) + 0.052)
}
function toolbar() {
  $('object').textContent = stuff()[buildItem] + '  ▾'
  $('turn').textContent = '↻ ' + turn * 90 + '°'
}
const tv = television(() =>
  toast(L('Не удалось открыть видео. Попробуй MP4 или WebM.', 'Cannot play video. Try MP4 or WebM.')),
)
let fast = false
function nearTV(p) {
  return state.boxes
    .filter((b) => b.tv && Math.hypot(p.x - b.x, p.z - b.z) <= 5.5)
    .sort((a, b) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(p.x - b.x, p.z - b.z))[0]
}
function tvMenu() {
  const t = nearTV(state.players.find((q) => q.id === local))
  if (!t) return
  sheet()
  popup(
    'tvScreen',
    L('Телевизор', 'Television'),
    btn('power', t.on ? L('Выключить', 'Power off') : L('Включить', 'Power on'), 'primary') +
      '<input type="file" id="clip" accept="video/*" hidden>' +
      (t.on && tv.has(t.tv) ? btn('watch', L('Смотреть крупно', 'Larger view')) : '') +
      btn('pickVideo', L('Выбрать видео', 'Choose video')) +
      (tv.has(t.tv) ? btn('removeClip', L('Убрать видео', 'Remove video'), 'navy') : '') +
      '<p>' +
      L(
        'Включение видно всем. Твой файл проигрывается только на этом устройстве, по кругу и без звука.',
        'Power is shared. Your clip loops silently on this device only.',
      ) +
      '</p>',
    resume,
  )
  $('power').onclick = () => {
    resume()
    my.tv = t.tv
    my.power = !t.on
  }
  if ($('watch'))
    $('watch').onclick = () => {
      const el = tv.element(t.tv)
      if (!el) return resume()
      popup('cinema', L('Телевизор', 'Television'), '<div id="movie"></div>', () => {
        el.remove()
        el.play().catch(() => {})
        resume()
      })
      $('movie').append(el)
      el.play().catch(() => {})
    }
  $('pickVideo').onclick = () => $('clip').click()
  if ($('removeClip'))
    $('removeClip').onclick = () => {
      tv.remove(t.tv, t.on)
      resume()
    }
  $('clip').onchange = (e) => {
    let file = e.target.files[0]
    if (!file || !state || !state.boxes.some((b) => b.tv === t.tv)) return
    tv.load(t.tv, file, true)
    resume()
    my.tv = t.tv
    my.power = true
  }
}
$('tv').onclick = tvMenu
function roleMenu() {
  sheet()
  let p = state.players.find((o) => o.id === local)
  popup(
    'role',
    L('Ролевая игра', 'Roleplay'),
    '<p>' +
      L('Выбери роль. В городе можно строить и общаться.', 'Pick a role. Build and chat in the city.') +
      '</p><div class="tiles">' +
      roles()
        .map(
          (n, i) =>
            '<button class="' +
            (p.role === i ? 'blue' : 'navy') +
            '" id="role' +
            i +
            '">' +
            n +
            '</button>',
        )
        .join('') +
      '</div><p>' +
      L('Сказать всем рядом', 'Say to nearby players') +
      '</p><div class="tiles">' +
      phrases()
        .map((n, i) => '<button class="navy" id="say' + i + '">' + n + '</button>')
        .join('') +
      '</div>',
    resume,
  )
  roles().forEach(
    (n, i) =>
      ($('role' + i).onclick = () => {
        resume()
        my.role = i
        toast(n)
      }),
  )
  phrases().forEach(
    (n, i) =>
      ($('say' + i).onclick = () => {
        resume()
        my.say = i
        toast(n)
      }),
  )
}
$('travel').onclick = () => {
  if (!state.sandbox) return
  sheet()
  let stops = list('СЗ|Север|СВ|Запад|Центр|Восток|ЮЗ|Юг|ЮВ', 'NW|North|NE|West|Center|East|SW|South|SE')
  popup(
    'travel',
    arenas()[state.map],
    '<p>' +
      L('Выбери район для перемещения.', 'Select a district to travel.') +
      '</p><div class="tiles">' +
      stops
        .map(
          (n, i) =>
            '<button class="' + (i === 4 ? 'blue' : 'navy') + '" id="stop' + i + '">' + n + '</button>',
        )
        .join('') +
      '</div>' +
      btn('fast', fast ? L('Обычная скорость', 'Regular speed') : L('Ускорение ×4', 'Speed ×4'), 'primary'),
    resume,
  )
  stops.forEach(
    (v, i) =>
      ($('stop' + i).onclick = () => {
        resume()
        my.stop = i
      }),
  )
  $('fast').onclick = () => {
    fast = !fast
    resume()
  }
}
function canUse(k) {
  return k === 0 || profile.owned.includes(300 + k)
}
function cycle(dir) {
  if (state.rp) return
  do gun = (gun + dir + capacity.length) % capacity.length
  while (!canUse(gun))
  zoom = false
}
function needShop(i) {
  toast(names()[i] + ' • ' + prices[i] + L(' монет в магазине', ' coins in the shop'))
}

function inventory(build = false) {
  if (state?.rp && !build) return roleMenu()
  if (!state || finished || (build && !state.sandbox)) return
  sheet()
  let list = build ? stuff() : names()
  popup(
    build ? 'builder' : 'browser',
    build ? L('Предметы', 'Objects') : L('Арсенал', 'Gear'),
    '<div class="tiles">' +
      list
        .map(
          (name, i) =>
            '<button class="navy ' +
            ((build ? buildItem : gun) === i ? 'on' : '') +
            '" id="tile' +
            i +
            '">' +
            '<img draggable="false" alt="" src="' +
            thumbs[i + (build ? capacity.length : 0)] +
            '">' +
            name +
            (!build && !canUse(i)
              ? '<span class="gold">' + prices[i] + L(' мон.', ' coins') + '</span>'
              : '') +
            '</button>',
        )
        .join('') +
      '</div><div class="sub">' +
      (build
        ? L(
            'Повернуть • G / ↻    Поставить или убрать • F / кубики',
            'Rotate • G / ↻    Place or remove • F / cubes',
          )
        : L(
            'Зажми огонь для раскрутки и зарядки. Прицел — ПКМ или ×3.',
            'Hold fire to spin or charge. Zoom with right click or ×3.',
          )) +
      '</div>',
    resume,
  )
  list.forEach(
    (v, i) =>
      ($('tile' + i).onclick = () => {
        if (build) {
          buildItem = i
          toolbar()
        } else {
          if (!canUse(i)) return needShop(i)
          gun = i
          zoom = false
        }
        resume()
      }),
  )
}
$('object').onclick = () => inventory(true)
$('leftItem').onclick = () => {
  buildItem = (buildItem + stuff().length - 1) % stuff().length
  toolbar()
}
$('rightItem').onclick = () => {
  buildItem = (buildItem + 1) % stuff().length
  toolbar()
}
$('turn').onclick = () => {
  turn = (turn + 1) % 4
  toolbar()
}
$('refill').onpointerdown = () => {
  if (!paused) my.refill = true
}
$('pack').onclick = $('slot').onclick = () => inventory()
$('people').onclick = roster
$('scope').onclick = () => (zoom = !zoom)
function sandbox(k) {
  if (!state?.sandbox || paused) return
  let p = state.players.find((p) => p.id === local)
  if (k === 'build' && p.hp) {
    if (isHost) {
      if (validInput(local, { place: buildItem, turn }, p)) applyBuild({ ...p, a: yaw }, buildItem, turn)
    } else {
      my.place = buildItem
      my.turn = turn
    }
  }
  if (k === 'bots' && isHost && !state.rp) {
    state.hasBots = !state.players.some((q) => q.bot)
    if (state.hasBots) bots(state)
    else state.players = state.players.filter((q) => !q.bot)
    toast(state.hasBots ? L('Боты включены', 'Bots on') : L('Боты отключены', 'Bots off'))
  }
}

function look(x, y) {
  yaw += zoom && gun === 10 ? x * 0.33 : x
  pitch = clamp(pitch + (zoom && gun === 10 ? y * 0.33 : y), -0.49, 0.92)
}
window.addEventListener('keydown', (e) => {
  if (e.target === $('line')) {
    if (e.code === 'Escape') {
      e.preventDefault()
      closeLine()
      grab()
    }
    return
  }
  if (e.code === 'Escape') {
    if (modal && $('close')) $('close').click()
    else if (!modal) pause()
    return
  }
  if (!state || paused) return
  if (e.code === 'Tab') e.preventDefault()
  if (!e.repeat) {
    if (e.code === 'KeyH' && state.sandbox) return $('rest').click()
    if (e.code === 'KeyY' && state.sandbox) return tvMenu()
    if (e.code === 'KeyM' && !$('travel').hidden) return $('travel').click()
    if (mode === 1 && (e.code === 'Slash' || e.key === '/' || e.code === 'KeyC')) {
      e.preventDefault()
      if (chatReady()) $('line').focus()
      return
    }
    if (mode === 1 && e.code === 'KeyV') {
      e.preventDefault()
      startMic()
      return
    }
    if (e.code === 'KeyR') {
      inventory()
      return
    }
    if (e.code === 'Tab' && mode === 1) {
      roster()
      return
    }
    if (e.code === 'KeyT' && state.sandbox) {
      inventory(true)
      return
    }
    if (e.code === 'KeyG' && state.sandbox) $('turn').click()
  }
  keys[e.code] = 1
  if (e.repeat) return
  if (e.code === 'KeyX') my.refill = true
  if (e.code === 'KeyF') sandbox('build')
  if (e.code === 'KeyB') sandbox('bots')
  if (!state.rp && ['Digit2', 'KeyQ', 'KeyE'].includes(e.code)) {
    let k = ['', 'Digit2', 'KeyQ', 'KeyE'].indexOf(e.code)
    if (!canUse(k)) return needShop(k)
  }
  if (!state.rp && (e.code === 'Digit1' || e.code === 'Digit2'))
    gun = e.code === 'Digit1' || !canUse(1) ? 0 : 1
  if (e.code === 'KeyQ') my.egg = true
  if (e.code === 'KeyE') my.smoke = true
  if (e.code === 'Space') {
    my.jump = true
    e.preventDefault()
  }
})
window.addEventListener('keyup', (e) => (keys[e.code] = 0))
window.addEventListener('blur', () => {
  resetKeys()
  if (mode !== 1 && state) pause()
})
document.addEventListener('pointerlockchange', () => {
  if (intentionalExit) {
    intentionalExit = false
    return
  }
  if (document.activeElement !== $('line') && !document.pointerLockElement && state && !paused && !mobile)
    pause()
})
window.addEventListener('contextmenu', (e) => e.preventDefault())
window.addEventListener('pointerdown', (e) => {
  if (!state || paused || e.target.closest('button,#roomChat')) return
  if (e.pointerType === 'mouse') {
    if (e.button === 2 && gun === 10) zoom = !zoom
    if (e.button === 0) {
      mouseDown = my.fire = true
      grab()
    }
  } else if (e.clientX < innerWidth * 0.37 && !stick.id) {
    stick = { id: e.pointerId, x: 0, z: 0, x0: e.clientX, y0: e.clientY }
  } else looking[e.pointerId] = [e.clientX, e.clientY]
})
window.addEventListener('pointermove', (e) => {
  if (!state || paused) return
  if (e.pointerType === 'mouse') {
    if (document.pointerLockElement || mouseDown) look(e.movementX * 0.003, e.movementY * 0.0027)
  } else if (e.pointerId === stick.id) {
    let x = e.clientX - stick.x0,
      z = stick.y0 - e.clientY,
      r = $('stick').offsetWidth * 0.32,
      l = Math.max(r, Math.hypot(x, z))
    stick.x = x / l
    stick.z = z / l
    $('knob').style.transform = 'translate(' + stick.x * r + 'px,' + -stick.z * r + 'px)'
  } else if (looking[e.pointerId]) {
    let v = looking[e.pointerId],
      s = 3.6 / innerWidth
    look((e.clientX - v[0]) * s, (e.clientY - v[1]) * s)
    looking[e.pointerId] = [e.clientX, e.clientY]
  }
})
for (let name of ['fire', 'jump', 'egg', 'smoke', 'swap', 'build', 'bots'])
  $(name).onpointerdown = (e) => {
    if (paused) return
    if (name === 'swap') {
      cycle(1)
      zoom = false
    } else if (name === 'build' || name === 'bots') sandbox(name)
    else {
      actions[e.pointerId] = name
      my[name] = true
    }
    if (name === 'fire') looking[e.pointerId] = [e.clientX, e.clientY]
  }
for (let event of ['pointerup', 'pointercancel'])
  window.addEventListener(event, (e) => {
    if (e.pointerType === 'mouse') mouseDown = false
    if (e.pointerId === stick.id) {
      stick = { x: 0, z: 0 }
      $('knob').style.transform = 'none'
    }
    delete looking[e.pointerId]
    delete actions[e.pointerId]
  })
function input() {
  if (paused || document.activeElement === $('line')) return { a: yaw, pitch, gun }
  return {
    ...my,
    fast: fast || !!keys.ShiftLeft,
    aim: zoom && gun === 10,
    a: yaw,
    pitch,
    gun,
    x: stick.x + (keys.KeyD || 0) - (keys.KeyA || 0),
    z: stick.z + (keys.KeyW || 0) - (keys.KeyS || 0),
    fire: !!(mouseDown || my.fire || Object.values(actions).includes('fire')),
  }
}
const temp = new T.Vector3()
function placeCamera(p) {
  let dir = new T.Vector3(sin(yaw) * cos(pitch), -sin(pitch), -cos(yaw) * cos(pitch))
  if (p.rest) dir.set(sin(yaw) * cos(0.55), -sin(0.55), -cos(yaw) * cos(0.55))
  let y = p.rest ? 1.38 : p.y + 2.35
  let d = p.rest ? 5.4 : mobile ? 4.22 : 4.29
  for (let r = 0.1; r <= d; r += 0.1) {
    let x = p.x - r * dir.x,
      z = p.z - r * dir.z,
      h = y - r * dir.y
    if (
      block(x, h, z, state.boxes, 0.19) ||
      h < 0.28 ||
      Math.max(Math.abs(x), Math.abs(z)) > state.edge + 1.3
    ) {
      d = r - 0.1
      break
    }
  }
  camera.position.set(p.x, y, p.z).addScaledVector(dir, -d)
  camera.lookAt(temp.copy(camera.position).add(dir))
  camera.fov = zoom && gun === 10 ? 23 : 63
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return d
}
function drawBird(q, p, d) {
  let m = models[q.id]
  if (Math.hypot(p.x - q.x, p.z - q.z) > (mobile || state.map === 4 ? 56 : 110)) {
    if (m) {
      m.root.visible = false
      m.tag.hidden = true
    }
    return
  }
  if (m && m.look !== [q.hat, q.suit, q.shoe, q.team].join()) {
    dispose(m.root)
    m.tag.remove()
    m = null
  }
  if (!m) {
    m = models[q.id] = chicken(scene, q.hat, q.scarf, false, q)
    m.look = [q.hat, q.suit, q.shoe, q.team].join()
    if (!q.bot) m.drone = drone(m.root, q.drone)
    m.root.scale.setScalar(0.594)
    m.root.traverse((o) => {
      if (o.isMesh) o.castShadow = false
    })
    let shadow = ball(m.root, 0x453850, 0, 0.063, 0, 0.86, 0.021, 0.78, 10)
    shadow.material.transparent = true
    shadow.material.opacity = 0.29
    shadow.castShadow = false
    m.shadow = shadow
    m.tag = document.createElement('div')
    $('tags').append(m.tag)
  }
  let self = q === p,
    shown = q.hp > 0 && (!self || d > 1.17)
  m.root.visible = shown
  m.tag.hidden = true
  if (!shown) return
  m.root.position.set(q.x, q.y + 0.013, q.z)
  m.root.rotation.y = pi - (self ? yaw : q.a)
  let step = sin(time * 15 + q.scarf) * q.run
  m.feet[0].rotation.x = step * 0.64
  m.feet[1].rotation.x = -step * 0.64
  m.body.position.y = 0.068 * Math.abs(step) + 0.023 * sin(3 * time)
  m.body.rotation.z = step * 0.057
  if (q.gun !== 0 || m.weapon !== undefined) gear(m, q.gun)
  if (m.drone) {
    m.drone.position.set(1.94, 3.54 + 0.15 * sin(time * 3 + q.scarf), -0.35)
    m.drone.rotation.z = 0.06 * cos(time * 2)
  }
  if (q.rest) {
    const seat = state.boxes.find((o) => o.uid === q.rest)
    if (seat) {
      const angle = (-(seat.turn || 0) * pi) / 2
      m.root.rotation.y = angle
      m.root.position.y = q.sleep ? 1.32 : 0.43
      m.body.rotation.z = q.sleep ? pi / 2 : 0
      m.feet.forEach((f) => (f.rotation.x = -1.24))
      if (q.sleep) {
        m.root.position.x += 0.85 * cos(angle)
        m.root.position.z -= 0.85 * sin(angle)
      }
    }
  }
  m.feet.forEach((f) => (f.visible = !q.sleep))
  m.gun.visible = !state.rp && !q.rest
  m.gun.rotation.x =
    (q.reload ? -0.65 : 0) + q.pitch - 0.1 - q.kick - (q.gun === 16 || q.gun === 17 ? q.kick * 17 : 0)
  m.gun.rotation.z = q.gun === 11 ? time * q.spin * 16 : 0
  m.gun.position.z = 0.43 - q.kick * 1.6
  m.body.children[0].material.color.set(q.hurt > 0 ? 0xff8585 : q.shield > 0 ? 0xbfefff : 0xffffff)
  m.shadow.visible = q.vy === 0
  if (self) return
  temp.set(q.x, q.y + 2.25, q.z).project(camera)
  if (temp.z > 1 || temp.z < 0 || Math.abs(temp.x) > 1 || Math.abs(temp.y) > 1) return
  for (let i = 0; i < 20; i++) {
    let t = i / 20,
      x = q.x + (camera.position.x - q.x) * t,
      z = q.z + (camera.position.z - q.z) * t
    if (
      block(x, q.y + 1.5 + (camera.position.y - q.y - 1.5) * t, z, state.boxes) ||
      state.fog.some((f) => Math.hypot(f.x - x, f.z - z) < 2.9)
    )
      return
  }
  m.tag.hidden = false
  m.tag.style.left = (temp.x + 1) * 50 + '%'
  m.tag.style.top = (1 - temp.y) * 50 + '%'
  m.tag.textContent = state.rp
    ? (q.speech ? phrases()[q.saying] + ' • ' : roles()[q.role] + ' • ') + q.name
    : q.name + '  ' + Math.ceil(q.hp)
  m.tag.style.color = q.team ? (q.team === 1 ? '#6acbff' : '#ff716c') : q.shield ? '#82faff' : '#fff'
}
const rayMats = new Map(),
  tube = new T.CylinderGeometry(1, 1, 1, 6)
let rayIndex = 0
function ray(x, y, z, X, Y, Z, color, width = 0.02) {
  if (!rayMats.has(color)) rayMats.set(color, new T.MeshBasicMaterial({ color }))
  let r = lines[rayIndex]
  if (!r) {
    r = new T.Mesh(tube, rayMats.get(color))
    scene.add(r)
    lines.push(r)
  }
  rayIndex++
  r.material = rayMats.get(color)
  r.visible = true
  let dir = new T.Vector3(X - x, Y - y, Z - z)
  r.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
  r.scale.set(width, dir.length(), width)
  r.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
}
function effects() {
  let seen = new Set()
  rayIndex = 0
  for (let q of state.players) {
    if (q.hp <= 0) continue
    if (q.hook) {
      let e = state.players.find((o) => o.id === q.hook.id) || q.hook
      ray(q.x, q.y + 1, q.z, e.x, e.y + 0.25, e.z, 0x552d22, 0.033)
    }
    if (q.gun === 10 && q.aim) {
      let t = trace(state, q, 10, q.a, q.pitch, 49)
      ray(q.x, q.y + 1.23, q.z, t.x, t.y, t.z, 0xff1523, 0.019)
    }
  }
  for (let items of [state.shots, state.fx, state.fog, state.marks, state.traps])
    for (let f of items) {
      let id = f.n,
        g = pieces.get(id)
      seen.add(id)
      let k = f.k,
        col = k === 19 ? [0xff315c, 0x44fcd7, 0xffd716, 0xb865ff][f.variant || 0] : palette[k] || 0xfff9da
      if (f.to) {
        if (k === 35) {
          ;[0xff373e, 0xffdb14, 0x68ff63, 0x42caff, 0x9341f5].forEach((col, j) =>
            ray(f.x, f.y + j * 0.063 - 0.12, f.z, f.to[0], f.to[1] + j * 0.063 - 0.12, f.to[2], col, 0.046),
          )
        } else if (k === 15) {
          let a = [f.x, f.y, f.z]
          for (let i = 1; i <= 7; i++) {
            let b = f.to.map(
              (v, j) =>
                [f.x, f.y, f.z][j] +
                ((v - [f.x, f.y, f.z][j]) * i) / 7 +
                (i === 7 ? 0 : sin(i * 4 + j) * 0.241),
            )
            ray(...a, ...b, 0x24cdff, 0.049)
            a = b
          }
        } else
          ray(
            f.x,
            f.y,
            f.z,
            ...f.to,
            k >= 24
              ? col
              : k === 23
                ? 0xc1ff3b
                : k === 5
                  ? 0xff1523
                  : k === 20
                    ? 0x19dfff
                    : k === 14
                      ? 0x96472e
                      : 0xffe555,
            k >= 24 ? 0.059 : k === 20 ? 0.094 : k === 5 ? 0.026 : 0.014,
          )
        if (!g) {
          pieces.set(id, group(scene))
          if (f.owner === local) beep(k === 5 ? 1091 : 449, 0.12, 118, 0.05, 'triangle')
        }
        continue
      }
      if (!g) {
        g = group(scene)
        pieces.set(id, g)
        if (items === state.shots) {
          if (k === 32) {
            for (let j = 0; j < 5; j++) {
              const a = j * 1.257
              cyl(g, 0xffbe15, 0.107 * cos(a), 0.107 * sin(a), 0, 0.005, 0.108, 0.237, 5).rotation.z =
                a - 1.57
            }
          } else if (k === 26) ball(g, col, 0, 0, 0, 0.196, 0.059, 0.325, 8)
          else if (k === 27) {
            ball(g, 0xffb91b, 0, 0, 0, 0.267)
            ball(g, 0xff3e19, 0, 0, -0.196, 0.212, 0.211, 0.357)
          } else if (k === 13) {
            ball(g, 0x67c22f, 0, 0, 0, 0.49, 0.5, 0.49)
            for (let i = -1; i <= 1; i++)
              ball(g, 0x256832, 0, i * 0.214, 0, i ? 0.461 : 0.509, 0.049, i ? 0.461 : 0.509)
          } else if (k === 4) ball(g, 0xffffff, 0, 0, 0, 0.094, 0.035, 0.416, 8)
          else
            ball(
              g,
              k === 2 ? 0xfff9e6 : k === 83 ? 0xff3237 : col,
              0,
              0,
              0,
              k === 2 ? 0.272 : 0.15,
              k === 2 ? 0.267 : 0.159,
              k === 2 ? 0.372 : 0.269,
              10,
            )
          g.lookAt(f.vx, f.vy, f.vz)
          if (f.id === local) beep(k ? 820 : 445, 0.115, 80, 0.075, 'triangle')
        } else if (items === state.fog) {
          for (let i = 0; i < 13; i++) {
            let m = ball(
              g,
              0x99aabe,
              cos(i * 1.7) * 1.46,
              sin(i * 3) * 0.84,
              sin(i * 1.7) * 1.46,
              1.94,
              1.99,
              1.94,
              10,
            )
            m.material.transparent = true
            m.material.opacity = 0.83
            m.material.side = T.DoubleSide
            m.castShadow = false
          }
        } else if (items === state.traps) {
          cyl(g, 0xff3d6c, 0, 0.034, 0, 1, 1, 0.112)
          cyl(g, sun, 0, 0.102, 0, 0.719, 0.72, 0.041)
        } else if (items === state.marks) {
          ball(g, 0xffedb2, 0, 0, 0, 1.37, 0.024, 1.14)
          ball(g, 0xffa817, 0, 0.05, 0, 0.646, 0.085, 0.695)
        } else {
          if (k === 2 || k === 90 || k === 19) beep(k === 90 ? 680 : 132, 0.29, 41, 0.088, 'triangle')
          if (k === 91) beep(1070, 0.31, 2160, 0.13, 'square')
          for (let j = 0; j < 10; j++) {
            let c =
              k >= 24 && k <= 35
                ? col
                : [4, 90, 12].includes(k)
                  ? 0xffffff
                  : k === 19
                    ? col
                    : j % 2
                      ? 0xffca33
                      : k === 1
                        ? 0xff3dff
                        : 0xff6a00
            if (k === 12 || k === 7)
              ball(
                g,
                k === 7 ? 0x66dafc : 0xedffff,
                cos(j * 2.39),
                sin(j * 3.59) * 0.91,
                sin(j * 2.39),
                0.325,
                0.33,
                0.32,
                7,
              )
            else
              box(
                g,
                c,
                cos(j * 2.39),
                sin(j * 3.59) * 0.91,
                sin(j * 2.39),
                0.21,
                k === 19 ? 0.64 : 0.31,
                0.14,
              ).rotation.set(j, j * 0.327, j * 1.17)
          }
        }
        g.traverse((o) => (o.castShadow = false))
      }
      g.position.set(f.x, f.y, f.z)
      if (items === state.fx) {
        let ratio = f.ttl / f.span
        g.scale.setScalar(
          (1.1 - ratio) *
            (f.radius || (k === 2 || k === 19 ? 3.46 : k === 90 || k === 12 || k === 7 ? 1.52 : 0.69)),
        )
        g.rotation.y = time * 2.9
      } else if (items === state.fog) g.scale.setScalar(Math.min(1, f.ttl, 5 * (10.05 - f.ttl)))
    }
  while (lines.length > rayIndex) lines.pop().removeFromParent()
  pieces.forEach((g, k) => {
    if (!seen.has(k)) {
      g.removeFromParent()
      pieces.delete(k)
    }
  })
}
let secretActive = false
function updateEvent(p) {
  const event = state.map === 1 && !state.sandbox
  let n = 0
  eventModels.forEach((g, i) => {
    g.visible = !(p.gifts & (1 << i))
    if (!g.visible) n++
    g.position.y = 0.26 + 0.15 * sin(time * 2 + i)
    g.rotation.y = time * 1.2
  })
  $('giftCount').textContent = event ? '★ ' + L('Подарки ', 'Gifts ') + n + ' / 5' : ''
  if (event && n > eventNotice) {
    eventNotice = n
    beep(640, 0.38, 1340)
    profile.best = Math.max(profile.best, n)
    if (n === 5 && !profile.fest) {
      profile.fest = true
      profile.coins += 150
      profile.owned.push(11)
      toast(L('Шапка эльфа и 150 монет!', 'Elf hat and 150 coins!'), 3800)
      cloud()
    }
    save()
  }
}

function playFrame(dt) {
  if ((paused && mode !== 1) || finished) return
  let p = state.players.find((q) => q.id === local)
  if (!p) return
  if (p.life !== currentLife) {
    currentLife = p.life
    yaw = p.a
    pitch = 0.17
  }
  if (keys.ArrowLeft) yaw -= dt * 2.4
  if (keys.ArrowRight) yaw += dt * 2.4
  if (keys.ArrowUp) pitch -= dt
  if (keys.ArrowDown) pitch += dt
  pitch = clamp(pitch, -0.49, 0.92)
  nettime -= dt
  if (isHost) {
    controls[local] = input()
    if (mode === 1)
      for (const [id, v] of checks)
        if (id !== local && performance.now() - v.last > 700) delete controls[id]
    my = {}
    for (let t = dt; t > 0; t -= 1 / 75) tick(state, controls, Math.min(1 / 75, t))
    if (mode === 1 && (nettime <= 0 || state.over)) {
      transmit('frame', state)
      nettime = networkChoice === 'photon' ? 0.091 : 0.051
    }
  } else if (nettime <= 0) {
    transmit('key', input())
    nettime = networkChoice === 'photon' ? 0.061 : 0.034
    my = {}
  }
  if (state.over) {
    finish(p)
    return
  }
  if (revision !== state.revision) rebuild()
  itemHUD(p)
  updateEvent(p)
  tourEgg(p)
  const secret =
    (isCity(state.map) && Math.abs(p.x - 16) < 5 && Math.abs(p.z - 16) < 5) ||
    (state.map === 7 && Math.hypot(p.x + 7, p.z + 4.3) < 1.9)
  if (secret && !secretActive) {
    beep(680, 0.29, 1280)
    toast(
      state.map === 7
        ? 'Claude Code + Codex • git commit -m "home sweet home"'
        : 'Codex + Claude Code • 2 devs, 1 coop, 0 bugs?',
      4400,
    )
  }
  secretActive = secret
  if (state.rp) {
    let goal = p.role === 2 ? (p.delivered % 2 ? -8 : 8) : 0
    $('giftCount').textContent =
      p.role === 2
        ? L('Заказы ', 'Orders ') +
          p.delivered +
          ' • X 0 Z ' +
          goal +
          ' • ' +
          Math.round(Math.hypot(p.x, p.z - goal)) +
          ' m'
        : L('R • Работа курьером', 'R • Courier job')
  }
  scene.userData.follow?.(p)
  $('tv').hidden = !state.sandbox || !nearTV(p)
  if (
    modal === 'cinema' &&
    !state.boxes.some((b) => b.tv && b.on && tv.element(b.tv) === $('movie')?.firstElementChild)
  )
    resume()
  if (!$('travel').hidden)
    $('travel').textContent =
      L('Карта', 'Map') + (mobile ? '' : ' [M]') + '  ' + Math.round(p.x) + ' / ' + Math.round(p.z)

  snow(scene)
  buildPreview(p)
  if (gun !== 10) zoom = false
  if (gun === 8 && p.kick > 0.09 && !paused) pitch -= dt * 1.12
  let distance = placeCamera(p)
  for (let q of state.players) drawBird(q, p, distance)
  for (let id in models)
    if (!state.players.some((q) => q.id === id)) {
      dispose(models[id].root)
      models[id].tag.remove()
      delete models[id]
    }
  effects()
  renderer.render(scene, camera)
  $('health').textContent = Math.ceil(p.hp)
  $('hp').firstElementChild.style.width = p.hp + '%'
  $('hurt').style.opacity = p.hurt * 2.45
  $('ret').style.borderColor = p.hit ? '#ff3e53' : 'white'
  $('ret').style.scale = p.hit ? '1.34' : '1'
  $('feed').textContent = state.feed.map((f) => f.msg).join('\n')
  $('banner').textContent = p.hp <= 0 ? L('Возрождение через ', 'Respawning in ') + Math.ceil(p.wait) : ''
  if (state.duel && state.players.length < 2)
    $('banner').textContent = L('Ждём соперника • ', 'Waiting for player • ') + room
  let seconds = Math.max(0, Math.ceil(state.time))
  $('score').textContent =
    (room ? (networkChoice === 'photon' ? region.toUpperCase() + ' ' : '') + room + '  •  ' : '') +
    (state.sandbox
      ? state.rp
        ? 'RP • ' + roles()[p.role]
        : L('Песочница', 'Sandbox') + '  •  ' + p.score
      : (state.teams
          ? L('Синие ', 'Blue ') + state.points[1] + ' – ' + state.points[2] + L(' Красные', ' Red')
          : '★  ' + p.score + (state.duel ? ' / 5' : '')) +
        '   •   ' +
        Math.floor(seconds / 60) +
        ':' +
        String(seconds % 60).padStart(2, '0'))
  $('refill').hidden = state.rp || !capacity[gun]
  $('refill').textContent = p.reload
    ? '↻ ' + p.reload.toFixed(1)
    : '↻ ' + L('Перезарядка', 'Reload') + (mobile ? '' : ' [X]')
  let extra = p.reload
    ? '↻ ' + p.reload.toFixed(1)
    : capacity[gun]
      ? (p.gun === gun ? p.mag : '…') + ' / ' + capacity[gun]
      : gun === 5
        ? p.hot
          ? L('Перегрев', 'Overheat')
          : Math.round(p.heat * 100) + '%'
        : gun === 11
          ? Math.round(p.spin * 100) + '%'
          : gun === 20
            ? Math.round(p.charge * 50) + '%'
            : gun === 3
              ? Math.ceil(p.smoke) || '✓'
              : gun === 2
                ? Math.ceil(p.egg) || '✓'
                : ''
  $('slot').textContent = state.rp
    ? L('Роль и реплики', 'Role & phrases')
    : names()[gun] +
      (extra ? '  ' + extra : '') +
      (!mobile && canUse(2) ? '  •  Q ' + (Math.ceil(p.egg) || '✓') : '') +
      (!mobile && canUse(3) ? '  •  E ' + (Math.ceil(p.smoke) || '✓') : '')
  $('people').textContent =
    L('Игроки', 'Players') + ' ' + state.players.filter((q) => !q.bot).length + '/' + state.limit
  $('scope').hidden = gun !== 10 || !mobile
  $('health').parentNode.style.borderColor = p.team ? (p.team === 1 ? '#49bcff' : '#ff5166') : ''
  $('giftCount').style.color = '#fff'
  $('viewfinder').hidden = !(zoom && gun === 10)
  if (mobile)
    for (let k of ['egg', 'smoke']) {
      let value = Math.ceil(p[k])
      if ($(k).dataset.cd != value) {
        $(k).dataset.cd = value
        $(k).innerHTML = value || icon(k === 'egg' ? 'egg' : 'cloud')
      }
    }
}

window.addEventListener('wheel', (e) => {
  if (state && !paused) {
    cycle(e.deltaY > 0 ? 1 : -1)
    zoom = false
  }
})
window.addEventListener('online', cloud)
cloud()
let historyLines = [],
  recording,
  muted = false,
  chatTimes = new Map(),
  voices = new Set(),
  checks = new Map()
function receive(id, d) {
  const who = state?.players.find((q) => q.id === id)
  if (!who || muted) return
  const accepted = acceptChat(chatTimes, id, d, performance.now())
  if (!accepted) return
  d = accepted.d
  const audio = accepted.audio
  if (audio) {
    if (id !== local && voices.size < 5) {
      const a = new Audio(d)
      voices.add(a)
      a.onended = a.onerror = () => voices.delete(a)
      a.play().catch(a.onerror)
    }
  }
  let line = who.name + ' • ' + (audio ? L('Голос', 'Voice') : d)
  if (id === local) wire({ t: 'chat', d })
  historyLines.push(line)
  historyLines = historyLines.slice(-25)
  {
    $('log').textContent = historyLines.join('\n')
    $('log').scrollTop = 99999
  }
}
function speak(d) {
  if (!muted && state && socket) {
    receive(local, d)
  }
}
let micToken = 0,
  voiceSession = 0
function chatReady() {
  return state && mode === 1 && socket && !paused && !finished && !muted && !document.hidden
}
function micLabel(active = false) {
  $('mic').classList.toggle('live', active)
  $('mic').textContent = active
    ? '● ' + L('Говоришь', 'Talking')
    : mobile
      ? L('Голос', 'Voice')
      : 'V · ' + L('Голос', 'Voice')
  $('mic').disabled = muted
  $('muteAll').textContent = muted ? '🔇' : '🔊'
  $('muteAll').title = muted ? L('Включить чат', 'Unmute chat') : L('Заглушить чат', 'Mute chat')
  $('line').disabled = muted
}
function initChat() {
  $('roomChat').hidden = mode !== 1
  $('line').placeholder = (mobile ? '' : '/ · ') + L('Чат комнаты', 'Room chat')
  $('line').setAttribute('aria-label', L('Чат комнаты', 'Room chat'))
  $('log').textContent = ''
  micLabel()
}
function closeLine() {
  $('line').value = ''
  $('line').blur()
}
$('line').onfocus = () => {
  resetKeys()
  unlockView()
}
$('send').onsubmit = (e) => {
  e.preventDefault()
  if (chatReady() && $('line').value.trim()) speak($('line').value.trim())
  closeLine()
  if (!mobile) grab()
}
function stopMic() {
  micToken++
  if (recording) {
    const r = recording
    recording = null
    if (r.state === 'recording') r.stop()
    r.stream.getTracks().forEach((t) => t.stop())
  }
  micLabel()
}
function quiet() {
  voiceSession++
  stopMic()
  closeLine()
  for (let a of voices) a.pause()
  voices.clear()
}
$('muteAll').onclick = () => {
  muted = !muted
  quiet()
  $('log').hidden = muted
}
async function startMic() {
  if (!chatReady() || recording || document.activeElement === $('line')) return
  let stream
  const token = ++micToken,
    session = voiceSession
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    if (token !== micToken || !chatReady()) return stream.getTracks().forEach((t) => t.stop())
    const mimeType = ['audio/webm;codecs=opus', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t))
    if (!mimeType) throw Error('audio')
    function part() {
      const r = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 24000 })
      recording = r
      r.ondataavailable = (e) => {
        if (!e.data.size || e.data.size > 22000) return
        let f = new FileReader()
        f.onload = () => {
          if (session === voiceSession && f.result.length < 29500) speak(f.result)
        }
        f.readAsDataURL(e.data.slice(0, e.data.size, mimeType))
      }
      r.onerror = () => {
        if (recording === r) stopMic()
      }
      r.onstop = () => {
        if (recording === r && token === micToken) {
          if (chatReady()) part()
          else stopMic()
        }
      }
      r.start()
      setTimeout(() => {
        if (recording === r && r.state === 'recording') r.stop()
      }, 1500)
    }
    part()
    micLabel(true)
  } catch {
    stream?.getTracks().forEach((t) => t.stop())
    if (token === micToken) {
      stopMic()
      toast(
        L('Нужны HTTPS или localhost и доступ к микрофону', 'Use HTTPS or localhost and allow microphone'),
      )
    }
  }
}
$('mic').onpointerdown = (e) => {
  e.preventDefault()
  $('mic').setPointerCapture(e.pointerId)
  startMic()
}
$('mic').onlostpointercapture = $('mic').onpointercancel = $('mic').onpointerup = stopMic
window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyV') stopMic()
})
window.addEventListener('pagehide', quiet)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) quiet()
})
function validInput(id, d, p) {
  let now = performance.now(),
    v = checks.get(id) || { since: now, n: 0, bad: 0, build: -500 }
  checks.set(id, v)
  if (now - v.since > 1000) {
    v.n = 0
    v.since = now
  }
  if (++v.n > 65 || !legalControl(d, p, state, stuff().length)) {
    delete controls[id]
    if (++v.bad === 10) wire({ t: 'kick', code: id })
    return false
  }
  if (v.bad >= 10) return false
  v.last = now
  if (d.place != null) {
    if (now - v.build < 180) return false
    v.build = now
  }
  return true
}

if (new URLSearchParams(location.search).get('news') === '1') $('news').click()
let selectedPack = null
function selectPack(pack) {
  selectedPack = pack ? readPack(pack) : null
  $('mods').textContent = pack ? 'Qitin ✓' : 'Qitin'
  try {
    localStorage.qitin14 = JSON.stringify(selectedPack)
  } catch {}
  if (pack) document.querySelectorAll('#choices button')[2].click()
}
function workshop() {
  popup(
    'mods',
    'Qitin • Workshop',
    '<p>' +
      L(
        'Моды работают в песочнице и RP. Правила выбирает ведущий.',
        'Mods work in Sandbox and RP. The host chooses the rules.',
      ) +
      '</p><p id="modStatus"></p>' +
      packs
        .map((pack, i) =>
          btn(
            'pack14' + i,
            pack.name +
              ' · ' +
              [
                L('Лунные прыжки', 'Moon jumps'),
                L('Тройная прочность', 'Triple durability'),
                L('Спринт', 'Sprint'),
                L('Хрупкий мир', 'Fragile world'),
              ][i],
            'navy',
          ),
        )
        .join('') +
      '<input hidden type="file" id="modFile" accept=".json,application/json">' +
      btn('modOpen', L('Загрузить мод', 'Load mod') + ' · JSON') +
      btn('modReset', L('Без модов', 'No mods'), 'navy') +
      '<a class="labLink" target="_blank" rel="noopener" href="https://larpewryipewr.github.io/easylaunch/#qitin">EasyLauncher ↗</a>',
    hide,
  )
  $('modStatus').textContent = selectedPack
    ? '✓ ' +
      selectedPack.name +
      ' · ↓ ' +
      selectedPack.gravity +
      '× · ↑ ' +
      selectedPack.jump +
      '× · HP ' +
      selectedPack.strength +
      '× · » ' +
      selectedPack.speed +
      '×'
    : ''
  packs.forEach(
    (v, i) =>
      ($('pack14' + i).onclick = () => {
        selectPack(v)
        workshop()
      }),
  )
  $('modReset').onclick = () => {
    selectPack(null)
    workshop()
  }
  $('modOpen').onclick = () => $('modFile').click()
  $('modFile').onchange = async (e) => {
    try {
      const f = e.target.files[0]
      if (!f) return
      if (f.size > 2048) throw Error()
      selectPack(readPack(JSON.parse(await f.text())))
      workshop()
    } catch {
      toast(L('Ошибка мода Qitin', 'Invalid Qitin mod'))
    }
  }
}
$('mods').onclick = workshop
try {
  if (location.hash.startsWith('#qitin=')) {
    let raw = location.hash.slice(7)
    if (raw.length > 4096) throw Error()
    selectPack(JSON.parse(decodeURIComponent(raw)))
    history.replaceState(null, '', location.pathname + location.search)
  } else if (localStorage.qitin14) selectPack(JSON.parse(localStorage.qitin14))
} catch {
  toast(L('Ошибка мода Qitin', 'Invalid Qitin mod'))
}
$('rest').onclick = () => {
  if (!paused && state?.sandbox) my.use = true
}
function itemHUD(p) {
  const seat = state.sandbox && nearItem(state, p, true)
  const b = state.sandbox && (state.boxes.find((v) => v.uid && v.uid === p.rest) || nearItem(state, p))
  $('itemHP').hidden = !b
  if (b) {
    const text = stuff()[b.item] + '  ·  ' + b.hp + ' / ' + b.maxHp + ' HP'
    if ($('itemHP').textContent !== text) $('itemHP').textContent = text
  }
  $('rest').hidden = !p.hp || (!seat && !p.rest)
  if (!$('rest').hidden) {
    let text =
      (p.rest
        ? p.sleep
          ? L('Проснуться', 'Wake up')
          : L('Встать', 'Stand up')
        : seat.item === 6
          ? L('Спать', 'Sleep')
          : L('Сесть', 'Sit')) + (mobile ? '' : ' [H]')
    if ($('rest').textContent !== text) $('rest').textContent = text
  }
  $('sleep').hidden = !p.sleep
}
