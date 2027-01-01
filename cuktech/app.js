/* Giao diện trang điều khiển củ sạc. sac.js lo phần Bluetooth; ở đây chỉ vẽ và bấm.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const num = (v, d = 1) => v.toLocaleString(T('vi-VN', 'en-US'), { minimumFractionDigits: d, maximumFractionDigits: d });

const MODES = [
    [1, 'AI', 'AI', 'Sạc tự chia công suất theo thiết bị đang cắm.', 'The charger shares power based on what is plugged in.'],
    [2, 'Hỗn hợp', 'Hybrid', 'Hợp khi cắm cùng lúc laptop, điện thoại và đồ nhỏ (Mi Home gọi là hệ sinh thái số).', 'For a laptop, phone and small gear at once (Mi Home calls it the digital ecosystem mode).'],
    [3, 'Một cổng', 'Single', 'Dồn công suất cho một cổng, các cổng khác nhường.', 'Puts the power into one port, the others give way.'],
    [4, 'Chia đều', 'Balanced', 'Chia công suất đều hơn giữa các cổng.', 'Shares power more evenly between ports.']
];
const SCREEN = [[5, '1 phút', '1 minute'], [1, '5 phút', '5 minutes'], [2, '10 phút', '10 minutes'], [3, '30 phút', '30 minutes'], [4, 'Luôn sáng', 'Always on']];
const WAITS = [15, 30, 60, 90, 120, 180, 240, 480];
const RETRY = [2, 4, 8, 15, 30];

let sac = null, device = null, key = null, props = new Map(), stage = '', want = false, small = false, tries = 0, poll = 0;
let hist = [], wh = 0, lastAt = 0, demoOn = false, wrong = false;
const busy = new Set();      // mục đang chờ sạc xác nhận
const lines = [];

function log(s) { lines.push(new Date().toLocaleTimeString('vi-VN') + '  ' + s); if (lines.length > 200) lines.shift(); $('log').textContent = lines.join('\n'); }
let lastSay = null;
function say(fn, cls = 'muted') { lastSay = fn && [fn, cls]; $('msg').className = 'msg ' + cls; $('msg').textContent = fn ? fn() : ''; }

// ---------- Mã của củ sạc: cất trong IndexedDB dưới dạng khoá không đọc lại được ----------
const db = () => new Promise((yes, no) => { const r = indexedDB.open('cuktech', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); });
async function store(mode, f) { const d = await db(); return new Promise((yes, no) => { const t = d.transaction('k', mode), r = f(t.objectStore('k')); t.oncomplete = () => { d.close(); yes(r.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }); }

$('tokenForm').onsubmit = async e => {
    e.preventDefault();
    let v = $('token').value.toLowerCase().replace(/[^0-9a-z]/g, '');
    if (/^[0-9a-f]{32}$/.test(v)) v = v.slice(0, 24);     // Xiaomi có khi ghi mã thành 32 ký tự, phần đầu mới là mã
    if (!/^[0-9a-f]{24}$/.test(v)) return say(() => /^[0-9a-f]{48}$/.test(v)
        ? T('Đây là beaconkey (48 ký tự), không phải mã cần dùng. Mã đúng nằm ở mục token, 24 ký tự.', 'That is the beaconkey (48 characters). The one you need is called token, 24 characters.')
        : T('Mã phải có đúng 24 ký tự, chỉ gồm số và chữ a tới f.', 'The token must be exactly 24 characters: digits and a to f only.'), 'bad');
    key = await tokenKey(v); wrong = false;
    $('token').value = '';
    try { await store('readwrite', s => s.put(key, 'token')); say(() => T('Đã lưu mã trên máy này.', 'Token saved on this device.'), 'ok'); }
    catch (_) { say(() => T('Trình duyệt không cho lưu, mã chỉ dùng được tới khi đóng trang.', 'The browser refused to store it, so the token lasts until you close this page.'), 'warn'); }
    paint();
};
$('forget').onclick = async () => { stop(); key = null; wrong = false; await store('readwrite', s => s.delete('token')).catch(() => {}); say(() => T('Đã xoá mã khỏi máy này.', 'Token removed from this device.')); paint(); };

// ---------- Kết nối ----------
const WHY = {
    token: () => T('Mã không khớp với củ sạc này. Nếu bạn vừa gỡ rồi thêm lại sạc trong Mi Home thì mã đã đổi, lấy mã mới nhé.', 'The token does not match this charger. If you removed and re-added it in Mi Home, the token changed, so get a new one.'),
    proof: () => T('Mã đúng rồi, nhưng sạc từ chối ở bước xác nhận cuối.', 'The token is right, but the charger refused the last sign-in step.'),
    unbound: () => T('Sạc báo chưa gắn với tài khoản nào. Thêm sạc vào Mi Home trước, rồi lấy mã.', 'The charger says it is not bound to an account. Add it in Mi Home first, then get the token.'),
    busy: () => T('Sạc còn giữ phiên cũ. Tắt hẳn Mi Home, đợi chừng 10 giây rồi thử lại.', 'The charger still holds an older session. Fully close Mi Home, wait about 10 seconds and try again.'),
    far: () => T('Không nối được với sạc. Tắt hẳn Mi Home, để máy lại gần sạc rồi thử lại.', 'Could not reach the charger. Fully close Mi Home, move closer and try again.'),
    greet: () => T('Sạc không chào lại. Có thể app khác đang giữ kết nối.', 'The charger did not answer. Another app may be holding the connection.')
};
const FINAL = ['token', 'closed'];
const reason = e => (WHY[e.code] || (() => T('Kết nối bị gián đoạn (', 'The connection was interrupted (') + e.code + ').'))();

async function pick(all) {
    if (want) return stop();
    try {
        device = await navigator.bluetooth.requestDevice(all ? { acceptAllDevices: true, optionalServices: [FE95] }
            : { filters: [{ namePrefix: 'njcuk' }, { namePrefix: 'CUKTECH' }, { namePrefix: 'cuktech' }], optionalServices: [FE95] });
    } catch (e) {
        if (e.name !== 'NotFoundError') say(() => T('Không mở được Bluetooth: ', 'Bluetooth could not open: ') + e.message, 'bad');
        return;
    }
    demoOn = false; wrong = false; reset(); want = true; tries = 0;
    log('thiết bị ' + (device.name || 'không tên'));
    connect();
}
function reset() { props = new Map(); hist = []; wh = 0; lastAt = 0; busy.clear(); recall(); }

async function connect() {
    let sizeRetry = false;
    while (want) {
        say(() => T('Đang nối với sạc…', 'Connecting to the charger…')); stage = 'connect'; paint();
        const s = sac = new Sac(device, key, {
            small, onStage: n => { stage = n; log(n); paint(); }, onProps: m => { if (sac === s) take(m); },
            onLost: async e => { if (sac === s && want) { log('mất: ' + e.code); if (e.code === 'big') small = true; stage = ''; sac = null; tries = 0; paint(); await sleep(1200); if (want && !sac) connect(); } }
        });
        try {
            await s.open();
            if (!want) return s.close();
            tries = 0; stage = 'ready';
            log('đã nối' + (s.version ? ', firmware ' + s.version : ''));
            say(null); paint();
            s.get(TIMERS).then(m => sac === s && take(m)).catch(() => log('sạc không trả lời phần hẹn giờ'));
            return;
        } catch (e) {
            sac = null; stage = '';
            log('lỗi: ' + e.code + (e.message !== e.code ? ' ' + e.message : ''));
            if (!want) return;
            if ((e.code === 'big' || e.code === 'proof') && !small) { small = sizeRetry = true; await sleep(800); continue; }
            if (e.code === 'token') wrong = true;
            if (FINAL.includes(e.code) || tries >= RETRY.length) { want = false; say(() => reason(e), 'bad'); return paint(); }
            const s = RETRY[tries++];
            say(() => reason(e) + ' ' + T(`Đang tự thử lại sau ${s} giây.`, `Retrying in ${s} s.`), 'warn'); paint();
            await sleep(s * 1000);
        }
    }
}
function stop() { want = false; demoOn = false; const s = sac; sac = null; stage = ''; if (s) s.close(); say(() => T('Đã ngắt kết nối.', 'Disconnected.')); paint(); }

// Sạc tự báo khi số thay đổi; im quá 2,5 giây thì hỏi lại
setInterval(() => {
    const s = sac;
    if (!s || !s.ready || busy.size || poll || Date.now() - (s.pushed || 0) < 2500) { if (s && s.ready) tick(); return; }
    poll = 1;
    s.get(ALL).then(m => sac === s && take(m), e => log('đọc hụt: ' + e.code)).finally(() => { poll = 0; });
}, 1000);
setInterval(() => { const s = sac; if (s && s.ready && !busy.size && PORTS.some((_, i) => props.get(9 + i))) s.get(TIMERS).then(m => sac === s && take(m), () => {}); }, 30000);

function take(m) { for (const [k, v] of m) props.set(k, v); tick(); paint(); }
const total = () => PORTS.reduce((n, _, i) => n + port(i, props).watt, 0);
// Cộng dồn điện đã cấp và ghi một điểm cho biểu đồ
function tick() {
    if (!props.has(1)) return;
    const now = Date.now(), w = total();
    if (lastAt) { const dt = now - lastAt; if (dt < 900) return; if (dt < 15000) wh += w * dt / 3.6e6; }
    lastAt = now;
    hist.push([now, w]);
    while (hist.length && now - hist[0][0] > 6e5) hist.shift();
    screen(); draw();
}

// ---------- Ghi ----------
async function put(piid, type, value, mark = piid) {
    if (!sac || !sac.ready || busy.has(mark)) return;
    const s = sac;
    busy.add(mark); say(null); paint();
    try { await s.set(piid, type, value); log(`ghi ${piid} = ${value}`); if (piid === LOW && value) remember({ at: Date.now() }); }
    catch (e) {
        log(`ghi ${piid} hụt: ${e.code}`);
        if (sac === s) say(() => e.code === 'ignored' ? T('Sạc nhận lệnh nhưng không đổi. Thử lại một lần nữa nhé.', 'The charger took the command but did not change. Try once more.')
            : T('Chưa đổi được. ', 'That did not work. ') + reason(e), 'bad');
    }
    busy.delete(mark); paint();
}
// Sạc chỉ giữ cổng A khoảng 4 giờ rồi tự thôi, không có lệnh giữ mãi. Chọn "Cho tới khi tắt" thì trang tắt bật lại mục này trước khi hết giờ,
// và bật lại nếu sạc đã tự thôi. Chỉ làm được lúc trang đang nối với sạc.
const LOW = 15, RENEW = 3.75 * 3600e3;
let low, heldAt = 0;
function recall() { low = { keep: false, at: 0 }; try { Object.assign(low, JSON.parse(localStorage.getItem('cuk-a'))); } catch (_) { /* không đọc được thì coi như chưa chọn */ } }
recall();
function remember(x) { low = { ...low, ...x }; if (!demoOn) try { localStorage.setItem('cuk-a', JSON.stringify(low)); } catch (_) { /* chế độ riêng tư */ } }
async function pickLow(v) {
    remember({ keep: v === 2 }); heldAt = 0;
    if (!v !== !props.get(LOW)) await put(LOW, 'bool', v ? 1 : 0); else paint();
}
async function holdLow() {
    const now = Date.now();
    if (!low.keep || demoOn || stage !== 'ready' || !props.has(LOW) || busy.has(LOW) || now - heldAt < 60000) return;
    const on = !!props.get(LOW);
    if (on && now - low.at < RENEW) return;
    heldAt = now; log(on ? 'cổng A: gia hạn trước khi hết 4 giờ' : 'cổng A: sạc đã thôi, bật lại');
    if (on) await put(LOW, 'bool', 0);
    if (low.keep) await put(LOW, 'bool', 1);
}
setInterval(holdLow, 5000);
function sure(title, text, yes) {
    $('askTitle').textContent = title; $('askText').textContent = text; $('askYes').textContent = yes;
    const d = $('ask'); d.returnValue = ''; d.showModal();
    return new Promise(r => { d.onclose = () => r(d.returnValue === 'yes'); });
}
async function flip(i) {
    const p = port(i, props);
    if (p.on === null) return;
    if (p.on && p.watt > 0 && !await sure(T(`Tắt cổng ${PORTS[i]}?`, `Turn off port ${PORTS[i]}?`),
        T(`Cổng này đang cấp ${num(p.watt)} W. Tắt thì thiết bị ngừng sạc ngay.`, `It is delivering ${num(p.watt)} W. The device stops charging right away.`), T('Tắt cổng', 'Turn off'))) return;
    const mask = props.get(16);
    put(16, 'u8', p.on ? mask & ~(1 << i) : mask | (1 << i), 'port' + i);
}

// ---------- Các thẻ ----------
const TABS = ['ports', 'chart', 'modes', 'set', 'protos'];
function openTab(name) {
    for (const t of TABS) { const on = t === name; $('p-' + t).hidden = !on; $('t-' + t).setAttribute('aria-selected', on); $('t-' + t).tabIndex = on ? 0 : -1; }
    draw();
}
TABS.forEach((t, i) => {
    $('t-' + t).onclick = () => openTab(t);
    $('t-' + t).onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); const n = TABS[(i + d + TABS.length) % TABS.length]; openTab(n); $('t-' + n).focus(); } };
});
$('openLog').onclick = () => $('logBox').showModal();

// ---------- Vẽ ----------
// Dây cáp đi từ bốn cổng ra hai mép trang. Mỗi dây ba lớp: viền, vỏ, xung điện. Xung nằm ở lớp riêng để khi nó chạy, trình duyệt khỏi vẽ lại dây và bóng đổ.
const wire = cls => PORTS.map(() => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', cls); return p; });
const edges = wire('cable-edge'), sheaths = wire('sheath'), pulses = wire('pulse');
PORTS.forEach((_, i) => { pulses[i].setAttribute('pathLength', 240); $('wires').append(edges[i], sheaths[i]); $('sparks').append(pulses[i]); });
function lay() {
    const H = document.body.clientHeight, o = document.body.getBoundingClientRect(), W = o.width;
    jacks.forEach((j, i) => {
        const r = j.querySelector('i').getBoundingClientRect(), x = r.left + r.width / 2 - o.left, y = r.bottom - o.top - 3;
        // Hai dây trái ra mép trái, hai dây phải luồn sau bảng ra mép phải; dây ngoài nằm trên, dây trong võng xuống dưới, không chạm chân trang
        const out = i < 2 ? -30 : W + 30, side = Math.sign(out - x), low = Math.min(H - 72, y + [66, 104, 104, 66][i]), sag = [34, 46, 46, 34][i];
        const d = `M${x} ${y}V${y + 12}C${x} ${low - 6} ${x + side * sag} ${low} ${x + side * (sag + 60)} ${low}S${out - side * (Math.abs(out - x) * 0.3)} ${low - [30, 12, 26, 44][i]} ${out} ${low - [18, 0, 8, 26][i]}`;
        for (const l of [edges, sheaths, pulses]) l[i].setAttribute('d', d);
    });
}
const jacks = PORTS.map((n, i) => { const d = el('div', i === 3 ? 'usba' : ''); d.append(el('i'), el('span', '', n)); $('jacks').append(d); return d; });
const rows = PORTS.map((n, i) => {
    const r = { box: el('div', 'port'), w: el('div', 'w'), d: el('div', 'd'), t: el('select'), s: el('button', 'sw') };
    r.s.setAttribute('role', 'switch'); r.s.onclick = () => flip(i);
    r.t.onchange = () => { const v = +r.t.value; if (v >= 0) put(9 + i, 'u16', v); };
    r.box.append(el('b', '', n), r.w, r.t, r.s, r.d); $('ports').append(r.box);
    return r;
});
const modeKeys = MODES.map(([v]) => { const b = el('button'); b.append(el('span'), el('small')); b.onclick = () => props.get(5) !== v && put(5, 'u8', v); $('modes').append(b); return b; });
const protoKeys = PORTS.map((n, i) => {
    const line = el('div', 'protos'), set = el('div', 'row'); line.append(el('b', '', n), set); $('protos').append(line);
    return Object.keys(PROTO_BITS[i]).map(name => { const b = el('button', '', name); b.onclick = () => { const m = props.get(21); if (m !== undefined) put(21, 'u32', protoMask(m, i, name, !(m >>> PROTO_BITS[i][name] & 1))); }; set.append(b); return [b, PROTO_BITS[i][name]]; });
});
const SETTINGS = [
    [6, 'u8', 'Tự tắt màn hình sau', 'Turn the screen off after', '', '', SCREEN],
    [19, 'bool', 'Tắt màn hình khi không sạc', 'Screen off when idle', '', ''],
    [20, 'bool', 'Khoá chiều màn hình', 'Lock screen rotation', '', ''],
    [13, 'u8', 'Ngôn ngữ trên sạc', 'Charger language', '', '', [[0, 'Tiếng Anh', 'English'], [1, 'Tiếng Trung', 'Chinese']]],
    [LOW, 'low', 'Giữ cổng A luôn cấp điện', 'Keep port A powered', '', '', [[0, 'Tắt', 'Off'], [1, 'Khoảng 4 giờ', 'About 4 hours'], [2, 'Cho tới khi tắt', 'Until turned off']]]
].map(([piid, type, vi, en, nvi, nen, opts]) => {
    const line = el('label', 'set'), name = el('span'), c = el(opts ? 'select' : 'button', opts ? '' : 'sw');
    if (opts) c.onchange = () => type === 'low' ? pickLow(+c.value) : put(piid, type, +c.value); else { c.type = 'button'; c.setAttribute('role', 'switch'); c.onclick = () => put(piid, type, props.get(piid) ? 0 : 1); }
    line.append(name, c); $('settings').append(line);
    return () => {
        let v = props.get(piid);
        if (type === 'low') {
            if (low.keep && v !== undefined) v = 2;
            nvi = v === 2 ? 'Trang tự gia hạn trước mỗi 4 giờ. Cần để trang này mở và nối với sạc.' : 'Cho tai nghe, đồng hồ ăn dòng nhỏ.';
            nen = v === 2 ? 'This page renews it before each 4 hours. Keep the page open and connected.' : 'For earbuds and watches that draw little.';
        }
        name.textContent = T(vi, en); if (nvi) name.append(el('small', '', T(nvi, nen)));
        c.setAttribute('aria-label', T(vi, en)); c.disabled = v === undefined || busy.has(piid);
        if (opts) options(c, opts.map(([k, a, b]) => [k, T(a, b)]), v); else toggle(c, !!v, busy.has(piid));
    };
});
function toggle(b, on, wait) { b.setAttribute('aria-checked', on); b.classList.toggle('wait', wait); }
// Chỉ dựng lại danh sách khi nội dung đổi, để danh sách đang mở không bị đóng lại
function options(s, list, v) {
    if (v !== undefined && !list.some(o => o[0] === v)) list = [[v, String(v)], ...list];
    const sign = JSON.stringify(list);
    if (s.sign !== sign) { s.sign = sign; s.replaceChildren(...list.map(([k, t]) => { const o = el('option', '', t); o.value = k; return o; })); }
    if (v !== undefined && document.activeElement !== s || s.last !== v) s.value = v;
    s.last = v;
}
const span = m => m < 60 ? T(m + ' phút', m + ' min') : num(m / 60, m % 60 ? 1 : 0) + T(' giờ', ' h');

function screen() {
    const live = props.has(1) && (stage === 'ready' || demoOn), w = live ? total() : 0;
    $('total').replaceChildren(live ? num(w) : '–'); if (live) $('total').append(el('small', '', 'W'));
    const m = MODES.find(x => x[0] === props.get(5));
    $('screenMode').textContent = live && m ? T(m[1], m[2]) : '';
    $('energy').textContent = live ? T('Đã cấp ', 'Delivered ') + num(wh, wh < 10 ? 2 : 1) + ' Wh' : T('Chưa nối', 'Not connected');
    PORTS.forEach((_, i) => { const p = live ? port(i, props).watt : 0; pulses[i].classList.toggle('live', p > 0); pulses[i].style.setProperty('--s', (p > 60 ? 0.45 : p > 25 ? 0.7 : p > 8 ? 1.1 : 1.9) + 's'); });
    document.querySelector('.brick').style.setProperty('--load', Math.min(1, w / 120));
}
function paint() {
    const on = stage === 'ready', trying = want && !on, can = !!navigator.bluetooth;
    document.body.classList.toggle('idle', !on); document.body.classList.toggle('on', on);
    $('state').className = 'pill ' + (on && !demoOn ? 'on' : trying ? 'busy' : '');
    $('stateText').textContent = demoOn ? T('Số liệu giả', 'Sample data') : on ? T('Đã nối', 'Connected') : trying ? ({ login: T('Đang xác nhận', 'Signing in'), proof: T('Đang xác nhận', 'Signing in'), read: T('Đang đọc', 'Reading') }[stage] || T('Đang nối', 'Connecting')) : T('Chưa nối', 'Not connected');
    $('unsupported').hidden = can || demoOn;
    $('unsupported').textContent = T('Trình duyệt này không có Bluetooth cho web. Mở trang bằng Chrome hoặc Edge trên máy tính hay điện thoại Android. Safari trên iPhone không hỗ trợ.', 'This browser has no Web Bluetooth. Open the page in Chrome or Edge on a computer or Android phone. Safari on iPhone does not support it.');
    $('needToken').hidden = (!!key && !wrong) || on; $('tips').hidden = !key || on || !can;
    const c = $('connect'); c.hidden = (!key || !can) && !want && !demoOn; c.textContent = on || trying ? (demoOn ? T('Thôi xem thử', 'Leave sample') : T('Ngắt kết nối', 'Disconnect')) : T('Nối', 'Connect'); c.classList.toggle('primary', !on && !trying);
    $('any').hidden = !key || !can || want || demoOn; $('forget').hidden = !key || on; $('demo').hidden = want || demoOn;
    $('token').setAttribute('placeholder', T('24 ký tự 0-9 a-f', '24 characters 0-9 a-f')); $('token').setAttribute('aria-label', T('Mã của củ sạc', 'Charger token'));
    document.querySelectorAll('.live').forEach(x => { x.hidden = !on; }); $('openLog').hidden = !lines.length;

    PORTS.forEach((n, i) => {
        const p = port(i, props), r = rows[i], wait = busy.has('port' + i);
        jacks[i].className = (i === 3 ? 'usba ' : '') + (on && p.watt > 0 ? 'live' : on && p.on === false ? 'cut' : '');
        r.box.classList.toggle('off', p.on === false);
        r.w.replaceChildren(num(p.watt)); r.w.append(el('small', '', ' W'));
        r.d.textContent = p.on === false ? T('Đã tắt', 'Off') : p.active ? [num(p.volt) + '\u00a0V', num(p.amp) + '\u00a0A', p.proto, p.cap ? T('tối đa\u00a0', 'up to\u00a0') + num(p.cap, p.cap % 1 ? 1 : 0) + '\u00a0W' : ''].filter(Boolean).join(' · ') : T('Đang trống', 'Nothing charging');
        toggle(r.s, !!p.on, wait); r.s.disabled = p.on === null || wait; r.s.setAttribute('aria-label', T('Cổng ', 'Port ') + n);
        const opts = [[0, p.timer ? T('Bỏ hẹn', 'Cancel timer') : T('Hẹn tắt', 'Timer')], ...WAITS.map(m => [m, T('Tắt sau ', 'Off in ') + span(m)])];
        if (p.timer && !WAITS.includes(p.timer)) opts.push([p.timer, T('Còn ', '') + span(p.timer) + T('', ' left')]);
        options(r.t, opts, p.timer); r.t.disabled = !props.has(9 + i) || busy.has(9 + i); r.t.setAttribute('aria-label', T('Hẹn giờ tắt cổng ', 'Turn-off timer for port ') + n);
    });
    MODES.forEach((m, i) => { modeKeys[i].firstChild.textContent = T(m[1], m[2]); modeKeys[i].lastChild.textContent = T(m[3], m[4]); modeKeys[i].setAttribute('aria-pressed', props.get(5) === m[0]); modeKeys[i].disabled = busy.has(5); });
    SETTINGS.forEach(f => f());
    const mask = props.get(21);
    protoKeys.flat().forEach(([b, bit]) => { b.setAttribute('aria-pressed', mask !== undefined && !!(mask >>> bit & 1)); b.disabled = mask === undefined || busy.has(21); });
    screen(); draw();
}

// Biểu đồ một đường: tổng công suất 10 phút gần nhất
let hover = null;
function draw() {
    const c = $('graph'), W = c.clientWidth, H = c.clientHeight;
    if (!W || !hist.length) return;
    const d = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    const L = 34, B = H - 20, now = hist[hist.length - 1][0], peak = Math.max(...hist.map(p => p[1])), top = [10, 20, 40, 60, 80, 120, 160].find(v => v >= peak) || 160;
    const long = Math.min(6e5, Math.max(6e4, now - hist[0][0])), x = t => L + (W - L - 6) * (1 - (now - t) / long), y = w => B - (B - 8) * w / top;
    g.font = '12px "JetBrains Mono",monospace'; g.fillStyle = '#4d5a69'; g.strokeStyle = 'rgba(21,32,48,.12)'; g.lineWidth = 1; g.textAlign = 'right';
    for (const v of [0, top / 2, top]) { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(W, y(v)); g.stroke(); g.fillText(v, L - 8, y(v) + 4); }
    g.textAlign = 'left'; g.fillText('−' + (long < 12e4 ? Math.round(long / 1000) + T(' giây', ' s') : Math.round(long / 6e4) + T(' phút', ' min')), L, H - 3); g.textAlign = 'right'; g.fillText(T('bây giờ', 'now'), W - 2, H - 3);
    g.beginPath(); hist.forEach((p, i) => (i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1])))); g.strokeStyle = '#d9640a'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
    g.lineTo(x(now), B); g.lineTo(x(hist[0][0]), B); g.fillStyle = 'rgba(255,143,43,.2)'; g.fill();
    const at = hover === null ? null : hist.reduce((a, p) => Math.abs(x(p[0]) - hover) < Math.abs(x(a[0]) - hover) ? p : a);
    $('tip').hidden = !at;
    if (at) {
        g.strokeStyle = 'rgba(21,32,48,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x(at[0]), 8); g.lineTo(x(at[0]), B); g.stroke();
        g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(x(at[0]), y(at[1]), 6, 0, 7); g.fill(); g.fillStyle = '#d9640a'; g.beginPath(); g.arc(x(at[0]), y(at[1]), 4, 0, 7); g.fill();
        $('tip').textContent = num(at[1]) + ' W · ' + new Date(at[0]).toLocaleTimeString('vi-VN'); $('tip').style.left = Math.min(W - 74, Math.max(74, x(at[0]))) + 'px';
    }
    $('peak').textContent = T('cao nhất ', 'peak ') + num(peak) + ' W';
    c.setAttribute('aria-label', T(`Hiện ${num(total())} W, cao nhất ${num(peak)} W`, `Now ${num(total())} W, peak ${num(peak)} W`));
}
$('graph').onpointermove = $('graph').onpointerdown = e => { hover = e.offsetX; draw(); };
$('graph').onpointerleave = $('graph').onblur = () => { hover = null; draw(); };
$('graph').onkeydown = e => { const k = { ArrowLeft: -12, ArrowRight: 12 }[e.key]; if (k) { e.preventDefault(); hover = Math.max(34, Math.min($('graph').clientWidth, (hover ?? $('graph').clientWidth) + k)); draw(); } };
addEventListener('resize', draw);
new ResizeObserver(lay).observe(document.body); new ResizeObserver(lay).observe($('jacks'));

// ---------- Xem thử: một củ sạc giả trong trang, không dùng Bluetooth ----------
class Fake {
    constructor() {
        this.ready = true; this.t0 = Date.now();
        this.v = new Map([[5, 1], [6, 2], [7, 0], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0], [15, 0], [16, 15], [19, 1], [20, 0], [21, 0x03030f0f]]);
    }
    close() { this.ready = false; }
    async get() {
        const t = (Date.now() - this.t0) / 1000, m = new Map(this.v), wob = (a, b, k) => Math.round(a + b * Math.sin(t / k) + Math.random());
        const load = [[200, wob(31, 2, 9), 6], [90, wob(22, 4, 14), 2], [0, 0, 0], [50, wob(8, 1, 5), 0x10]];
        load.forEach(([v, a, cap], i) => m.set(i + 1, v && this.v.get(16) >> i & 1 ? v * 2 ** 24 + a * 65536 + cap * 256 + 1 : 0));
        m.set(17, 7 * 2 ** 24 + 65 * 65536 + (8 << 8) + 33); m.set(18, 1 << 8);
        return m;
    }
    async set(p, _, v) { await sleep(350); this.v.set(p, v); take(await this.get()); }
}
$('demo').onclick = async () => { reset(); demoOn = true; sac = new Fake(); stage = 'ready'; say(() => T('Số liệu giả để xem giao diện.', 'Made-up numbers to show the interface.'), 'warn'); take(await sac.get()); };

$('connect').onclick = () => (want || demoOn ? stop() : pick(false));
$('any').onclick = () => pick(true);
$('lang').onclick = toggleLanguage;
function refreshDynamicText() { document.title = T('Điều khiển sạc CUKTECH 10 Ultra', 'CUKTECH 10 Ultra controller'); paint(); if (lastSay) $('msg').textContent = lastSay[0](); }
addEventListener('pagehide', () => { if (sac) sac.close(); });
addEventListener('pageshow', e => { if (e.persisted) { want = false; sac = null; stage = ''; demoOn = false; paint(); } });

applyLanguage(); openTab('ports'); refreshDynamicText();
store('readonly', s => s.get('token')).then(k => { if (k && !key) { key = k; paint(); } }).catch(() => {});
