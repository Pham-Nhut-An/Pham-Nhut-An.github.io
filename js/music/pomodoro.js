/* Pomodoro: học một phiên, nghỉ một chút, sau 4 phiên thì nghỉ dài gấp ba.
   Giờ tính theo mốc kết thúc nên tab chạy nền hay tải lại trang vẫn đúng.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Pomodoro = (() => {
    const ROUNDS = 4, LATE = 90e3;      // trễ quá mức này là máy đã ngủ, không tự chạy tiếp
    const $ = id => document.getElementById(id);
    const today = () => new Date().toLocaleDateString('en-CA');
    let s = { focus: 25, rest: 5, phase: 'focus', done: 0, end: 0, left: 25 * 60e3, day: today(), count: 0 };
    let ctx = null, chime = [], lock = null, pageTitle = '';
    try {
        const old = JSON.parse(localStorage.getItem('pomodoro') || 'null');
        if (old && Object.keys(s).every(k => typeof old[k] === typeof s[k])) s = old;
    } catch (e) { /* chế độ riêng tư */ }

    const save = () => { try { localStorage.setItem('pomodoro', JSON.stringify(s)); } catch (e) { /* chế độ riêng tư */ } };
    const length = () => (s.phase === 'focus' ? s.focus : s.phase === 'long' ? s.rest * 3 : s.rest) * 60e3;
    const remaining = () => (s.end ? Math.max(0, s.end - Date.now()) : s.left);

    // Hẹn chuông trước bằng Web Audio, vì trình duyệt làm chậm bộ đếm của tab chạy nền
    function dropChime() { chime.forEach(o => { try { o.stop(); } catch (e) { /* đã dừng */ } }); chime = []; }
    async function setChime() {
        dropChime();
        if (!ctx || !s.end) return;
        const end = s.end;
        await ctx.resume();
        if (end !== s.end) return;
        const at = ctx.currentTime + Math.max(0, end - Date.now()) / 1000;
        (s.phase === 'focus' ? [523, 659, 784] : [784, 587]).forEach((hz, i) => {
            const o = ctx.createOscillator(), g = ctx.createGain(), t = at + i * 0.28;
            o.frequency.value = hz;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
            o.connect(g).connect(ctx.destination);
            o.start(t);
            o.stop(t + 1.5);
            chime.push(o);
        });
    }

    async function keepAwake() {
        try {
            if (s.end && !lock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
            if (!s.end && lock) await lock.release();
        } catch (e) { /* máy không hỗ trợ */ }
    }

    function advance(finished) {
        if (s.phase === 'focus') {
            if (finished) {
                if (s.day !== today()) { s.day = today(); s.count = 0; }
                s.count++;
                s.done++;
            }
            s.phase = finished && s.done >= ROUNDS ? 'long' : 'rest';
        } else {
            if (s.phase === 'long') s.done = 0;
            s.phase = 'focus';
        }
        s.left = length();
    }

    function tick() {
        if (s.end && Date.now() >= s.end) {
            const end = s.end, late = Date.now() - end > LATE;
            advance(true);
            s.end = late ? 0 : end + s.left;
            chime = [];             // chuông vừa kêu, để nó ngân hết
            if (!late) setChime();
            save();
            keepAwake();
        }
        paint();
    }

    function toggle() {
        if (s.end) {
            s.left = remaining();
            s.end = 0;
            dropChime();
        } else {
            ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
            s.end = Date.now() + s.left;
            setChime();
        }
        save(); keepAwake(); paint();
    }
    function skip() {
        advance(false);
        if (s.end) s.end = Date.now() + s.left;
        setChime();
        save(); paint();
    }
    function reset() {
        dropChime();
        Object.assign(s, { phase: 'focus', done: 0, end: 0 });
        s.left = length();
        save(); keepAwake(); paint();
    }
    // Đổi số phút: phiên chưa bắt đầu thì đổi ngay, phiên đang chạy thì giữ, áp dụng cho phiên sau
    function setLength(key, input) {
        const fresh = !s.end && s.left === length();
        const v = Math.round(+input.value);
        if (v >= 1) s[key] = Math.min(v, +input.max);
        input.value = s[key];
        if (fresh) s.left = length();
        save(); paint();
    }

    function paint() {
        const sec = Math.ceil(remaining() / 1000), time = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
        const name = { focus: T('Tập trung', 'Focus'), rest: T('Nghỉ ngắn', 'Short break'), long: T('Nghỉ dài', 'Long break') }[s.phase];
        const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
        set('pomo-phase', name);
        set('pomo-time', time);
        set('pomo-mini', s.end ? time : '');
        $('pomo-pill').classList.toggle('is-playing', !!s.end);
        set('pomo-go', s.end ? T('Tạm dừng', 'Pause') : s.left < length() ? T('Tiếp tục', 'Resume') : T('Bắt đầu', 'Start'));
        set('pomo-today', T(`Hôm nay: ${s.day === today() ? s.count : 0}`, `Today: ${s.day === today() ? s.count : 0}`));
        [...$('pomo-dots').children].forEach((d, i) => d.classList.toggle('on', i < s.done));
        document.title = s.end ? `${time} · ${name}` : pageTitle;
    }

    window.addEventListener('DOMContentLoaded', () => {
        pageTitle = document.title;
        for (const [id, key] of [['pomo-focus', 'focus'], ['pomo-break', 'rest']]) {
            $(id).value = s[key];
            $(id).addEventListener('change', e => setLength(key, e.target));
        }
        // Tải lại trang giữa phiên: trình duyệt chỉ cho mở tiếng sau lần bấm đầu tiên
        window.addEventListener('pointerdown', () => { if (s.end && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); setChime(); } });
        document.addEventListener('visibilitychange', () => { tick(); keepAwake(); });
        tick();
        setInterval(tick, 250);
    });
    return { toggle, skip, reset, paint };
})();
