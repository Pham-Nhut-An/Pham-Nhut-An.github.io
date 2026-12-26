/* Đồng hồ giờ Việt Nam.
   Nguồn giờ: tiêu đề Date trong phản hồi của chính trang này (máy chủ GitHub Pages), hỏng thì hỏi Cloudflare.
   Cả hai chỉ báo tới giây, nên cách đo là canh gửi yêu cầu đúng lúc giây sắp nhảy. Mỗi lần đo cho biết độ lệch
   phải nằm trong một khoảng, giao các khoảng lại thì còn khoảng rất hẹp, cỡ thời gian đi về của mạng.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const $ = id => document.getElementById(id);
const PRESETS = [0, 9, 12, 15, 18, 20, 21];           // các giờ bấm nhanh, sửa ở đây
const HOUR = 3600e3, DAY = 24 * HOUR, VN = 7 * HOUR;  // Việt Nam không đổi giờ theo mùa
const PROBES = 8, RESYNC = 5 * 60e3;

// ---------------------------------------------------------------- giờ chuẩn
// Đồng hồ đơn điệu của trình duyệt: không nhảy khi ai đó chỉnh giờ máy
const local = () => performance.timeOrigin + performance.now();
let offset = Date.now() - local(), sync = { state: 'wait' }, syncing = false, lastSync = 0, skew = 0;
const now = () => local() + offset;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// wqkgUGjhuqFtIE5o4buxdCBBbiwgamFyZGFuaS1waGFtLndvcms=
const get = (url, method) => fetch(url, { method, cache: 'no-store', signal: AbortSignal.timeout(5000) });

const SOURCES = [
    async () => Date.parse((await get('../CNAME?t=' + Math.random(), 'HEAD')).headers.get('date')),
    async () => Math.floor(+(await (await get('https://one.one.one.one/cdn-cgi/trace')).text()).match(/ts=(\d+)/)[1]) * 1000
];

async function measure(read) {
    let lo = -Infinity, hi = Infinity, trip = Infinity, fails = 0;
    for (let i = 0; i < PROBES; i++) {
        if (i > 1) {   // canh để máy chủ nhận yêu cầu ngay quanh lúc nhảy giây
            const wait = 1000 - (((local() + (lo + hi) / 2 + trip / 2) % 1000) + 1000) % 1000;
            await sleep(wait);
        }
        const sent = local();
        let second;
        try { second = await read(); } catch (e) { second = NaN; }
        const got = local();
        if (!Number.isFinite(second)) { if (++fails > 2) throw new Error('nguồn giờ không trả lời'); continue; }
        trip = Math.min(trip, got - sent);
        const a = second - got, b = second + 1000 - sent;
        if (a > hi || b < lo) { lo = a; hi = b; continue; }   // mâu thuẫn với các lần trước: đo lại từ đầu
        lo = Math.max(lo, a);
        hi = Math.min(hi, b);
    }
    return { offset: (lo + hi) / 2, error: (hi - lo) / 2 };
}

async function synchronize() {
    if (syncing) return;
    syncing = true;
    if (sync.state !== 'ok') sync = { state: 'wait' };
    paintSync();
    let best = null;
    for (const read of SOURCES) {
        try { best = await measure(read); } catch (e) { continue; }
        if (best.error < 250) break;
    }
    if (best) {
        offset = best.offset;
        sync = { state: 'ok', error: best.error, drift: Date.now() - now() };
    } else if (sync.state !== 'ok') {
        sync = { state: 'fail' };
    }
    lastSync = local();
    skew = Date.now() - local();
    syncing = false;
    paintSync();
    if (beeps.length) scheduleBeeps();
}

function paintSync() {
    const num = ms => (Math.max(10, Math.abs(ms)) / 1000).toLocaleString(T('vi-VN', 'en-US'), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const s = $('state'), d = $('drift');
    $('resync').disabled = syncing;
    d.textContent = '';
    if (sync.state === 'ok') {
        s.className = 'ok';
        s.textContent = T(`Đã khớp giờ chuẩn, sai số khoảng ±${num(sync.error)} giây.`, `Synced, accurate to about ±${num(sync.error)} s.`);
        if (Math.abs(sync.drift) >= 50) {
            d.textContent = sync.drift < 0
                ? T(`Giờ máy bạn đang chậm ${num(sync.drift)} giây.`, `Your device's clock is ${num(sync.drift)} s slow.`)
                : T(`Giờ máy bạn đang nhanh ${num(sync.drift)} giây.`, `Your device's clock is ${num(sync.drift)} s fast.`);
        }
    } else if (sync.state === 'fail') {
        s.className = 'warn';
        s.textContent = T('Chưa lấy được giờ chuẩn, đang tạm dùng giờ máy bạn.', 'Could not reach a time source, using your device\'s clock for now.');
    } else {
        s.className = '';
        s.textContent = T('Đang lấy giờ chuẩn…', 'Getting the exact time…');
    }
}

// ---------------------------------------------------------------- giờ mở sale
let goalSec = 0, goal = 0;   // giây trong ngày, và mốc thời gian tuyệt đối
try { const v = localStorage.getItem('saleTime'); if (v !== null && +v >= 0 && +v < 86400) goalSec = Math.floor(+v); } catch (e) { /* chế độ riêng tư */ }
// Link có sẵn giờ, ví dụ /dong-ho/#19:30 (bot săn kèo dùng)
const fromLink = location.hash.match(/^#([01]?\d|2[0-3])[:h]([0-5]\d)?$/);
if (fromLink) goalSec = fromLink[1] * 3600 + (fromLink[2] || 0) * 60;
const two = n => String(n).padStart(2, '0');
const clockText = s => two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60);
const goalLabel = s => clockText(s).replace(/:00$/, '');

function nextGoal() {
    const t = now(), midnight = Math.floor((t + VN) / DAY) * DAY - VN;
    goal = midnight + goalSec * 1000;
    if (goal <= t) goal += DAY;
}
function setGoal(sec) {
    goalSec = sec;
    try { localStorage.setItem('saleTime', sec); } catch (e) { /* chế độ riêng tư */ }
    nextGoal();
    paintGoal();
    if (soundOn) scheduleBeeps();
    keepAwake();
}
function paintGoal() {
    const today = Math.floor((now() + VN) / DAY) === Math.floor((goal + VN) / DAY);
    $('goalText').textContent = T(`Còn lại tới ${goalLabel(goalSec)} ${today ? 'hôm nay' : 'ngày mai'}`, `Until ${goalLabel(goalSec)} ${today ? 'today' : 'tomorrow'}`);
    $('chips').replaceChildren(...PRESETS.map(h => {
        const b = document.createElement('button');
        b.textContent = T(h + 'h', two(h) + ':00');
        b.setAttribute('aria-pressed', goalSec === h * 3600);
        b.onclick = () => setGoal(h * 3600);
        return b;
    }));
    $('custom').value = clockText(goalSec);
}

// Giữ màn hình điện thoại sáng trong lúc canh giờ
let wake = null;
async function keepAwake() {
    try { if (!wake || wake.released) wake = await navigator.wakeLock.request('screen'); } catch (e) { /* không hỗ trợ */ }
}

// ---------------------------------------------------------------- tiếng bíp
// Đặt lịch trước trên đồng hồ âm thanh, nên vẫn kêu đúng lúc khi bạn đang ở tab khác
let audio = null, soundOn = false, beeps = [], beepsFor = 0;
function beep(at, freq, len) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.25, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(g).connect(audio.destination);
    o.start(at);
    o.stop(at + len);
    return o;
}
function clearBeeps() { for (const o of beeps) { try { o.stop(); } catch (e) { /* đã kêu xong */ } } beeps = []; beepsFor = 0; }
function scheduleBeeps() {
    clearBeeps();
    if (!soundOn) return;
    const zero = audio.currentTime + (goal - now()) / 1000 - (audio.outputLatency || 0);
    for (let s = 10; s >= 0; s--) if (zero - s > audio.currentTime) beeps.push(s ? beep(zero - s, s <= 3 ? 1175 : 880, 0.12) : beep(zero, 1760, 0.9));
    beepsFor = goal;
}
function wakeAudio() { audio = audio || new AudioContext(); return audio.resume(); }

$('lang').onclick = toggleLanguage;
$('sound').onclick = async () => {
    soundOn = !soundOn;
    $('sound').setAttribute('aria-pressed', soundOn);
    if (soundOn) await wakeAudio();
    scheduleBeeps();
};
$('test').onclick = async () => { await wakeAudio(); const t = audio.currentTime + 0.05; beep(t, 880, 0.12); beep(t + 0.35, 1175, 0.12); beep(t + 0.7, 1760, 0.6); };
$('custom').onchange = e => {
    const p = e.target.value.split(':').map(Number);
    if (p.length >= 2) setGoal(p[0] * 3600 + p[1] * 60 + (p[2] || 0));
};
$('resync').onclick = synchronize;

// ---------------------------------------------------------------- vẽ
const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)');
for (let i = 0; i < 60; i++) {
    const l = document.createElementNS(NS, 'line'), a = i * Math.PI / 30, r = i % 5 ? 47.4 : 46;
    for (const [k, v] of Object.entries({ x1: Math.sin(a) * r, y1: -Math.cos(a) * r, x2: Math.sin(a) * 49, y2: -Math.cos(a) * 49 })) l.setAttribute(k, v.toFixed(3));
    l.setAttribute('class', i % 5 ? 'tick' : 'tick big');
    $('ticks').append(l);
}

let shownSec = -1, shownDay = -1;
function paint() {
    const t = now(), d = new Date(t + VN), sec = Math.floor(t / 1000);
    $('tenth').textContent = '.' + Math.floor(d.getUTCMilliseconds() / 100);
    const m = (d.getUTCSeconds() + (still.matches ? 0 : d.getUTCMilliseconds() / 1000)) / 60, a = m * Math.PI * 2;
    const x = Math.sin(a) * 41.5, y = -Math.cos(a) * 41.5;
    $('planet').setAttribute('cx', x);
    $('planet').setAttribute('cy', y);
    $('arc').setAttribute('d', `M0 -41.5A41.5 41.5 0 ${m > 0.5 ? 1 : 0} 1 ${x} ${y}`);

    if (t >= goal + 10e3) { nextGoal(); paintGoal(); }
    const left = goal - t, open = left <= 0, soon = left < 60e3;
    $('panel').className = 'panel' + (open ? ' now' : soon ? ' soon' : '');
    // Dưới một phút thì hiện phần mười giây; còn lại làm tròn lên để về 0 đúng lúc mở bán
    $('left').textContent = open ? T('Tới giờ!', 'Go!') : soon ? (Math.floor(left / 100) / 10).toFixed(1) : clockText(Math.ceil(left / 1000));

    if (sec === shownSec) return;
    shownSec = sec;
    $('time').textContent = clockText(Math.floor((t + VN) % DAY / 1000));
    document.title = (open ? T('Tới giờ!', 'Go!') : clockText(Math.max(0, Math.ceil(left / 1000)))) + ' · ' + T('Săn sale', 'Sale clock');
    const day = Math.floor((t + VN) / DAY);
    if (day !== shownDay) {
        shownDay = day;
        $('date').textContent = d.toLocaleDateString(T('vi-VN', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
        paintGoal();
    }
}
function upkeep() {
    paint();
    if (soundOn && goal > now() && beepsFor !== goal) scheduleBeeps();
    // Máy vừa ngủ dậy hoặc vừa bị chỉnh giờ thì hai đồng hồ trong máy lệch nhau: lấy lại giờ chuẩn
    if (!syncing && (local() - lastSync > (sync.state === 'ok' ? RESYNC : 20e3) || Math.abs(Date.now() - local() - skew) > 200)) synchronize();
}
function refreshDynamicText() { shownSec = shownDay = -1; paintSync(); paint(); Pip.paint(); }

document.addEventListener('visibilitychange', () => { if (!document.hidden) { upkeep(); if (wake) keepAwake(); } });
addEventListener('online', synchronize);
addEventListener('DOMContentLoaded', () => {   // chờ cua-so-noi.js
    applyLanguage();
    nextGoal();
    refreshDynamicText();
    synchronize();
    setInterval(upkeep, 1000);
    (function frame() { paint(); requestAnimationFrame(frame); })();
});
