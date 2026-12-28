/* Tên lửa phóng thật trên Trái Đất (globe.js gọi, chỉ tải khi mở Trái Đất).
   - Lần phóng sắp tới, bãi phóng và giờ là lịch thật của The Space Devs (thespacedevs.com). GitHub Actions lấy mỗi ngày vào phong.json
     ở nhánh so-lieu (tools/phong.py). Tới đúng giờ mà đang mở Trái Đất thì tên lửa tự bay lên từ bãi đó.
   - Hình dáng tên lửa và đường bay là minh hoạ, phóng to nhiều lần. Thêm kiểu tên lửa ở LOOK.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Rocket = (() => {
    const RAD = Math.PI / 180, TAU = Math.PI * 2, FLY = 17, CUT = 8.2;      // giây: cả chuyến bay, và lúc tách tầng một
    const clamp01 = v => Math.max(0, Math.min(1, v)), smooth = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit = v => { const l = Math.hypot(...v) || 1; return v.map(n => n / l); }, add = (a, b, k = 1) => a.map((n, i) => n + b[i] * k);

    let list = [], at = 0, t = null, live = false, watch = false, show = 0, pad = null, puffs = [], done = '';
    fetch('https://raw.githubusercontent.com/Pham-Nhut-An/Pham-Nhut-An.github.io/so-lieu/phong.json').then(r => (r.ok ? r.json() : null)).then(data => {
        if (!Array.isArray(data?.list) || Date.now() - data.at > 4 * 86400000) return;      // lịch cũ quá thì thôi, giờ phóng hay dời
        list = data.list;
        at = data.at;
        Globe.refresh();
    }).catch(() => { /* không có mạng thì không hiện tên lửa */ });

    // Lần phóng tới; tới giờ rồi thì giữ lại thêm 10 phút
    const next = () => list.find(l => l.net > Date.now() - 600000) || null;
    // Nhóm tên lửa: màu thân, màu đoạn nối, số tầng đẩy phụ gắn hai bên
    const LOOK = [
        [/heavy/i, [236, 238, 242], [38, 42, 52], 2], [/falcon/i, [236, 238, 242], [38, 42, 52], 0], [/electron|neutron/i, [52, 56, 66], [210, 214, 222], 0],
        [/ariane|h3|sls|vulcan|atlas|gslv|lvm/i, [226, 212, 190], [236, 238, 242], 2], [/long march [235678]|soyuz|angara/i, [230, 234, 238], [120, 128, 140], 4]
    ];
    const look = l => (LOOK.find(q => q[0].test(l.rocket)) || [0, [232, 234, 238], [96, 104, 118], 0]);
    let made = '';
    function build(l) {
        if (made === l.rocket) return;
        made = l.rocket;
        const { tube, box, BUILD, forget } = Satellites, [, body, band, extra] = look(l);
        const top = [...tube('x', 0.42, 0, 0, 0.085, 0.3, body), ...tube('x', 0.66, 0, 0, 0.105, 0.2, [240, 242, 246]), ...tube('x', 0.85, 0, 0, 0.105, 0.18, [240, 242, 246], 0.02)];
        const low = [...tube('x', -0.32, 0, 0, 0.09, 0.96, body), ...tube('x', 0.21, 0, 0, 0.088, 0.12, band), ...tube('x', -0.83, 0, 0, 0.07, 0.08, [70, 74, 84], 0.085), ...[1, -1].flatMap(s => [...box(0.12, s * 0.12, 0, 0.05, 0.07, 0.015, band), ...box(-0.72, s * 0.12, 0, 0.18, 0.06, 0.015, band)])];
        const side = [[0, 1], [0, -1], [1, 0], [-1, 0]].slice(0, extra).flatMap(([z, y]) => [...tube('x', -0.44, y * 0.155, z * 0.155, 0.06, 0.7, body), ...tube('x', -0.03, y * 0.155, z * 0.155, 0.06, 0.13, body, 0.012)]);
        BUILD.rocket = () => [...top, ...low, ...side];
        BUILD.upper = () => [...top, ...tube('x', 0.24, 0, 0, 0.035, 0.08, [70, 74, 84], 0.06)];
        BUILD.lower = () => low;
        forget('rocket', 'upper', 'lower');
    }

    // Chỗ của tên lửa lúc bay được q giây: thẳng đứng lúc đầu rồi ngả dần theo hướng bay. Hệ toạ độ của quả cầu, bán kính 1.
    function path(q, slow = 1) {
        const s = Math.max(0, q) / FLY, up = 0.17 * (1 - Math.pow(1 - s, 2.1)) * smooth(-0.02, 0.16, s) * slow, far = 0.62 * Math.pow(s, 2.3);
        return add(pad.n.map(v => v * Math.cos(far)), pad.way, Math.sin(far)).map(v => v * (1.002 + up));
    }

    function begin(real) {
        const l = next();
        if (!l || t !== null) return;
        t = real ? (Date.now() - l.net) / 1000 : -3.2;
        live = !!real;
        puffs = [];
        done = '';
        build(l);
    }
    function step(dt) {
        const l = next();
        show = clamp01(show + (watch ? dt : -dt) / 0.6);
        if (!l) { t = null; watch = false; return; }
        const left = (l.net - Date.now()) / 1000;
        if (t === null && left < 10 && left > -4 && done !== l.id && l.sure) { begin(true); Globe.toPad(false); }
        if (t === null) return;
        const before = t;
        t = live && t < 1 ? Math.max(t, -left) : t + dt;         // phóng thật thì theo đúng đồng hồ
        if (Math.floor(before) !== Math.floor(t) && t < 0) Sfx.play('tick', { level: 0.8 });
        if (before < 0 && t >= 0) Sfx.play('liftoff');
        if (before < CUT && t >= CUT) Sfx.play('catch', { level: 0.5 });
        if (t > FLY) { t = null; done = l.id; live = false; }
    }

    // Đếm ngược thành chữ
    function left(ms) {
        const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), two = v => String(v).padStart(2, '0'), clock = `${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
        return d ? T(`${d} ngày ${clock}`, `${d} day${d > 1 ? 's' : ''} ${clock}`) : clock;
    }
    const when = l => {
        const zone = { timeZone: 'Asia/Ho_Chi_Minh' }, d = new Date(l.net), time = d.toLocaleTimeString('en-GB', { ...zone, hour: '2-digit', minute: '2-digit' }), day = d.toLocaleDateString(T('vi-VN', 'en-GB'), { ...zone, day: '2-digit', month: '2-digit' }).replace('-', '/');
        return T(`${l.sure ? '' : 'Khoảng '}${time} ngày ${day}, giờ Việt Nam`, `${l.sure ? '' : 'About '}${time} on ${day}, Vietnam time`);
    };
    // Một dòng cho bảng chữ ở góc
    function line() {
        const l = next();
        if (!l || !Solar.still) return '';
        const ms = l.net - Date.now();
        return ms > 0 ? T(`Sắp phóng: ${l.rocket}, còn ${left(ms)}`, `Next launch: ${l.rocket} in ${left(ms)}`) : T(`${l.rocket}: đã tới giờ phóng`, `${l.rocket}: launch time reached`);
    }

    function draw(c, F, a, place) {
        const l = next();
        pad = null;
        if (!l || !Solar.still) return;
        const n = place(F.ax, l.lat, l.lon), east = unit(cross(F.ax[2], n)), north = cross(n, east), q = l.way * RAD;
        pad = { n, way: add(north.map(v => v * Math.cos(q)), east, Math.sin(q)) };
        const { x, y, r, see } = F, put = p => { const v = see(p); return { x: x + v[0] * r, y: y - v[1] * r, z: v[2], hid: v[2] < 0 && Math.hypot(v[0], v[1]) < 1 }; };
        const o = put(n), seen = a * smooth(0.02, 0.16, o.z), size = Math.min(66, 22 + r * 0.055), day = dot(n, F.sun);
        pad.x = o.x; pad.y = o.y; pad.on = seen > 0.3;
        c.save();
        // Bãi phóng: chấm cam, vòng nhấp nháy
        if (seen > 0.01) {
            const beat = (performance.now() / 1600) % 1;
            c.globalAlpha = seen * (1 - beat) * (t === null ? 0.9 : 0);
            c.strokeStyle = '#ffab4a'; c.lineWidth = 1.4;
            c.beginPath(); c.arc(o.x, o.y, 4 + beat * 13, 0, TAU); c.stroke();
            c.globalAlpha = seen;
            c.fillStyle = '#ffab4a';
            c.beginPath(); c.arc(o.x, o.y, 2.8, 0, TAU); c.fill();
            if (show < 0.5) {
                c.font = '600 9px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.shadowColor = 'rgba(0, 0, 0, 0.95)'; c.shadowBlur = 4;
                c.globalAlpha = seen * (1 - show * 2);
                c.fillText(T('SẮP PHÓNG', 'NEXT LAUNCH'), o.x, o.y - 14);
                c.shadowBlur = 0;
            }
        }
        // Tên lửa đứng chờ trên bãi khi bay tới gần, rồi bay lên
        const stand = t === null || t < 0;
        if (!stand || show > 0.02) { build(l); fly(c, F, put, o, size, seen, stand, day); }
        c.restore();
        if (show > 0.01) card(c, l, a * show);
    }

    function fly(c, F, put, o, size, seen, stand, day) {
        const { see } = F, night = dot(pad.n, F.sun) < -0.05, sun = night && t !== null && t > -0.8 ? [0.1, -0.3, 0.95] : see(F.sun), q = stand ? 0 : t, out = 1 - smooth(FLY - 2.6, FLY - 0.4, q), here = path(q), p = put(here);
        const ahead = unit(add(path(q + 0.25), path(q), -1)), X = unit(see(stand || q < 0.6 ? pad.n : ahead)), base = Math.abs(X[2]) > 0.94 ? [1, 0, 0] : [0, 0, 1], Y = unit(cross(base, X)), Z = cross(X, Y);
        const scale = size * (1 - 0.45 * smooth(2, FLY, q)), nose = { x: X[0] * scale, y: -X[1] * scale }, dark = dot(here, F.sun) < -0.12;
        const lifted = { x: p.x + nose.x * 0.88, y: p.y + nose.y * 0.88 };          // p là đuôi tên lửa, model vẽ từ giữa thân
        if (!stand) {
            // Vệt khói: các điểm trên đường đã bay, càng cũ càng loang và mờ
            const N = 60, from = Math.max(0, q - 9);
            let last = null;
            c.lineCap = 'round';
            for (let i = 0; i <= N; i++) {
                const s = from + (q - from) * i / N, w = put(path(s)), age = q - s;
                if (last && !w.hid && !last.hid) {
                    const glow = Math.exp(-age * 1.3), fade = Math.exp(-age * 0.42) * out * (s > CUT ? 0.45 : 1);
                    c.globalAlpha = seen * fade * (0.5 + 0.4 * glow);
                    c.strokeStyle = `rgb(${[255, 200 + 25 * (1 - glow), 140 + 95 * (1 - glow)].map((v, k) => Math.round(day > -0.1 ? v : v * (0.55 + 0.45 * glow) + (k === 2 ? 20 : 0))).join(', ')})`;
                    c.lineWidth = scale * (0.1 + Math.min(0.5, age * 0.075));
                    c.beginPath(); c.moveTo(last.x, last.y); c.lineTo(w.x, w.y); c.stroke();
                }
                last = w;
            }
        }
        // Khói cuộn trên bãi phóng
        if (t !== null && t > -1.1 && t < 9) {
            if (puffs.length < 26 && t < 2.4) puffs.push({ a: Math.random() * TAU, v: 0.5 + Math.random() * 0.8, at: t, s: 0.5 + Math.random() * 0.7 });
            for (const f of puffs) {
                const age = t - f.at, d = size * f.v * (1 - Math.exp(-age * 1.5)) * 1.15;
                c.globalAlpha = seen * 0.34 * smooth(0, 0.3, age) * (1 - smooth(2.5, 6.5, age));
                c.fillStyle = age < 0.5 ? '#ffd9a0' : day > -0.1 ? '#e9ebee' : '#8d93a2';
                c.beginPath(); c.arc(o.x + Math.cos(f.a) * d, o.y + Math.sin(f.a) * d * 0.42, size * 0.24 * f.s * (0.5 + Math.min(1.6, age * 0.6)), 0, TAU); c.fill();
            }
        }
        // Lửa
        const burn = t === null ? 0 : smooth(-1.1, 0.1, t) * out * (t > CUT - 0.5 && t < CUT + 0.7 ? 0.05 : 1);
        if (burn > 0.02 && !p.hid) {
            const long = scale * (t > CUT ? 0.6 : 1.05) * (0.85 + Math.random() * 0.3) * burn * (stand ? 0.35 : 1), wide = scale * 0.12, tail = t > CUT ? { x: p.x + nose.x * 1.05, y: p.y + nose.y * 1.05 } : p, sx = -X[1], sy = -X[0];
            c.save();
            c.globalCompositeOperation = 'lighter';
            c.globalAlpha = seen * burn;
            const g = c.createRadialGradient(tail.x, tail.y, 0, tail.x, tail.y, scale * 1.5);
            g.addColorStop(0, 'rgba(255, 190, 110, 0.75)'); g.addColorStop(1, 'rgba(255, 120, 30, 0)');
            c.fillStyle = g;
            c.beginPath(); c.arc(tail.x, tail.y, scale * 1.5, 0, TAU); c.fill();
            for (const [w, k, hue] of [[1, 1, 'rgba(255, 140, 50, 0.85)'], [0.6, 0.72, 'rgba(255, 224, 160, 0.95)'], [0.3, 0.42, '#ffffff']]) {
                c.fillStyle = hue;
                c.beginPath();
                c.moveTo(tail.x + sx * wide * w, tail.y + sy * wide * w);
                c.quadraticCurveTo(tail.x - nose.x / scale * long * k * 0.5 + sx * wide * w, tail.y - nose.y / scale * long * k * 0.5 + sy * wide * w, tail.x - nose.x / scale * long * k, tail.y - nose.y / scale * long * k);
                c.quadraticCurveTo(tail.x - nose.x / scale * long * k * 0.5 - sx * wide * w, tail.y - nose.y / scale * long * k * 0.5 - sy * wide * w, tail.x - sx * wide * w, tail.y - sy * wide * w);
                c.fill();
            }
            c.restore();
        }
        if (p.hid) return;
        const fade = seen * out * (stand ? show : 1), split = t !== null && t > CUT;
        c.globalAlpha = fade;
        Satellites.model(c, split ? 'upper' : 'rocket', lifted.x, lifted.y, scale, X, Y, Z, sun, dark && !(burn > 0.3));
        // Tầng một rơi lại phía sau, vừa rơi vừa lộn
        const drop = split ? t - CUT : 0;
        if (drop > 0 && drop < 4.5) {
            const w = put(path(CUT + drop * 0.78, 1 - 0.03 * drop * drop)), spin = drop * 0.9, U = X.map((v, i) => v * Math.cos(spin) + Y[i] * Math.sin(spin)), V = cross(Z, U);
            c.globalAlpha = fade * (1 - smooth(2.4, 4.5, drop));
            Satellites.model(c, 'lower', w.x + nose.x * 0.5, w.y + nose.y * 0.5, scale, U, V, Z, sun, dark);
        }
        c.globalAlpha = 1;
    }

    // Bảng thông tin khi đang xem bãi phóng
    function card(c, l, a) {
        const ms = l.net - Date.now(), wide_ = Math.min(width - 44, 480), hour = d => new Date(d).toLocaleString(T('vi-VN', 'en-GB'), { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }).replace('-', '/');
        const big = t !== null && t < 0 ? String(Math.ceil(-t)) : live ? T('PHÓNG!', 'LIFTOFF!') : ms > 0 ? left(ms) : T('Đã tới giờ phóng', 'Launch time reached');
        const lines = [`${l.rocket} · ${l.mission}`, `${l.who} · ${l.place}`, when(l),
            t !== null && !live ? T('Đang bay thử, chưa phải phóng thật', 'This is a rehearsal, not the real launch') : T('Giờ phóng theo lịch, có thể dời. Đường bay vẽ minh hoạ.', 'Scheduled time, may slip. The flight path is illustrative.'), T(`Lịch của The Space Devs, lấy lúc ${hour(at)}`, `Schedule by The Space Devs, fetched ${hour(at)}`)];
        c.save();
        c.globalAlpha = a;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '500 11px "JetBrains Mono", monospace';
        const rows = lines.flatMap(text => text.split(' ').reduce((out, word) => {
            const last = out[out.length - 1];
            if (last && c.measureText(last + ' ' + word).width <= wide_) out[out.length - 1] += ' ' + word; else out.push(word);
            return out;
        }, []));
        const wide = Math.max(230, ...rows.map(row => c.measureText(row).width)) + 32, tall = rows.length * 16 + 46, y = height * (width < 640 ? 0.8 : 0.84) - tall;
        c.fillStyle = 'rgba(4, 8, 18, 0.8)';
        c.beginPath(); c.roundRect((width - wide) / 2, y, wide, tall, 14); c.fill();
        c.fillStyle = Solar.ink(); c.font = '600 20px "JetBrains Mono", monospace';
        c.fillText(big, width / 2, y + 22);
        c.font = '500 11px "JetBrains Mono", monospace';
        rows.forEach((row, i) => { c.fillStyle = i < 3 ? '#ffffff' : 'rgba(223, 231, 241, 0.66)'; c.fillText(row, width / 2, y + 48 + i * 16); });
        c.restore();
    }

    return { begin, step, draw, line, get next() { return next(); }, get list() { return list; }, set list(v) { list = v; at = Date.now(); }, get time() { return t; }, set time(v) { t = v; }, get watch() { return watch; }, set watch(v) { watch = v; }, hit: (x, y, near = 20) => !!pad && pad.on && Math.hypot(x - pad.x, y - pad.y) < near };
})();
