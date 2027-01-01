/* Lịch tây và lịch ta. Ngày lễ ở SOLAR, LUNAR, ngày nghỉ từng năm ở OFF. Phần tính âm lịch nằm ở am-lich.js.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const $ = id => document.getElementById(id);
const today = () => Math.floor((Date.now() + 7 * 3600e3) / 864e5);   // ngày theo giờ Việt Nam
const clamp = n => Math.min(Am.max, Math.max(Am.min, n));
const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
const parse = s => { const p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!p) return null; const n = Am.num(+p[1], +p[2], +p[3]); return iso(n) === s && n >= Am.min && n <= Am.max ? n : null; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

const WEEK = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const WEEK_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const weekday = w => T(WEEK[w], WEEK_EN[w]);
const LM = ['', 'Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];

// ---------------------------------------------------------------- ngày lễ
// [ngày, tháng, tên, tên tiếng Anh, được nghỉ từ năm nào]
const SOLAR = [[1, 1, 'Tết Dương lịch', "New Year's Day", 1970], [14, 2, 'Lễ Tình nhân', "Valentine's Day"], [8, 3, 'Quốc tế Phụ nữ', "International Women's Day"],
    [30, 4, 'Giải phóng miền Nam', 'Reunification Day', 1976], [1, 5, 'Quốc tế Lao động', 'Labour Day', 1970], [1, 6, 'Quốc tế Thiếu nhi', "Children's Day"],
    [27, 7, 'Thương binh, Liệt sĩ', 'War Invalids and Martyrs Day', 2027], [2, 9, 'Quốc khánh', 'National Day', 1970], [20, 10, 'Phụ nữ Việt Nam', "Vietnamese Women's Day"],
    [20, 11, 'Nhà giáo Việt Nam', "Vietnamese Teachers' Day"], [24, 11, 'Ngày Văn hóa Việt Nam', 'Vietnam Culture Day', 2026], [24, 12, 'Đêm Giáng sinh', 'Christmas Eve'], [25, 12, 'Giáng sinh', 'Christmas']];
const LUNAR = [[1, 1, 'Mùng 1 Tết', 'Lunar New Year', 1970], [2, 1, 'Mùng 2 Tết', 'Tết, day 2', 1970], [3, 1, 'Mùng 3 Tết', 'Tết, day 3', 1970], [15, 1, 'Rằm tháng Giêng', 'First full moon'],
    [10, 3, 'Giỗ Tổ Hùng Vương', 'Hùng Kings Day', 2007], [15, 4, 'Lễ Phật đản', "Buddha's Birthday"], [5, 5, 'Tết Đoan ngọ', 'Đoan Ngọ'],
    [15, 7, 'Lễ Vu lan', 'Vu Lan'], [15, 8, 'Tết Trung thu', 'Mid-Autumn Festival'], [23, 12, 'Ông Công Ông Táo', 'Kitchen Gods Day']];
// Các đợt nghỉ đã có lịch. Năm sau có lịch mới thì thêm vào đây.
const OFF = [['2027-01-01', '2027-01-03'], ['2027-02-04', '2027-02-10'], ['2027-04-16', '2027-04-18'], ['2027-04-30', '2027-05-03'], ['2027-07-27', '2027-07-27'], ['2027-09-02', '2027-09-05'], ['2027-11-24', '2027-11-24']]
    .map(r => r.map(s => parse(s)));

function feasts(n) {
    const s = Am.solar(n), l = Am.lunar(n), out = [];
    const add = r => out.push({ name: T(r[2], r[3]), off: r[4] !== undefined && s.y >= r[4] });
    for (const r of LUNAR) if (!l.leap && r[0] === l.d && r[1] === l.m) add(r);
    for (const r of SOLAR) if (r[0] === s.d && r[1] === s.m) add(r);
    if (l.m === 12 && l.d === l.len) out.push({ name: T('Giao thừa', "Lunar New Year's Eve"), off: true });
    return out;
}
const isOff = n => OFF.some(r => n >= r[0] && n <= r[1]) || feasts(n).some(f => f.off);

// ---------------------------------------------------------------- việc cần nhớ
const KEY = 'lich-nho', KINDS = ['once', 'days', 'month', 'year', 'lunar'];
let mine = [];
try {
    mine = JSON.parse(localStorage.getItem(KEY) || '[]').filter(e => e && typeof e.t === 'string' && Number.isInteger(e.d) && e.d >= Am.min && e.d <= Am.max && KINDS.includes(e.k) && (e.k !== 'days' || e.n >= 1));
} catch (e) { mine = []; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) { /* chế độ riêng tư */ } };

// Lần tới của một việc, tính từ ngày from (kể cả ngày đó); hết thì null
function nextOf(e, from) {
    const a = Math.max(from, e.d);
    if (e.k === 'once') return e.d >= from ? e.d : null;
    if (e.k === 'days') return e.d + Math.ceil((a - e.d) / e.n) * e.n;
    const b = Am.solar(e.d), s = Am.solar(a), last = (y, m) => Am.solar(Am.num(y, m + 1, 0)).d;
    if (e.k === 'month') for (let i = 0; i < 3; i++) {
        const y = s.y + Math.floor((s.m - 1 + i) / 12), m = (s.m - 1 + i) % 12 + 1, n = Am.num(y, m, Math.min(b.d, last(y, m)));
        if (n >= a) return n;
    }
    if (e.k === 'year') for (let y = s.y; y < s.y + 2; y++) { const n = Am.num(y, b.m, Math.min(b.d, last(y, b.m))); if (n >= a) return n; }
    if (e.k === 'lunar') {
        const l = Am.lunar(e.d);
        for (let y = Am.lunar(a).y; y < Am.lunar(a).y + 2 && y <= Am.LAST; y++) { const n = Am.fromLunar(Math.min(l.d, Am.monthLen(l.m, y)), l.m, y); if (n !== null && n >= a) return n; }
    }
    return null;
}
const mineOn = n => mine.filter(e => nextOf(e, n) === n);

// ---------------------------------------------------------------- chữ
const dateText = n => { const s = Am.solar(n); return T(`${weekday(s.w)}, ${s.d}/${s.m}/${s.y}`, `${weekday(s.w)}, ${s.d} ${MONTH_EN[s.m - 1]} ${s.y}`); };
const lunarText = l => T(`${l.d < 11 ? 'Mùng ' + l.d : l.d === 15 ? 'Rằm' : 'Ngày ' + l.d} tháng ${LM[l.m]}${l.leap ? ' nhuận' : ''}`, `Lunar ${l.d}/${l.m}${l.leap ? ' (leap month)' : ''}`);
const shortLunar = l => `${l.d}/${l.m}${l.leap ? T(' nhuận', ' leap') : ''}`;
const waitText = k => k === 0 ? T('Hôm nay', 'Today') : k === 1 ? T('Ngày mai', 'Tomorrow') : T(`Còn ${k} ngày`, `In ${k} days`);

// Mặt trăng của ngày âm: nửa đầu tháng sáng bên phải, nửa sau sáng bên trái
function moon(l) {
    const p = (l.d - 1) / l.len, k = Math.cos(p * 2 * Math.PI), wax = p < .5, NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'), c = document.createElementNS(NS, 'circle'), lit = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '-22 -22 44 44'); svg.setAttribute('aria-hidden', 'true');
    c.setAttribute('r', 20); c.setAttribute('fill', '#2c4a5c');
    lit.setAttribute('fill', '#ffe08a');
    lit.setAttribute('d', `M0 -20A20 20 0 0 ${wax ? 1 : 0} 0 20A${Math.abs(k * 20).toFixed(2)} 20 0 0 ${(k > 0) === wax ? 0 : 1} 0 -20`);
    svg.append(c, lit);
    return svg;
}

// ---------------------------------------------------------------- tờ lịch
let day = today(), view = null, tab = 'month', knownToday = today();

function paintPage(tear) {
    const page = $('page');
    if (tear && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.gone').forEach(x => x.remove());
        const old = page.cloneNode(true);
        old.removeAttribute('id');
        old.setAttribute('aria-hidden', 'true');
        old.classList.add('gone');
        old.onanimationend = () => old.remove();
        page.after(old);
    }
    const s = Am.solar(day), l = Am.lunar(day), t = Am.term(day), names = [...feasts(day).map(f => f.name), ...mineOn(day).map(e => e.t)];
    page.className = 'page' + (s.w === 0 || feasts(day).some(f => f.off) ? ' red' : s.w === 6 ? ' sat' : '');
    const row = el('div', 'moon'), words = el('div');
    words.append(el('b', '', lunarText(l)), el('span', '', T(`Năm ${Am.canChi.year(l.y)}`, `Year ${Am.canChi.year(l.y)}`)));
    row.append(moon(l), words);
    const more = el('div', 'more');
    more.append(el('div', '', T(`Ngày ${Am.canChi.day(day)}, tháng ${Am.canChi.month(l.m, l.y)}`, `Day ${Am.canChi.day(day)}, month ${Am.canChi.month(l.m, l.y)}`)),
        el('div', '', T('Tiết ', 'Solar term: ') + t.name + (t.first ? T(', bắt đầu hôm nay', ', starts this day') : '')),
        el('div', '', T('Giờ hoàng đạo: ', 'Auspicious hours: ') + Am.goodHours(day).map(h => `${h.chi} ${h.from}-${h.to}h`).join(', ')));
    page.replaceChildren(el('div', 'my', T(`Tháng ${s.m} năm ${s.y}`, `${MONTH_EN[s.m - 1]} ${s.y}`)), el('div', 'big', s.d), el('div', 'wd', weekday(s.w)), el('div', 'fest', names.join(' · ')), row, more);
}

function go(n, tear = true) {
    n = clamp(n);
    const moved = n !== day;
    day = n;
    const s = Am.solar(day);
    view = { y: s.y, m: s.m };
    paintPage(tear && moved);
    paintMonth();
    $('sIn').value = iso(day);
    paintSolarIn();
}

// ---------------------------------------------------------------- tháng
function paintMonth() {
    const first = Am.num(view.y, view.m, 1), lead = (Am.solar(first).w + 6) % 7, len = Am.num(view.y, view.m + 1, 1) - first, t = today();
    $('month').value = view.m;
    $('year').value = view.y;
    const a = Am.lunar(clamp(first)).y, b = Am.lunar(clamp(first + len - 1)).y;
    $('lunarYear').textContent = T('Năm ', 'Year ') + [...new Set([a, b])].map(Am.canChi.year).join(' · ');
    const cells = [];
    for (let i = 0; i < Math.ceil((lead + len) / 7) * 7; i++) {
        const n = first - lead + i;
        if (n < Am.min || n > Am.max) { cells.push(el('span')); continue; }
        const s = Am.solar(n), l = Am.lunar(n), f = feasts(n), me = mineOn(n), c = el('button', 'cell');
        c.dataset.n = n;
        c.classList.toggle('away', s.m !== view.m);
        c.classList.toggle('sat', s.w === 6);
        c.classList.toggle('sun', s.w === 0);
        c.classList.toggle('fest1', f.some(x => x.off));
        c.classList.toggle('off', isOff(n));
        c.classList.toggle('now', n === t);
        c.setAttribute('aria-pressed', n === day);
        const names = [...me.map(x => x.t), ...f.map(x => x.name)];
        c.setAttribute('aria-label', [dateText(n), lunarText(l), ...names].join(', '));
        if (names.length) c.title = names.join(', ');
        const top = el('span', 's'), lun = el('i', l.d === 1 || l.d === 15 ? 'key' : '', l.d === 1 || i === 0 ? shortLunar(l) : l.d);
        top.append(el('b', '', s.d), lun);
        c.append(top);
        if (names.length) c.append(el('span', 'n' + (me.length ? ' me' : ''), names[0]), el('span', 'dot'));
        cells.push(c);
    }
    $('grid').replaceChildren(...cells);
}
function moveMonth(k) {
    const i = Math.min(Am.LAST * 12 + 11, Math.max(Am.FIRST * 12 + 2, view.y * 12 + view.m - 1 + k));
    view = { y: Math.floor(i / 12), m: i % 12 + 1 };
    paintMonth();
}

// ---------------------------------------------------------------- sắp tới, đổi ngày, việc cần nhớ
function item(n, title, extra) {
    const li = el('li'), b = el('button', 'go'), k = n - today();
    b.append(el('b', '', title), el('small', '', `${dateText(n)} · ${T('âm lịch ', 'lunar ')}${shortLunar(Am.lunar(n))}${extra ? ' · ' + extra : ''}`));
    b.onclick = () => go(n);
    li.append(b, el('em', k <= 7 ? 'hot' : '', waitText(k)));
    return li;
}
function paintSoon() {
    const t = today(), out = [];
    for (let n = t; n <= Math.min(t + 370, Am.max); n++) {
        const l = Am.lunar(n), f = feasts(n);
        for (const e of mineOn(n)) if (n - t < 120) out.push(item(n, e.t, T('việc của bạn', 'yours')));
        for (const x of f) out.push(item(n, x.name, x.off ? T('được nghỉ', 'day off') : ''));
        if (!f.length && n - t < 60 && (l.d === 1 || l.d === 15)) out.push(item(n, l.d === 1 ? T(`Mùng 1 tháng ${LM[l.m]}`, `Lunar month ${l.m} begins`) : T(`Rằm tháng ${LM[l.m]}`, `Full moon, lunar month ${l.m}`)));
    }
    $('soon').replaceChildren(...out);
}
function answer(box, big, small) { box.replaceChildren(el('b', '', big), small || ''); }
function paintSolarIn() {
    const n = parse($('sIn').value);
    if (n === null) return answer($('sOut'), '–', T('Chọn ngày từ 1/3/1970 tới 31/12/2050.', 'Pick a date from 1 Mar 1970 to 31 Dec 2050.'));
    const l = Am.lunar(n);
    answer($('sOut'), `${shortLunar(l)}/${l.y}`, `${lunarText(l)}${T(' năm ', ', year ')}${Am.canChi.year(l.y)}, ${T('ngày ', 'day ')}${Am.canChi.day(n)}`);
}
function paintLunarIn() {
    const y = +$('lY').value, old = $('lM').value, leap = Am.leapOf(y), opts = [];
    for (let m = 1; m <= 12; m++) for (const L of m === leap ? [0, 1] : [0]) { const o = el('option', '', T('Tháng ', 'Month ') + m + (L ? T(' nhuận', ' leap') : '')); o.value = m + (L ? 'n' : ''); opts.push(o); }
    $('lM').replaceChildren(...opts);
    $('lM').value = opts.some(o => o.value === old) ? old : String(parseInt(old) || 1);
    const m = parseInt($('lM').value), L = $('lM').value.endsWith('n'), d = +$('lD').value, n = Am.fromLunar(d, m, y, L);
    if (n === null) return answer($('lOut'), '–', T('Tháng này chỉ có 29 ngày.', 'This lunar month has only 29 days.'));
    if (n > Am.max || n < Am.min) return answer($('lOut'), '–', T('Ngoài khoảng 1970 tới 2050.', 'Outside 1970 to 2050.'));
    const s = Am.solar(n);
    answer($('lOut'), `${s.d}/${s.m}/${s.y}`, `${weekday(s.w)}, ${T('ngày ', 'day ')}${Am.canChi.day(n)}`);
}
function kindText(e) {
    const s = Am.solar(e.d), l = Am.lunar(e.d);
    return { once: T('một lần', 'once'), days: T(`mỗi ${e.n} ngày`, `every ${e.n} days`), month: T(`ngày ${s.d} hằng tháng`, `day ${s.d} every month`), year: T(`${s.d}/${s.m} hằng năm`, `every year on ${s.d}/${s.m}`), lunar: T(`${l.d}/${l.m} âm hằng năm`, `every lunar ${l.d}/${l.m}`) }[e.k];
}
function paintMine() {
    const t = today(), rows = mine.map(e => ({ e, n: nextOf(e, e.k === 'days' ? Math.max(t, e.d + 1) : t) })).sort((a, b) => (a.n ?? 1e9) - (b.n ?? 1e9));
    $('mine').replaceChildren(...rows.map(({ e, n }) => {
        const li = item(n ?? e.d, e.t, kindText(e)), x = el('button', 'x', T('Xóa', 'Delete'));
        if (n === null) li.querySelector('em').textContent = T('Đã qua', 'Past');
        x.setAttribute('aria-label', T('Xóa ', 'Delete ') + e.t);
        x.onclick = () => { mine = mine.filter(o => o !== e); store(); refreshAll(); };
        li.append(x);
        return li;
    }));
    if (!rows.length) $('mine').append(el('li', 'empty', T('Chưa có việc nào. Ghi một việc ở trên, tới ngày nó hiện trên lịch.', 'Nothing yet. Add one above and it shows up on the calendar.')));
}
function show(name) {
    tab = name;
    for (const b of document.querySelectorAll('.tabs button')) {
        const on = b.id === 't-' + name;
        b.setAttribute('aria-selected', on);
        b.tabIndex = on ? 0 : -1;
        $(b.getAttribute('aria-controls')).hidden = !on;
    }
}
function refreshAll() { paintPage(); paintMonth(); paintSoon(); paintSolarIn(); paintLunarIn(); paintMine(); }
function paintFixed() {
    $('week').replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(w => el('span', '', T(w ? 'T' + (w + 1) : 'CN', WEEK_EN[w].slice(0, 3)))));
    $('month').replaceChildren(...MONTH_EN.map((m, i) => { const o = el('option', '', T('Tháng ' + (i + 1), m)); o.value = i + 1; return o; }));
}
function refreshDynamicText() { paintFixed(); refreshAll(); document.title = T('Lịch âm dương', 'Solar and lunar calendar'); }

// ---------------------------------------------------------------- nút bấm
$('lang').onclick = toggleLanguage;
$('prevDay').onclick = () => go(day - 1);
$('nextDay').onclick = () => go(day + 1);
$('today').onclick = () => go(today());
$('prevMonth').onclick = () => moveMonth(-1);
$('nextMonth').onclick = () => moveMonth(1);
$('month').onchange = $('year').onchange = () => { view = { y: +$('year').value, m: +$('month').value }; moveMonth(0); };
$('grid').onclick = e => { const c = e.target.closest('.cell'); if (c) { go(+c.dataset.n); focusDay(); } };
const focusDay = () => { const c = $('grid').querySelector('[aria-pressed=true]'); if (c) c.focus({ preventScroll: true }); };
$('grid').onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (k) { e.preventDefault(); go(+(e.target.dataset.n || day) + k); focusDay(); } };
$('sIn').onchange = paintSolarIn;
$('lD').onchange = $('lM').onchange = $('lY').onchange = paintLunarIn;
$('fK').onchange = () => { $('fNbox').hidden = $('fK').value !== 'days'; };
const TABS = ['month', 'soon', 'swap', 'mine'];
TABS.forEach((n, i) => {
    $('t-' + n).onclick = () => show(n);
    $('t-' + n).onkeydown = e => { const k = { ArrowLeft: 3, ArrowRight: 1 }[e.key]; if (k) { const to = TABS[(i + k) % 4]; show(to); $('t-' + to).focus(); } };
});
$('form').onsubmit = e => {
    e.preventDefault();
    const d = parse($('fD').value), t = $('fT').value.trim(), k = $('fK').value, n = Math.round(+$('fN').value);
    if (!t || d === null || (k === 'days' && !(n >= 1 && n <= 999))) return;
    mine.push(k === 'days' ? { t, d, k, n } : { t, d, k });
    store();
    $('fT').value = '';
    refreshAll();
};

// Link mở sẵn: /lich/#2027-02-06 mở đúng ngày, /lich/#viec=Gọi sim&tu=2027-01-01&moi=25 điền sẵn việc, người xem tự bấm Lưu
function openLink() {
    const h = location.hash.slice(1), n = parse(h);
    if (n !== null) { show('month'); return go(n, false); }
    const q = new URLSearchParams(h);
    if (!q.get('viec')) return;
    show('mine');
    $('fT').value = q.get('viec').slice(0, 80);
    $('fD').value = iso(parse(q.get('tu')) ?? today());
    const every = Math.round(+q.get('moi'));
    if (every >= 1 && every <= 999) { $('fK').value = 'days'; $('fN').value = every; }
    $('fK').onchange();
}
addEventListener('hashchange', openLink);

// Qua nửa đêm thì lật sang ngày mới, nếu đang xem đúng hôm nay
setInterval(() => { const t = today(); if (t !== knownToday) { const follow = day === knownToday; knownToday = t; if (follow) go(t); refreshAll(); } }, 20e3);

const years = id => { for (let y = Am.FIRST; y <= Am.LAST; y++) $(id).append(el('option', '', y)); };
years('year'); years('lY');
for (let d = 1; d <= 30; d++) $('lD').append(el('option', '', d));
paintFixed();
{ const l = Am.lunar(day); $('lY').value = l.y; $('lD').value = l.d; const o = el('option', '', l.m); o.value = l.m + (l.leap ? 'n' : ''); $('lM').append(o); }
$('fD').value = iso(day);
show('month');
go(day, false);
applyLanguage();
refreshDynamicText();
openLink();
