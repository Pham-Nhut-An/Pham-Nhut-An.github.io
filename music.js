/* Trình phát nhạc. Hai bài có sẵn do trình duyệt tự tổng hợp (Web Audio), không dùng file nhạc của ai.
   Muốn thêm nhạc của bạn: bỏ file vào thư mục music/ rồi thêm một dòng vào MY_TRACKS.
   Chỉ đăng nhạc bạn có quyền chia sẻ, vì ai vào web cũng tải được file.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const MY_TRACKS = [
    // { title: 'Tên bài', src: 'music/ten-file.mp3' },
];

const Music = (() => {
    // Hợp âm ghi bằng số nốt MIDI
    const SYNTH = [
        {
            title: 'Event Horizon', bar: 6.4, gain: 2,
            chords: [[45, 57, 60, 64, 71], [41, 57, 60, 65, 67], [48, 55, 62, 64, 67], [43, 55, 59, 62, 69]],
            arp: [0, 2, 3, 4, 3, 2, 3, 1], wave: 'triangle', cutoff: 1100, drum: false
        },
        {
            title: 'Patchwork World', bar: 5.0, gain: 4.5,
            chords: [[38, 50, 57, 62, 65], [34, 50, 58, 62, 65], [43, 50, 55, 58, 62], [45, 52, 57, 61, 64]],
            arp: [0, 1, 2, 1, 3, 1, 2, 4], wave: 'sawtooth', cutoff: 620, drum: true
        }
    ];

    const list = [...SYNTH.map(s => ({ title: s.title, synth: s })), ...MY_TRACKS];
    let ctx = null, master, reverb, bus = null, timer = 0;
    let index = 0, playing = false, nextBar = 0, bar = 0;
    let volume = 0.6;
    try { volume = Math.min(1, Math.max(0, parseFloat(localStorage.getItem('volume') ?? '0.6'))) || 0; } catch (e) { /* chế độ riêng tư */ }
    const audio = new Audio();
    audio.addEventListener('ended', () => next());
    audio.addEventListener('error', () => { if (playing && !list[index].synth) { playing = false; paint(); } });

    const hz = m => 440 * Math.pow(2, (m - 69) / 12);

    function ensureContext() {
        if (ctx) return;
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = volume;
        const limiter = ctx.createDynamicsCompressor();
        master.connect(limiter).connect(ctx.destination);
        const len = ctx.sampleRate * 3.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const d = ir.getChannelData(ch);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        }
        reverb = ctx.createConvolver();
        reverb.buffer = ir;
        reverb.connect(master);
    }

    function voice(freq, at, dur, peak, attack, wave, cutoff, detune) {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = wave;
        o.frequency.value = freq;
        o.detune.value = detune;
        f.type = 'lowpass';
        f.frequency.value = cutoff;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(peak, at + attack);
        g.gain.setTargetAtTime(0.0001, at + Math.max(attack, dur * 0.6), dur * 0.22);
        o.connect(f).connect(g).connect(bus);
        o.start(at);
        o.stop(at + dur * 1.8);
    }

    function thump(at, peak, from, to, dur, out) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(from, at);
        o.frequency.exponentialRampToValueAtTime(to, at + dur * 0.5);
        g.gain.setValueAtTime(peak, at);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g).connect(out);
        o.start(at);
        o.stop(at + dur);
    }

    function schedule() {
        const s = list[index].synth;
        while (nextBar < ctx.currentTime + 2.5) {
            const ch = s.chords[bar % s.chords.length], at = Math.max(nextBar, ctx.currentTime + 0.05);
            ch.forEach((m, i) => [-6, 6].forEach(d => voice(hz(m), at, s.bar, i ? 0.035 : 0.075, s.bar * 0.3, s.wave, s.cutoff, d)));
            const stepLen = s.bar / 8;
            if (bar % 8 > 1) s.arp.forEach((n, i) => voice(hz(ch[n] + 12), at + i * stepLen, 1.3, 0.045, 0.02, 'sine', 4000, 0));
            if (s.drum) [0, 0.375, 0.5].forEach((b, i) => thump(at + b * s.bar, i ? 0.16 : 0.28, 92, 38, 0.6, bus));
            nextBar = at + s.bar;
            bar++;
        }
    }

    function halt() {
        clearInterval(timer);
        audio.pause();
        if (bus) {
            const old = bus;
            old.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
            setTimeout(() => old.disconnect(), 1800);
            bus = null;
        }
    }

    function play() {
        Links.close();   // chỉ phát một nguồn một lúc
        halt();
        playing = true;
        const track = list[index];
        if (track.synth) {
            ensureContext();
            ctx.resume();
            bus = ctx.createGain();
            bus.gain.setValueAtTime(0, ctx.currentTime);
            bus.gain.linearRampToValueAtTime(track.synth.gain, ctx.currentTime + 1);
            bus.connect(master);
            bus.connect(reverb);
            bar = 0;
            nextBar = ctx.currentTime + 0.1;
            schedule();
            timer = setInterval(schedule, 400);
        } else {
            if (audio.dataset.src !== track.src) { audio.src = track.src; audio.dataset.src = track.src; }
            audio.volume = volume;
            audio.play().catch(() => { playing = false; paint(); });
        }
        paint();
    }

    function pause() { playing = false; halt(); paint(); }
    function stop() { if (playing) pause(); }
    function toggle() { playing ? pause() : play(); }
    function next(step = 1) { index = (index + step + list.length) % list.length; play(); }

    function setVolume(v) {
        volume = v;
        audio.volume = v;
        if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
        try { localStorage.setItem('volume', v); } catch (e) { /* chế độ riêng tư */ }
    }

    // Phát file từ máy người xem, không tải lên đâu cả
    function openFiles(files) {
        const first = list.length;
        for (const f of files) list.push({ title: f.name.replace(/\.[^.]+$/, ''), src: URL.createObjectURL(f) });
        if (list.length > first) { index = first; play(); }
    }

    // Tiếng nổ, khi đang bật nhạc hoặc bật tiếng
    function boom(level = 1) {
        if (Sfx.play('boom', { level })) return;    // đã bật tiếng thì sfx.js lo
        if (!playing || !volume) return;
        ensureContext();
        ctx.resume();
        const at = ctx.currentTime, len = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        n.buffer = buf;
        f.type = 'lowpass';
        f.frequency.setValueAtTime(1400, at);
        f.frequency.exponentialRampToValueAtTime(60, at + 2.6);
        g.gain.value = 0.55 * level;
        n.connect(f).connect(g).connect(master);
        n.start(at);
        thump(at, 0.8 * level, 110, 24, 2.4, master);
    }

    function paint() {
        const $ = id => document.getElementById(id);
        $('music-title').textContent = list[index].title;
        $('music-count').textContent = `${index + 1}/${list.length}`;
        $('music-play-icon').classList.toggle('hidden', playing);
        $('music-pause-icon').classList.toggle('hidden', !playing);
        $('music-toggle').setAttribute('aria-label', playing ? T('Tạm dừng', 'Pause') : T('Phát nhạc', 'Play'));
        $('music-pill').classList.toggle('is-playing', playing || Links.active);
    }

    function togglePanel(show) {
        const panel = document.getElementById('music-panel');
        const open = show ?? panel.classList.contains('hidden');
        panel.classList.toggle('hidden', !open);
        document.getElementById('music-pill').setAttribute('aria-expanded', open);
    }

    window.addEventListener('DOMContentLoaded', () => {
        const slider = document.getElementById('music-volume'), files = document.querySelector('#music-panel input[type=file]');
        slider.value = volume;
        slider.addEventListener('input', () => setVolume(+slider.value));
        files.addEventListener('change', () => { openFiles(files.files); files.value = ''; });
        paint();
    });

    return { toggle, stop, next, setVolume, openFiles, boom, togglePanel, paint };
})();
window.Music = Music;
