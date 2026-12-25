/* Tiếng động của các cảnh: tự tổng hợp bằng Web Audio, không dùng file âm thanh nào.
   Trình duyệt chỉ cho phát tiếng sau khi người xem bấm vào trang, nên mặc định tắt và có nút "Bật tiếng".
   Gọi Sfx.play('tên', { x, level }): x là vị trí trái/phải (-1..1), level là độ to. Thêm tiếng mới thì thêm vào SOUNDS.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Sfx = (() => {
    let ctx = null, out, echo, noise, on = false;
    const last = {};
    try { on = localStorage.getItem('sfx') === '1'; } catch (e) { /* chế độ riêng tư */ }

    function wake() {
        if (!ctx) {
            const Context = window.AudioContext || window.webkitAudioContext;
            if (!Context) { on = false; return false; }
            ctx = new Context();
            out = ctx.createGain();
            out.gain.value = 0.7;
            out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
            const rate = ctx.sampleRate, room = ctx.createBuffer(2, rate * 2.4, rate);
            for (let ch = 0; ch < 2; ch++) {
                const d = room.getChannelData(ch);
                for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
            }
            echo = ctx.createConvolver();
            echo.buffer = room;
            const wet = ctx.createGain();
            wet.gain.value = 0.35;
            echo.connect(wet).connect(out);
            noise = ctx.createBuffer(1, rate * 3, rate);
            const n = noise.getChannelData(0);
            for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
        }
        if (ctx.state !== 'running') ctx.resume();
        return true;
    }

    // Đường tiếng: to lên trong attack giây rồi nhỏ dần, lệch trái phải theo x
    function lane(at, dur, peak, attack, x) {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(peak, at + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        let end = g;
        if (ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = Math.max(-0.8, Math.min(0.8, x)); g.connect(end); }
        end.connect(out);
        end.connect(echo);
        return g;
    }

    // Tiếng gió, tiếng nổ: nhiễu trắng qua bộ lọc trượt từ tần số f0 tới f1
    function hiss(at, dur, peak, f0, f1, { type = 'bandpass', q = 1, attack = 0.01, x = 0 } = {}) {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        s.buffer = noise;
        s.loop = true;
        f.type = type;
        f.Q.value = q;
        f.frequency.setValueAtTime(f0, at);
        f.frequency.exponentialRampToValueAtTime(f1, at + dur);
        s.connect(f).connect(lane(at, dur, peak, attack, x));
        s.start(at, Math.random() * 2);
        s.stop(at + dur + 0.05);
    }

    // Một nốt trượt từ f0 tới f1
    function tone(at, dur, peak, f0, f1, { wave = 'sine', attack = 0.005, x = 0 } = {}) {
        const o = ctx.createOscillator();
        o.type = wave;
        o.frequency.setValueAtTime(f0, at);
        o.frequency.exponentialRampToValueAtTime(f1, at + dur);
        o.connect(lane(at, dur, peak, attack, x));
        o.start(at);
        o.stop(at + dur + 0.05);
    }

    const SOUNDS = {
        boom(t, x, v) {
            hiss(t, 2.4, 0.9 * v, 1500, 55, { type: 'lowpass', x });
            tone(t, 1.8, 1.0 * v, 120, 24, { x });
        },
        crack(t, x, v) {        // không gian nứt: tiếng răng rắc như kính rồi ù trầm
            for (let i = 0; i < 9; i++) hiss(t + Math.pow(i / 9, 1.6) * 0.8, 0.05 + Math.random() * 0.06, (0.7 - i * 0.05) * v, 5200 - i * 260, 1800, { q: 3, x: x + (Math.random() - 0.5) });
            tone(t, 1.6, 0.6 * v, 70, 28, { x });
        },
        charge(t, x, v) {       // súng nạp năng lượng
            tone(t, 1.7, 0.42 * v, 70, 760, { wave: 'sawtooth', attack: 1.4, x });
            hiss(t, 1.7, 0.6 * v, 300, 4200, { q: 4, attack: 1.4, x });
        },
        cannon(t, x, v) {
            tone(t, 0.9, 0.5 * v, 900, 50, { wave: 'square', x });
            hiss(t, 1.5, 0.8 * v, 3200, 90, { type: 'lowpass', x });
        },
        thrust(t, x, v) { hiss(t, 2.6, 0.35 * v, 180, 520, { type: 'lowpass', attack: 0.6, x }); },
        alarm(t, x, v) { for (let i = 0; i < 3; i++) tone(t + i * 0.34, 0.28, 0.36 * v, 430, 300, { wave: 'sawtooth', attack: 0.03, x }); },
        strain(t, x, v) {       // hai thế giới bị giữ lại, nghiến vào nhau
            for (const f of [41, 43.5, 62]) tone(t, 4.4, 0.5 * v, f, f * 1.45, { wave: 'sawtooth', attack: 2.6, x });
            hiss(t, 4.4, 0.4 * v, 90, 420, { type: 'lowpass', attack: 3, x });
        },
        swing(t, x, v) { hiss(t, 0.28, 0.35 * v, 700, 3000, { q: 1.6, attack: 0.09, x }); },
        hit(t, x, v) {
            hiss(t, 0.22, 0.8 * v, 2600, 260, { type: 'lowpass', x });
            tone(t, 0.26, 0.8 * v, 190, 46, { x });
        },
        guard(t, x, v) { for (const f of [620, 933, 1490]) tone(t, 0.55, 0.13 * v, f, f * 0.985, { wave: 'triangle', x }); },
        ready(t, x, v) { [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.07, 0.6, 0.15 * v, f, f, { wave: 'triangle', x })); },
        gather(t, x, v) {       // gồng tuyệt chiêu
            tone(t, 1.0, 0.3 * v, 55, 420, { wave: 'sawtooth', attack: 0.8, x });
            hiss(t, 1.0, 0.5 * v, 200, 6000, { q: 2, attack: 0.9, x });
        },
        blast(t, x, v) {
            SOUNDS.boom(t, x, v);
            hiss(t, 0.5, 0.7 * v, 7000, 700, { x });
            tone(t + 0.05, 1.4, 0.25 * v, 420, 60, { wave: 'square', x });
        },
        whoosh(t, x, v) { hiss(t, 1.9, 0.95 * v, 240, 1500, { q: 0.8, attack: 0.9, x }); },
        beacon(t, x, v) { for (const d of [0, 0.16]) tone(t + d, 0.13, 0.13 * v, 1320, 1320, { attack: 0.01, x }); },
        bloom(t, x, v) { [392, 494, 587, 784, 988].forEach((f, i) => tone(t + i * 0.13, 2.2, 0.12 * v, f, f, { attack: 0.05, x })); },
        bird(t, x, v) { for (let i = 0; i < 3; i++) tone(t + i * 0.13, 0.12, 0.12 * v, 1500 + i * 260, 2500 + i * 200, { attack: 0.02, x }); },
        feather(t, x, v) { tone(t, 0.1, 0.11 * v, 1900, 900, { wave: 'triangle', x }); },
        roar(t, x, v) {         // trùm gầm
            for (const f of [52, 55, 79]) tone(t, 2.6, 0.3 * v, f * 1.6, f * 0.7, { wave: 'sawtooth', attack: 0.35, x });
            hiss(t, 2.4, 0.5 * v, 700, 120, { q: 1.5, attack: 0.3, x });
        },
        ray(t, x, v) {
            tone(t, 0.9, 0.28 * v, 1300, 180, { wave: 'sawtooth', x });
            hiss(t, 0.9, 0.5 * v, 4000, 600, { q: 1, x });
        }
    };

    // Trả về true khi có phát tiếng
    function play(name, { x = 0, level = 1 } = {}) {
        if (!on || document.hidden || !wake()) return false;
        const t = ctx.currentTime;
        if (ctx.state !== 'running' && t === 0 && !navigator.userActivation?.hasBeenActive) return false;   // chưa được phép phát
        if (t - (last[name] ?? -1) < 0.045) return true;
        last[name] = t;
        SOUNDS[name](t + 0.005, x, level);
        return true;
    }

    function toggle(force) {
        on = typeof force === 'boolean' ? force : !on;
        try { localStorage.setItem('sfx', on ? '1' : '0'); } catch (e) { /* chế độ riêng tư */ }
        if (on) { if (wake()) play('ready', { level: 0.7 }); } else if (ctx) ctx.suspend();
        paint();
    }

    function paint() {
        const b = document.getElementById('sfx-btn');
        if (!b) return;
        b.textContent = on ? T('Tắt tiếng', 'Sound off') : T('Bật tiếng', 'Sound on');
        b.setAttribute('aria-pressed', on);
    }

    // Lần trước đã bật thì cú bấm đầu tiên vào trang là có tiếng lại
    window.addEventListener('pointerdown', () => { if (on) wake(); }, { capture: true });
    window.addEventListener('keydown', () => { if (on) wake(); }, { capture: true });
    document.addEventListener('visibilitychange', () => { if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume(); });

    return { play, toggle, paint, names: Object.keys(SOUNDS), get on() { return on; }, get context() { return ctx; }, get output() { return out; } };
})();
