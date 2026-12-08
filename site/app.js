'use strict';
const TEXT = {
  en: {
    title: 'Answer Ball', support: 'Support:',
    privacy: 'Privacy Policy', terms: 'Terms of Service', contact: 'Contact Support',
    idleShake: 'Think of a yes-or-no question, then shake your phone or tap the ball.',
    idle: 'Think of a yes-or-no question, then tap the ball.',
    busy: 'Thinking…',
    againShake: 'Shake or tap to ask another question.',
    again: 'Tap to ask another question.',
    ball: 'Ask the ball',
    answers: [
      'Yes, go for it!', 'All clear. Yes!', 'I like your chances', 'The answer is OK', 'Trust your gut: yes',
      'Absolutely', 'Good news is coming', 'A big yes', 'Looks bright', 'Why not? Yes',
      'Flip a coin', 'Sleep on it', 'Too close to call', 'Ask me after tea', 'Ask a friend first',
      'Not this time', 'I would skip it', 'Nope', 'Hmm, no', 'Try another plan',
    ],
  },
  bn: {
    title: 'উত্তর বল', support: 'সহায়তা:',
    privacy: 'গোপনীয়তা নীতি', terms: 'ব্যবহারের শর্তাবলি', contact: 'সহায়তার জন্য যোগাযোগ',
    idleShake: 'হ্যাঁ বা না-র একটি প্রশ্ন ভাবো, তারপর ফোন ঝাঁকাও বা বলে ট্যাপ করো।',
    idle: 'হ্যাঁ বা না-র একটি প্রশ্ন ভাবো, তারপর বলে ট্যাপ করো।',
    busy: 'ভাবছি…',
    againShake: 'আরেকটি প্রশ্নের জন্য ঝাঁকাও বা ট্যাপ করো।',
    again: 'আরেকটি প্রশ্নের জন্য ট্যাপ করো।',
    ball: 'বলকে জিজ্ঞেস করো',
    answers: [
      'হ্যাঁ, এগিয়ে যাও!', 'সব ঠিক আছে। হ্যাঁ!', 'সম্ভাবনা ভালো', 'উত্তর হলো ওকে', 'মন যা বলে, হ্যাঁ',
      'একদম', 'সুখবর আসছে', 'বড় একটা হ্যাঁ', 'ভালোই মনে হচ্ছে', 'কেন নয়? হ্যাঁ',
      'টস করে দেখো', 'কাল ভেবে দেখো', 'বলা কঠিন', 'চা খেয়ে এসে জিজ্ঞেস করো', 'আগে বন্ধুকে জিজ্ঞেস করো',
      'এবার নয়', 'আমি হলে করতাম না', 'না', 'উঁহু, না', 'অন্য কিছু ভাবো',
    ],
  },
};
const $ = (id) => document.getElementById(id);
const ball = $('ball');
let state = 'idle', index = -1, lang = 'en';
let canShake = false;       // true once real motion data has arrived
let askedMotion = false;

// Storage can be blocked; the app works without it.
function load() { try { return localStorage.getItem('nnok-answer-ball-lang'); } catch { return null; } }
function save(v) { try { localStorage.setItem('nnok-answer-ball-lang', v); } catch { /* ignore */ } }

function render() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  ball.dataset.state = state;
  ball.setAttribute('aria-label', t.ball);
  if (state === 'done') $('answer').textContent = t.answers[index];
  const key = state === 'busy' ? 'busy' : (state === 'idle' ? 'idle' : 'again') + (canShake ? 'Shake' : '');
  $('hint').textContent = t[key];
}

function ask() {
  if (state === 'busy') return;
  state = 'busy';
  $('live').textContent = '';
  render();
  if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate([30, 100, 30, 100, 30]);
  setTimeout(() => {
    const n = TEXT[lang].answers.length;
    // Any answer but the last one shown.
    index = index < 0 ? Math.floor(Math.random() * n) : (index + 1 + Math.floor(Math.random() * (n - 1))) % n;
    state = 'done';
    render();
    $('live').textContent = TEXT[lang].answers[index];
  }, 1100);
}

let lastShake = 0;
function onMotion(e) {
  const a = e.accelerationIncludingGravity;
  if (!a || a.x === null) return;
  if (!canShake) { canShake = true; render(); }
  const now = Date.now();
  if (Math.hypot(a.x, a.y, a.z) > 2.4 * 9.81 && now - lastShake > 1500) { lastShake = now; ask(); }
}
addEventListener('devicemotion', onMotion);
// Some browsers (iPhone, for one) only send motion data after the person taps and agrees.
const needsMotionOk = typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function';

ball.addEventListener('click', () => {
  if (needsMotionOk && !canShake && !askedMotion) {
    askedMotion = true;
    DeviceMotionEvent.requestPermission().catch(() => {});
  }
  ask();
});
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang; save(lang); render();
}));

const wanted = new URLSearchParams(location.search).get('lang') || load() || navigator.language.slice(0, 2);
lang = wanted === 'bn' ? 'bn' : 'en';
render();
// Inside another site's frame (such as itch.io), open links in a new tab and leave offline use to that site.
const framed = self !== top;
if (framed) document.querySelectorAll('footer nav a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
if (!framed && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
