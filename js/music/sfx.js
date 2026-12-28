/* Tiếng động của các cảnh: tự tổng hợp bằng Web Audio, không dùng file âm thanh nào.
   Trình duyệt chỉ cho phát tiếng sau khi người xem bấm vào trang, nên mặc định tắt và có nút "Bật tiếng".
   Gọi Sfx.play('tên', { x, level }): x là vị trí trái/phải (-1..1), level là độ to. Thêm tiếng mới thì thêm vào SOUNDS.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Sfx = (() => {
    let ctx = null, out, echo, noise, blast, on = false;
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
            blast = blastBus();
            noise = ctx.createBuffer(1, rate * 3, rate);
            const n = noise.getChannelData(0);
            for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
        }
        if (ctx.state !== 'running') ctx.resume();
        return true;
    }

    // Đường riêng cho vụ nổ: bóp méo nhẹ để tiếng trầm vẫn nghe được trên loa điện thoại, dội vào một không gian rất rộng,
    // không đi qua bộ nén chung vì bộ nén làm cú đập đầu bị xẹp
    function blastBus() {
        const rate = ctx.sampleRate, input = ctx.createGain(), shape = ctx.createWaveShaper(), hall = ctx.createConvolver(), wet = ctx.createGain(), limit = ctx.createDynamicsCompressor();
        shape.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * 3.2));
        shape.oversample = '2x';
        const room = ctx.createBuffer(2, rate * 5, rate);
        for (let ch = 0; ch < 2; ch++) {
            const d = room.getChannelData(ch);
            for (let i = 0, low = 0; i < d.length; i++) {
                const k = i / d.length;
                low += (Math.random() * 2 - 1 - low) * (0.5 * Math.pow(1 - k, 2) + 0.02);      // càng về sau càng đục
                d[i] = low * Math.pow(1 - k, 2.6);
            }
        }
        hall.buffer = room;
        wet.gain.value = 0.7;
        Object.entries({ threshold: -4, knee: 3, ratio: 14, attack: 0.002, release: 0.16 }).forEach(([k, v]) => { limit[k].value = v; });
        input.gain.value = 0.5;
        input.connect(shape).connect(limit).connect(ctx.destination);
        shape.connect(hall).connect(wet).connect(limit);
        return input;
    }

    // Đường tiếng: to lên trong attack giây rồi nhỏ dần, lệch trái phải theo x
    function lane(at, dur, peak, attack, x, bus) {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(peak, at + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        let end = g;
        if (ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = Math.max(-0.8, Math.min(0.8, x)); g.connect(end); }
        if (bus) { end.connect(bus); return g; }
        end.connect(out);
        end.connect(echo);
        return g;
    }

    // Tiếng gió, tiếng nổ: nhiễu trắng qua bộ lọc trượt từ tần số f0 tới f1
    function hiss(at, dur, peak, f0, f1, { type = 'bandpass', q = 1, attack = 0.01, x = 0, bus } = {}) {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        s.buffer = noise;
        s.loop = true;
        f.type = type;
        f.Q.value = q;
        f.frequency.setValueAtTime(f0, at);
        f.frequency.exponentialRampToValueAtTime(f1, at + dur);
        s.connect(f).connect(lane(at, dur, peak, attack, x, bus));
        s.start(at, Math.random() * 2);
        s.stop(at + dur + 0.05);
    }

    // Một nốt trượt từ f0 tới f1
    function tone(at, dur, peak, f0, f1, { wave = 'sine', attack = 0.005, x = 0, bus } = {}) {
        const o = ctx.createOscillator();
        o.type = wave;
        o.frequency.setValueAtTime(f0, at);
        o.frequency.exponentialRampToValueAtTime(f1, at + dur);
        o.connect(lane(at, dur, peak, attack, x, bus));
        o.start(at);
        o.stop(at + dur + 0.05);
    }

    const SOUNDS = {
        boom(t, x, v) {
            const bus = blast;
            hiss(t, 0.12, 1.6 * v, 5200, 1500, { type: 'highpass', attack: 0.001, x, bus });       // tiếng "rắc" xé tai lúc đầu
            tone(t, 0.32, 2.0 * v, 230, 42, { attack: 0.002, x, bus });                            // cú đập
            tone(t + 0.02, 2.6, 1.3 * v, 64, 27, { attack: 0.02, x, bus });                        // trầm kéo dài
            tone(t, 0.9, 0.5 * v, 120, 48, { wave: 'triangle', attack: 0.004, x, bus });           // để loa nhỏ cũng nghe ra trầm
            hiss(t, 1.3, 2.0 * v, 3800, 90, { type: 'lowpass', attack: 0.003, x, bus });           // khối lửa bung ra
            tone(t + 0.15, 0.5, 1.2 * v, 120, 34, { attack: 0.004, x, bus });                      // cú đập thứ hai, cho vụ nổ to ra
            hiss(t + 0.15, 1.8, 1.0 * v, 1500, 70, { type: 'lowpass', attack: 0.01, x, bus });
            hiss(t + 0.2, 5, 1.1 * v, 170, 45, { type: 'lowpass', q: 2, attack: 0.5, x, bus });    // đất đá rền lâu dần
            for (let i = 0; i < 26; i++) {                                                         // mảnh vụn lách tách bay ra hai bên
                const at = t + 0.25 + Math.pow(Math.random(), 1.6) * 2.6;
                hiss(at, 0.04 + Math.random() * 0.1, (0.1 + Math.random() * 0.28) * v, 900 + Math.random() * 3200, 500, { q: 2, attack: 0.002, x: Math.random() * 1.6 - 0.8, bus });
            }
        },
        ready(t, x, v) { [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.07, 0.6, 0.15 * v, f, f, { wave: 'triangle', x })); },
        implode(t, x, v) {      // hút ngược: tiếng dâng dần rồi tắt phụt, im hẳn một nhịp để cú nổ nghe to hơn
            out.gain.setValueAtTime(0.7, t + 2.6);
            out.gain.linearRampToValueAtTime(0.0001, t + 2.68);
            out.gain.setValueAtTime(0.0001, t + 3.0);
            out.gain.linearRampToValueAtTime(0.7, t + 3.2);
            hiss(t, 2.6, 0.8 * v, 140, 5200, { q: 0.9, attack: 2.45, x });
            tone(t, 2.6, 0.55 * v, 240, 30, { wave: 'sawtooth', attack: 2.3, x });
        },
        crash(t, x, v) {        // hai mảnh đá va nhau
            hiss(t, 0.16, 0.8 * v, 2400, 320, { x });
            tone(t, 0.2, 0.7 * v, 170, 55, { wave: 'triangle', x });
        },
        form(t, x, v) {         // một hành tinh vừa thành
            tone(t, 1.3, 0.75 * v, 130, 42, { x });
            tone(t, 1.6, 0.13, 330 / v, 330 / v, { wave: 'triangle', attack: 0.02, x });
            hiss(t, 0.9, 0.5 * v, 900, 110, { type: 'lowpass', x });
        },
        pull(t, x, v) {         // nhấn giữ: tiếng hút trầm, phát nối tiếp nhau
            hiss(t, 1.7, 0.4 * v, 620, 150, { q: 1.4, attack: 0.6, x });
            tone(t, 1.7, 0.4 * v, 62, 44, { attack: 0.6, x });
        },
        dive(t, x, v) {         // rơi vào hố đen: tiếng trầm dâng lên, lặng đi ở chân trời, gió rít trong lỗ sâu, rồi sáng bừng
            hiss(t, 7.6, 0.75 * v, 90, 1500, { q: 0.8, attack: 6.4, x });
            tone(t, 7.6, 0.5 * v, 40, 88, { wave: 'sawtooth', attack: 6, x });
            tone(t, 7.8, 0.45 * v, 58, 29, { attack: 4.5, x });
            tone(t + 7.1, 1.6, 1.1 * v, 92, 24, { attack: 0.05, x });
            hiss(t + 7.6, 4.9, 0.7 * v, 320, 3600, { q: 1.1, attack: 3.6, x });
            for (let i = 0; i < 9; i++) hiss(t + 8.3 + i * 0.44 - i * i * 0.008, 0.55, 0.32 * v, 500 + i * 160, 2600, { q: 1.6, attack: 0.2, x: i % 2 ? 0.7 : -0.7 });
            [262, 392, 523, 784].forEach((f, i) => tone(t + 10.4 + i * 0.12, 3.2, 0.12 * v, f, f, { attack: 1.7, x }));
        },
        drone(t, x, v) {        // hai hố đen lượn vào nhau: nền trầm dâng dần
            tone(t, 11.2, 0.5 * v, 31, 62, { attack: 9.5, x });
            tone(t, 11.2, 0.28 * v, 47, 124, { wave: 'triangle', attack: 10, x });
            hiss(t, 11.2, 0.4 * v, 70, 420, { q: 1.5, attack: 9.8, x });
        },
        swing(t, x, v) { tone(t, 0.55, 0.5 * v, 74, 46, { attack: 0.12, x }); hiss(t, 0.6, 0.35 * v, 240, 620, { q: 1.4, attack: 0.22, x }); },       // hố đen nhỏ lướt qua một bên
        merge(t, x, v) {        // nhập làm một: cú đập trầm rồi ngân như chuông lớn
            tone(t, 1.8, 1.5 * v, 150, 24, { attack: 0.004, x, bus: blast });
            hiss(t, 1.6, 0.9 * v, 1400, 60, { type: 'lowpass', attack: 0.01, x, bus: blast });
            [98, 147, 233].forEach((f, i) => tone(t + 0.04, 4.2 - i * 0.8, 0.2 * v, f, f * 0.985, { attack: 0.02, x }));
        },
        tick(t, x, v) { tone(t, 0.09, 0.35 * v, 880, 860, { x }); },          // đếm ngược
        liftoff(t, x, v) {      // tên lửa thật: động cơ gầm rồi xa dần
            hiss(t, 13, 1.5 * v, 420, 70, { type: 'lowpass', attack: 1.1, x, bus: blast });
            hiss(t + 0.1, 8, 0.7 * v, 1500, 240, { q: 0.7, attack: 0.7, x });
            tone(t, 10, 0.8 * v, 52, 30, { wave: 'sawtooth', attack: 0.9, x, bus: blast });
        },
        launch(t, x, v) {       // nổ máy tàu
            hiss(t, 1.1, 0.5 * v, 260, 2600, { q: 0.8, attack: 0.25, x });
            tone(t, 0.9, 0.35 * v, 70, 190, { wave: 'sawtooth', attack: 0.2, x });
        },
        whoosh(t, x, v) { hiss(t, 0.4, 0.45 * v, 700, 2400, { q: 1.2, attack: 0.14, x }); },
        orb(t, x, v) { tone(t, 0.3, 0.2, 880 * v, 880 * v, { wave: 'triangle', x }); tone(t + 0.05, 0.35, 0.14, 1318 * v, 1318 * v, { x }); },
        hit(t, x, v) {          // tàu bị va
            hiss(t, 0.5, 1.1 * v, 2600, 120, { type: 'lowpass', attack: 0.002, x });
            tone(t, 0.45, 0.9 * v, 190, 40, { attack: 0.002, x });
            tone(t + 0.05, 0.5, 0.12 * v, 740, 370, { wave: 'square', x });
        },
        comet(t, x, v) {        // sao chổi bay tới: tiếng gió lấp lánh
            hiss(t, 3.2, 0.3 * v, 5200, 1300, { q: 3, attack: 1, x });
            [1568, 1976, 2349].forEach((f, i) => tone(t + 0.15 + i * 0.16, 1.3, 0.05 * v, f, f, { x }));
        },
        catch(t, x, v) { tone(t, 0.35, 0.3 * v, 520, 1040, { wave: 'triangle', x }); hiss(t, 0.25, 0.25 * v, 3000, 6000, { x }); },
        rare(t, x, v) { [659, 831, 988, 1319, 1661].forEach((f, i) => tone(t + 0.25 + i * 0.1, 2, 0.11 * v, f, f, { wave: 'triangle', attack: 0.02, x })); },
        bloom(t, x, v) { [392, 494, 587, 784, 988].forEach((f, i) => tone(t + i * 0.13, 2.2, 0.12 * v, f, f, { attack: 0.05, x })); },
        swallow(t, x, v) {      // hành tinh rơi vào hố đen
            tone(t, 0.9, 0.7 * v, 260, 28, { x });
            hiss(t, 0.7, 0.5 * v, 1800, 90, { type: 'lowpass', x });
        }
    };

    // Trả về true khi có phát tiếng. force: phát cả khi nút tiếng đang tắt (vụ nổ khi đang nghe nhạc)
    function play(name, { x = 0, level = 1, force = false } = {}) {
        if ((!on && !force) || document.hidden || !wake()) return false;
        const t = ctx.currentTime;
        if (ctx.state !== 'running' && t === 0 && !navigator.userActivation?.hasBeenActive) return false;   // chưa được phép phát
        if (t - (last[name] ?? -1) < 0.045) return true;
        last[name] = t;
        SOUNDS[name](t + 0.005, x, level);
        return true;
    }

    // Đoạn ghi âm thật: tải trước bằng load, tới lúc thì clip. rate 2 là tua nhanh gấp đôi. Trả về true khi có phát tiếng.
    const clips = {};
    function load(url) {
        if (!on || clips[url] || !wake()) return;
        clips[url] = { buffer: null };
        fetch(url).then(r => r.arrayBuffer()).then(data => new Promise((yes, no) => ctx.decodeAudioData(data, yes, no))).then(buffer => { clips[url].buffer = buffer; }).catch(() => { delete clips[url]; });
    }
    function clip(url, { rate = 1, level = 1 } = {}) {
        if (!on || document.hidden || !clips[url]?.buffer || ctx.state !== 'running') return false;
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = clips[url].buffer;
        s.playbackRate.value = rate;
        g.gain.value = level;
        s.connect(g).connect(out);
        s.start();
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
        b.setAttribute('aria-checked', on);
    }

    // Lần trước đã bật thì cú bấm đầu tiên vào trang là có tiếng lại
    window.addEventListener('pointerdown', () => { if (on) wake(); }, { capture: true });
    window.addEventListener('keydown', () => { if (on) wake(); }, { capture: true });
    document.addEventListener('visibilitychange', () => { if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume(); });

    return { play, load, clip, toggle, paint, names: Object.keys(SOUNDS), get on() { return on; }, get context() { return ctx; }, get output() { return out; } };
})();
