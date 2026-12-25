/* Sự kiện trên Battleworld: thỉnh thoảng hai nhân vật bay ra đánh nhau, thỉnh thoảng phép của Doom quét nhanh qua phủ kín hành tinh.
   Các cặp đấu lấy theo Avengers: Doomsday. Màu năng lượng theo phim: Doom xanh lá pha đen, Thor sét trắng xanh,
   Cyclops tia đỏ, Gambit tím, Thập Luân của Shang-Chi vàng cam, Human Torch lửa cam.
   Thêm nhân vật: thêm một dòng vào HEROES, một nhánh cho power mới trong drawAttack, rồi ghép cặp trong FIGHTS.
   Nét riêng khi vẽ: hood (mũ trùm), visor (mắt sáng), long (tóc dài), horns (sừng), ears (tai mèo), tail (đuôi), rocky (thân đá).
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Skirmish = (() => {
    const HEROES = {
        thor:    { name: 'THOR', rgb: [150, 205, 255], suit: '#3a4256', trim: '#c9d3e2', cape: '#a3202c', hair: '#d9b26a', skin: '#e0b592', power: 'lightning' },
        cap:     { name: 'CAPTAIN AMERICA', rgb: [140, 185, 255], suit: '#27467f', trim: '#d8dde6', hair: '#27467f', skin: '#e0b592', power: 'shield' },
        cyclops: { name: 'CYCLOPS', rgb: [255, 48, 40], suit: '#233a78', trim: '#e4b23c', hair: '#4a2f22', skin: '#e0b592', visor: '#ff3a30', power: 'beam' },
        gambit:  { name: 'GAMBIT', rgb: [214, 84, 255], suit: '#5b2350', trim: '#8a6a4a', cape: '#6b4a33', hair: '#5a3826', skin: '#e0b592', power: 'cards' },
        shang:   { name: 'SHANG-CHI', rgb: [255, 184, 60], suit: '#8c1f22', trim: '#1c1c22', hair: '#17151a', skin: '#e2b48c', power: 'rings' },
        torch:   { name: 'HUMAN TORCH', rgb: [255, 134, 36], suit: '#ff8a2a', trim: '#ffe08a', hair: '#ffd76a', skin: '#ffb04a', flame: true, power: 'fire' },
        strange: { name: 'DOCTOR STRANGE', rgb: [255, 150, 50], suit: '#24406b', tunic: '#1d3459', trim: '#c79a4b', cape: '#a81f2b', hair: '#5b4640', skin: '#e0b592', power: 'time' },
        magneto: { name: 'MAGNETO', rgb: [178, 122, 255], suit: '#3b2550', tunic: '#5e2a63', trim: '#c4a9e6', cape: '#6a1f38', hair: '#a02c40', skin: '#dcb08f', power: 'magnet' },
        namor:   { name: 'NAMOR', rgb: [70, 200, 255], suit: '#1f6b5a', tunic: '#c08a5a', trim: '#e6bd55', hair: '#17151a', skin: '#c08a5a', power: 'water' },
        sue:     { name: 'INVISIBLE WOMAN', rgb: [150, 222, 255], suit: '#6f9fcb', trim: '#f2f6fb', hair: '#e3c07a', skin: '#ecc4a4', long: true, power: 'force' },
        reed:    { name: 'MISTER FANTASTIC', rgb: [96, 158, 255], suit: '#5b8fc0', trim: '#f2f6fb', hair: '#3a2a22', skin: '#dcae8c', power: 'stretch' },
        thing:   { name: 'THE THING', rgb: [255, 150, 70], suit: '#c4702f', trim: '#5b8fc0', hair: '#b5642a', skin: '#d98645', rocky: true, power: 'rocks' },
        sentry:  { name: 'SENTRY', rgb: [255, 212, 84], suit: '#d9a62e', trim: '#1d2f5e', cape: '#1d2f5e', hair: '#c9a25c', skin: '#e6bb98', power: 'light' },
        panther: { name: 'BLACK PANTHER', rgb: [172, 92, 255], suit: '#343043', trim: '#c9ced8', hair: '#343043', skin: '#4a4560', visor: '#e8ecff', ears: true, power: 'claws' },
        kurt:    { name: 'NIGHTCRAWLER', rgb: [92, 112, 255], suit: '#23233a', trim: '#a3202c', hair: '#14142a', skin: '#3f56a8', visor: '#ffe27a', tail: true, power: 'bamf' },
        antman:  { name: 'ANT-MAN', rgb: [255, 78, 66], suit: '#8f1d22', trim: '#20222a', hair: '#8f1d22', skin: '#b9c2cc', visor: '#ff3a30', power: 'giant' },
        yelena:  { name: 'YELENA', rgb: [84, 196, 255], suit: '#2b2f38', trim: '#c9ced8', hair: '#e6cf8e', skin: '#ecc4a4', long: true, power: 'stings' },
        loki:    { name: 'LOKI', rgb: [86, 232, 150], suit: '#1e3a2c', tunic: '#24513a', trim: '#d8b04a', cape: '#1f5a3a', hair: '#15131a', skin: '#e6c8b0', horns: true, long: true, power: 'daggers' },
        doom:    { name: 'DOOM', rgb: [70, 255, 120], suit: '#66727b', tunic: '#1f5a33', trim: '#c2a24a', cape: '#174527', hair: '#174527', skin: '#a9b3b8', hood: true, power: 'magic' }
    };
    // wqkgUGjhuqFtIE5o4buxdCBBbiwgamFyZGFuaS1waGFtLndvcms=
    const FIGHTS = [['thor', 'doom'], ['shang', 'gambit'], ['cap', 'cyclops'], ['torch', 'doom'], ['cap', 'doom'],
        ['sue', 'doom'], ['reed', 'doom'], ['strange', 'magneto'], ['namor', 'thing'], ['sentry', 'thor'], ['panther', 'namor'],
        ['kurt', 'yelena'], ['antman', 'gambit'], ['loki', 'thor'], ['thing', 'sentry'], ['sue', 'magneto'], ['yelena', 'panther'],
        ['strange', 'loki'], ['antman', 'reed'], ['kurt', 'cyclops']];
    const ENTER = 1.5, ROUNDS = 7, ROUND = 1.45, EXIT = 1.9;
    const FIGHT_LEN = ENTER + ROUNDS * ROUND + EXIT, DOOM_LEN = 3.4;

    let event = null, wait = 0, turn = 0, bag = [], clock = 0;
    let sparks = [], rings = [];
    let view = null, hovered = -1;  // khung hình gần nhất và nhân vật đang nằm dưới con trỏ
    const WINS = 3;                 // thắng bấy nhiêu trận thì trùm xuất hiện, xem eclipse.js
    let wins = 0, summoned = null, shaking = 0;
    let cut = 1, cutting = false;   // làm mờ dần trận đang diễn ra khi bắt đầu tua ngược

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;
    const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

    function reset() { Duel.stop(); Eclipse.stop(); Sky.reset(); shaking = 0; hovered = -1; event = null; cut = 1; cutting = false; wait = 4.5; turn = 0; sparks = []; rings = []; }

    // Rút lần lượt từ bộ cặp đấu đã xáo, hết bộ mới xáo lại, và tránh một nhân vật ra hai trận liền
    let last = [];
    function nextPair() {
        if (!bag.length) bag = FIGHTS.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
        const i = Math.max(0, bag.findIndex(p => !p.some(id => last.includes(id))));
        return last = bag.splice(i, 1)[0];
    }

    function begin(kind, n) {
        if (kind === 'doom') { event = { kind, t: 0 }; if (window.Music) Music.boom(0.35); return; }
        const pair = n === undefined ? nextPair() : FIGHTS[n];
        const flip = Math.random() < 0.5 ? 1 : -1;
        event = {
            kind: 'fight', t: 0, hits: 0,
            f: pair.map((id, i) => ({ ...HEROES[id], id, side: (i ? 1 : -1) * flip, seed: Math.random() * 9, x: 0, y: 0, s: 0, trail: [] }))
        };
        updatePlanetHUD(false);
    }

    // ready: hành tinh đã ráp xong
    function step(dt, ready) {
        clock += dt;
        shaking *= Math.pow(0.004, dt);
        const real = dt;
        dt *= Duel.active ? Duel.slow : 1;          // tuyệt chiêu quay chậm
        for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.life -= dt * p.decay; }
        sparks = sparks.filter(p => p.life > 0);
        for (const r of rings) r.t += dt;
        rings = rings.filter(r => r.t < 0.7);
        if (cutting) { cut = Math.max(0, cut - dt * 1.4); if (!cut) { event = null; Duel.stop(); Eclipse.stop(); } }
        dt = real;
        Sky.step(dt, ready && !cutting && !Eclipse.active && activePanel === 'home', Duel.active);
        if (!ready || cutting) return;
        if (Duel.active) {
            if (Duel.step(dt)) {
                if (Duel.state.winner && Duel.state.winner === Duel.state.me) wins++;
                event = null; wait = wins >= WINS ? 3 : 5 + Math.random() * 3; Duel.stop();
            }
        } else if (Eclipse.active) {
            if (Eclipse.step(dt)) { wait = 7; Eclipse.stop(); }
        } else if (summoned && !(event && event.kind === 'fight' && event.t < 1)) {
            const go = summoned;
            summoned = null;
            event = null;
            hovered = -1;
            go();
        } else if (event) {
            event.t += dt;
            if (event.t > (event.kind === 'doom' ? DOOM_LEN : FIGHT_LEN)) { event = null; hovered = -1; wait = 6 + Math.random() * 5; updatePlanetHUD(false); }
        } else if ((wait -= dt) <= 0) {
            if (wins >= WINS) { callBoss(); return; }
            begin(turn++ % 3 === 2 ? 'doom' : 'fight');   // cứ hai trận đánh thì tới một lần Doom
        }
    }

    function callBoss() { wins = 0; Eclipse.start(); }

    // Mật mã ẩn (main.js): gọi một nhân vật, phép xanh hoặc trùm ra ngay. Trả về false nếu không có tên đó
    function summon(name) {
        if (name === 'doom') summoned = () => begin('doom');
        else if (name === 'boss') summoned = callBoss;
        else {
            const list = FIGHTS.map((p, i) => i).filter(i => FIGHTS[i].includes(name));
            if (!list.length) return false;
            summoned = () => begin('fight', list[Math.floor(Math.random() * list.length)]);
        }
        return true;
    }

    const jolt = power => { shaking = Math.max(shaking, power); };
    const ring = (x, y, rgb, size) => rings.push({ x, y, t: 0, rgb, size });

    // Nhân vật nằm ở điểm (px, py) trên màn hình, -1 nếu không có. Chỉ tính lúc hai nhân vật đang ở ngoài hành tinh
    function heroAt(px, py) {
        if (!event || event.kind !== 'fight' || cutting || Duel.active || !view) return -1;
        if (event.t < 0.7 || event.t > FIGHT_LEN - EXIT * 0.6) return -1;
        const d = event.f.map(f => Math.hypot(px - view.cx - f.x * view.PR, py - view.cy - f.y * view.PR));
        const i = d[0] <= d[1] ? 0 : 1;
        return d[i] < Math.max(38, view.PR * 0.22) ? i : -1;
    }

    const hover = (px, py) => (hovered = heroAt(px, py)) >= 0;

    // Bấm trúng nhân vật thì người xem điều khiển nhân vật đó. true: cú bấm đã được dùng, đừng xoay hành tinh
    function grab(px, py) {
        if (Duel.active || Eclipse.active) return true;
        const i = heroAt(px, py);
        if (i < 0) return false;
        hovered = -1;
        Duel.start(event.f, i, view, { burst, ring, jolt });
        return true;
    }

    // Vòng sáng quanh nhân vật để biết là bấm được
    function drawInvite(c, coarse) {
        const show = smooth(0.8, 1.6, event.t) * (1 - smooth(FIGHT_LEN - EXIT, FIGHT_LEN - EXIT * 0.6, event.t));
        event.f.forEach((f, i) => {
            const al = show * (i === hovered ? 0.95 : coarse ? 0.28 + 0.2 * Math.sin(clock * 4) : 0);
            if (al < 0.02) return;
            c.strokeStyle = rgba(f.rgb.map(v => Math.round(mix(v, 255, 0.4))), al);
            c.lineWidth = 0.010;
            c.beginPath();
            c.arc(f.x, f.y - 0.01, 0.185 + 0.008 * Math.sin(clock * 6), 0, Math.PI * 2);
            c.stroke();
        });
    }

    // Phép của Doom quét ngang hành tinh: [mép trước, mép sau, độ đậm]. Mép đi từ 0 (rìa trái) tới 1 (rìa phải),
    // vùng nằm giữa hai mép là vùng đang bị phủ
    const doomSweep = () => (event && event.kind === 'doom' ? [smooth(0, 1.2, event.t), smooth(1.9, DOOM_LEN, event.t), cut] : [0, 0, 0]);

    function burst(x, y, rgb, n, power) {
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2, v = (0.15 + Math.random()) * power;
            sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: 1.2 + Math.random() * 1.8, r: 0.006 + Math.random() * 0.011, rgb });
        }
    }

    // ---------------------------------------------------------------- nét vẽ năng lượng
    // Tọa độ tính theo bán kính hành tinh, gốc là tâm hành tinh
    function glowLine(c, pts, rgb, w, alpha = 1) {
        for (const [k, a, col] of [[5, 0.16, rgb], [2.4, 0.42, rgb], [0.9, 1, [255, 255, 255]]]) {
            c.beginPath();
            pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
            c.strokeStyle = rgba(col, a * alpha);
            c.lineWidth = w * k;
            c.stroke();
        }
    }

    function bolt(a, b, jag) {
        const n = 9, pts = [], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
        for (let i = 0; i <= n; i++) {
            const k = i / n, off = i % n ? (Math.random() - 0.5) * jag : 0;
            pts.push([a[0] + dx * k - (dy / len) * off, a[1] + dy * k + (dx / len) * off]);
        }
        return pts;
    }

    function orb(c, x, y, r, rgb, alpha = 1) {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        g.addColorStop(0.25, rgba(rgb, 0.85 * alpha));
        g.addColorStop(1, rgba(rgb, 0));
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
    }

    // k: 0..1 trong lúc ra đòn; a: người đánh, b: người đỡ
    function drawAttack(c, a, b, k) {
        const from = [a.x + a.dir * 0.055, a.y - 0.02], to = [b.x + b.dir * 0.09, b.y];
        const at = q => [mix(from[0], to[0], q), mix(from[1], to[1], q)];
        const fade = 1 - smooth(0.75, 1, k);
        c.lineCap = c.lineJoin = 'round';
        switch (a.power) {
        case 'lightning': {
            glowLine(c, bolt(from, to, 0.20), a.rgb, 0.009, fade);
            glowLine(c, bolt(from, to, 0.30), a.rgb, 0.004, fade * 0.8);
            const m = at(0.35 + Math.random() * 0.4);
            glowLine(c, bolt(m, [m[0] + (Math.random() - 0.5) * 0.5, m[1] + (Math.random() - 0.5) * 0.5], 0.12), a.rgb, 0.004, fade * 0.7);
            glowLine(c, bolt([a.x, a.y - 0.75], [a.x, a.y - 0.1], 0.16), a.rgb, 0.006, fade * (1 - k));
            break;
        }
        case 'beam': {
            const eye = [a.x + a.dir * 0.022, a.y - 0.092];
            glowLine(c, [eye, [mix(eye[0], to[0], smooth(0, 0.18, k)), mix(eye[1], to[1], smooth(0, 0.18, k))]], a.rgb, 0.017 * (0.85 + Math.random() * 0.3), fade);
            break;
        }
        case 'cards':
            for (let i = 0; i < 4; i++) {
                const q = clamp01(k * 1.7 - i * 0.16);
                if (q <= 0 || q >= 1) continue;
                const p = at(q), y = p[1] + Math.sin(q * Math.PI) * (i - 1.5) * 0.13;
                glowLine(c, [[p[0] - a.dir * 0.12, y], [p[0], y]], a.rgb, 0.005, 0.7);
                c.save();
                c.translate(p[0], y);
                c.rotate(clock * 16 + i);
                c.fillStyle = '#ffe9ff';
                c.fillRect(-0.013, -0.019, 0.026, 0.038);
                c.restore();
                orb(c, p[0], y, 0.055, a.rgb, 0.8);
            }
            break;
        case 'rings':
            for (let i = 0; i < 5; i++) {
                const q = Math.sin(clamp01(k * 1.25 - i * 0.055) * Math.PI);
                const p = at(q), y = p[1] + Math.sin(clock * 9 + i * 1.3) * 0.045 * q;
                for (const [w, al, col] of [[0.024, 0.35, a.rgb], [0.009, 1, [255, 236, 180]]]) {
                    c.strokeStyle = rgba(col, al);
                    c.lineWidth = w;
                    c.beginPath();
                    c.ellipse(p[0], y, 0.018, 0.036, 0, 0, Math.PI * 2);
                    c.stroke();
                }
            }
            glowLine(c, [from, at(Math.sin(clamp01(k * 1.25) * Math.PI))], a.rgb, 0.004, fade * 0.6);
            break;
        case 'fire':
            for (let i = 0; i < 30; i++) {
                const q = (i / 30 + clock * 1.6) % 1;
                if (q > k * 2.4) continue;
                const p = at(q), w = 0.02 + q * 0.06;
                orb(c, p[0], p[1] + Math.sin(clock * 20 + i * 2) * w * 0.7, w * 1.25, i % 3 ? a.rgb : [255, 214, 96], 0.55 * fade);
            }
            break;
        case 'water':
            for (let s = 0; s < 5; s++) {
                const pts = [];
                for (let i = 0; i <= 14; i++) {
                    const q = i / 14 * smooth(0, 0.3, k), p = at(q);
                    pts.push([p[0], p[1] + Math.sin(q * 9 - clock * 16 + s * 1.3) * (0.02 + q * 0.05)]);
                }
                glowLine(c, pts, s % 2 ? a.rgb : [150, 235, 255], 0.007, fade * 0.55);
            }
            for (let i = 0; i < 12; i++) { const q = Math.random() * smooth(0, 0.3, k), p = at(q); orb(c, p[0], p[1] + (Math.random() - 0.5) * 0.14 * q, 0.02 + Math.random() * 0.025, a.rgb, 0.6 * fade); }
            break;
        case 'magnet':      // Magneto ném mảnh thép
            for (let i = 0; i < 7; i++) {
                const q = clamp01(k * 1.8 - i * 0.09);
                if (q <= 0 || q >= 1) continue;
                const p = at(q), y = p[1] + Math.sin(q * Math.PI) * (i - 3) * 0.075;
                glowLine(c, [[p[0] - a.dir * 0.09, y], [p[0], y]], a.rgb, 0.004, 0.6);
                shape(c, p[0], y, clock * 9 + i * 2, i % 2 ? '#9aa6b5' : '#d5dce6', [[-0.034, -0.008], [0.012, -0.016], [0.036, 0.002], [-0.010, 0.014]]);
            }
            for (let i = 0; i < 2; i++) glowLine(c, bolt(from, at(smooth(0, 0.5, k)), 0.10), a.rgb, 0.003, fade * 0.6);
            break;
        case 'time': {      // Doctor Strange phóng vòng phép
            const q = smooth(0.05, 0.55, k), p = at(q);
            mandala(c, from[0] + a.dir * 0.05, from[1], 0.13, a.rgb, clock * 3, fade * 0.8, 1, 0.45);
            mandala(c, p[0], p[1], 0.10, a.rgb, -clock * 7, fade, 1, 0.8);
            glowLine(c, bolt(from, p, 0.05), a.rgb, 0.004, fade * 0.7);
            break;
        }
        case 'force': {     // trường lực trong suốt của Sue
            const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
            for (let i = 0; i < 4; i++) {
                const q = clamp01(k * 1.7 - i * 0.12);
                if (q <= 0 || q >= 1) continue;
                const p = at(q), R = 0.05 + q * 0.10;
                for (const [w, al, col] of [[0.030, 0.20, a.rgb], [0.007, 0.9, [235, 250, 255]]]) {
                    c.strokeStyle = rgba(col, al * fade);
                    c.lineWidth = w;
                    c.beginPath();
                    c.arc(p[0] - Math.cos(ang) * R, p[1] - Math.sin(ang) * R, R, ang - 0.95, ang + 0.95);
                    c.stroke();
                }
            }
            const b1 = smooth(0.4, 0.6, k) * fade;
            orb(c, to[0], to[1], 0.17, a.rgb, b1 * 0.35);
            break;
        }
        case 'stretch': {   // tay của Reed kéo dài ra tận nơi
            const q = Math.sin(clamp01(k * 1.02) * Math.PI), pts = [];
            for (let i = 0; i <= 12; i++) { const j = i / 12 * q, p = at(j); pts.push([p[0], p[1] + Math.sin(i / 12 * Math.PI * 2 + clock * 6) * 0.03 * q]); }
            const line = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
            line(0.050, rgba(a.rgb, 0.25));
            c.globalCompositeOperation = 'source-over';
            line(0.024, a.suit);
            const f = pts[12];
            c.fillStyle = a.skin;
            c.beginPath();
            c.arc(f[0], f[1], 0.030, 0, Math.PI * 2);
            c.fill();
            c.globalCompositeOperation = 'lighter';
            break;
        }
        case 'rocks':       // The Thing ném đá
            for (let i = 0; i < 3; i++) {
                const q = clamp01(k * 1.75 - i * 0.18);
                if (q <= 0 || q >= 1) continue;
                const p = at(q), y = p[1] - Math.sin(q * Math.PI) * (0.16 - i * 0.07), z = 1.25 - i * 0.25;
                orb(c, p[0], y, 0.09 * z, a.rgb, 0.35);
                shape(c, p[0], y, clock * 7 + i, '#8a5128', [[-0.040, -0.012], [-0.012, -0.040], [0.030, -0.030], [0.042, 0.010], [0.012, 0.038], [-0.030, 0.030]].map(v => [v[0] * z, v[1] * z]));
                shape(c, p[0], y, clock * 7 + i, '#c98246', [[-0.026, -0.010], [-0.006, -0.028], [0.020, -0.018], [0.006, 0.006]].map(v => [v[0] * z, v[1] * z]));
            }
            break;
        case 'light': {     // Sentry: ánh sáng vàng, viền bóng tối của Void
            const p = at(smooth(0, 0.22, k)), w = 0.030 * (0.85 + Math.random() * 0.3);
            c.globalCompositeOperation = 'source-over';
            c.strokeStyle = `rgba(6, 4, 14, ${0.45 * fade})`;
            c.lineWidth = w * 4.2;
            c.beginPath(); c.moveTo(...from); c.lineTo(...p); c.stroke();
            c.globalCompositeOperation = 'lighter';
            glowLine(c, [from, p], a.rgb, w, fade);
            orb(c, from[0], from[1], 0.11, a.rgb, fade * 0.8);
            orb(c, p[0], p[1], 0.15, a.rgb, fade * 0.8);
            break;
        }
        case 'claws': {     // Black Panther: vết vuốt mang động năng tím
            const p = at(smooth(0, 0.42, k)), ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
            for (let i = -1; i <= 1; i++) {
                const pts = [];
                for (let j = 0; j <= 8; j++) {
                    const v = j / 8 * 2 - 1, u = i * 0.045 - v * v * 0.055, d = v * 0.12;
                    pts.push([p[0] + Math.cos(ang) * u - Math.sin(ang) * d, p[1] + Math.sin(ang) * u + Math.cos(ang) * d]);
                }
                glowLine(c, pts, a.rgb, 0.007, fade);
            }
            orb(c, p[0], p[1], 0.15, a.rgb, fade * 0.4);
            break;
        }
        case 'bamf': {      // Nightcrawler biến mất rồi hiện ra ngay cạnh đối thủ
            const there = smooth(0.18, 0.28, k) * (1 - smooth(0.74, 0.84, k));
            for (const [x, y, t0] of [[a.x, a.y, 0.12], [to[0], to[1], 0.24], [to[0], to[1], 0.76], [a.x, a.y, 0.84]]) {
                const q = clamp01((k - t0 + 0.08) / 0.26);
                if (q <= 0 || q >= 1) continue;
                for (let i = 0; i < 9; i++) {
                    const an = i * 2.4 + t0 * 20, d = 0.03 + 0.13 * q;
                    c.globalCompositeOperation = 'source-over';
                    c.fillStyle = `rgba(24, 20, 58, ${(1 - q) * 0.55})`;
                    c.beginPath(); c.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, 0.045 * (1.2 - q * 0.5), 0, Math.PI * 2); c.fill();
                    c.globalCompositeOperation = 'lighter';
                    orb(c, x + Math.cos(an) * d, y + Math.sin(an) * d, 0.045, a.rgb, (1 - q) * 0.4);
                }
            }
            if (there > 0.02) {
                a.ghost = there;
                c.save();
                c.globalAlpha *= there;
                drawFigure(c, { ...a, ghost: 0, vx: 0, x: to[0] - a.dir * 0.10, y: to[1] - 0.01 }, 1, 0);
                c.restore();
                c.globalCompositeOperation = 'lighter';
                const sw = clamp01((k - 0.36) / 0.2);
                if (sw > 0 && sw < 1) { c.strokeStyle = rgba(a.rgb, 1 - sw); c.lineWidth = 0.016; c.beginPath(); c.arc(to[0] - a.dir * 0.03, to[1], 0.12, -1.4 + sw * 2, -0.4 + sw * 2.4); c.stroke(); }
            }
            break;
        }
        case 'giant': {     // Ant-Man phóng to rồi đấm
            const q = smooth(0.02, 0.45, k) * (1 - smooth(0.72, 1, k)), p = at(q * 0.62);
            a.ghost = smooth(0, 0.12, k) * (1 - smooth(0.9, 1, k));
            drawFigure(c, { ...a, ghost: 0, vx: 0, s: a.s * (1 + 1.9 * q), x: mix(a.x, p[0], q), y: mix(a.y, p[1], q) }, 1, 0);
            c.globalCompositeOperation = 'lighter';
            const h = clamp01((k - 0.45) / 0.3);
            if (h > 0 && h < 1) { c.strokeStyle = rgba(a.rgb, 1 - h); c.lineWidth = 0.02 * (1 - h) + 0.003; c.beginPath(); c.arc(to[0], to[1], 0.05 + 0.2 * h, 0, Math.PI * 2); c.stroke(); }
            break;
        }
        case 'stings':      // Yelena bắn phi tiêu điện từ hai cổ tay
            for (let i = 0; i < 4; i++) {
                const q = clamp01(k * 2 - i * 0.16);
                if (q <= 0 || q >= 1) continue;
                const p = at(q), y = p[1] + (i % 2 ? 0.022 : -0.022);
                glowLine(c, [[p[0] - a.dir * 0.05, y], [p[0], y]], a.rgb, 0.006, 1);
                orb(c, p[0], y, 0.04, a.rgb, 0.8);
            }
            if (k > 0.45) for (let i = 0; i < 3; i++) { const an = Math.random() * 6.3; glowLine(c, bolt(to, [to[0] + Math.cos(an) * 0.13, to[1] + Math.sin(an) * 0.13], 0.07), a.rgb, 0.004, fade); }
            break;
        case 'daggers': {   // Loki: hai ảo ảnh cùng phóng dao găm
            const show = smooth(0, 0.15, k) * fade;
            for (const i of [-1, 0, 1]) {
                const dy = i * 0.20;
                if (i) {
                    c.save();
                    c.globalAlpha *= show * 0.5;
                    drawFigure(c, { ...a, ghost: 0, vx: 0, x: a.x - a.dir * 0.06, y: a.y + dy }, 1, 0);
                    c.restore();
                    c.globalCompositeOperation = 'lighter';
                }
                const q = clamp01(k * 1.8 - 0.12 - Math.abs(i) * 0.10);
                if (q <= 0 || q >= 1) continue;
                const p = at(q), y = p[1] + dy * (1 - q), ang = Math.atan2(to[1] - from[1] - dy, to[0] - from[0]);
                glowLine(c, [[p[0] - Math.cos(ang) * 0.11, y - Math.sin(ang) * 0.11], [p[0], y]], a.rgb, 0.005, 0.8);
                shape(c, p[0], y, ang, '#f0d58a', [[0.045, 0], [0.004, -0.010], [-0.026, -0.005], [-0.026, 0.005], [0.004, 0.010]]);
            }
            break;
        }
        case 'shield': {
            const q = Math.sin(k * Math.PI), p = at(q);
            glowLine(c, [at(Math.max(0, q - 0.22)), p], a.rgb, 0.006, 0.55);
            c.save();
            c.translate(p[0], p[1]);
            drawShield(c, 0.042, 0.45);
            c.restore();
            break;
        }
        case 'magic': {
            const q = smooth(0, 0.6, k), p = at(q);
            for (let i = 3; i > 0; i--) {     // khói đen pha xanh kéo theo quả cầu năng lượng
                const s = at(Math.max(0, q - i * 0.07));
                c.globalCompositeOperation = 'source-over';
                c.fillStyle = `rgba(4, 18, 9, ${0.30 * fade})`;
                c.beginPath();
                c.arc(s[0], s[1] + Math.sin(clock * 12 + i) * 0.02, 0.05 + i * 0.012, 0, Math.PI * 2);
                c.fill();
                c.globalCompositeOperation = 'lighter';
            }
            glowLine(c, bolt(from, p, 0.13), a.rgb, 0.006, fade);
            orb(c, p[0], p[1], 0.12, a.rgb, fade);
            break;
        }
        }
    }

    function shape(c, x, y, rot, color, pts) {
        c.save();
        c.globalCompositeOperation = 'source-over';
        c.translate(x, y);
        c.rotate(rot);
        c.fillStyle = color;
        c.beginPath();
        pts.forEach(p => c.lineTo(...p));
        c.closePath();
        c.fill();
        c.restore();
    }

    function drawShield(c, r, squash) {
        c.save();
        c.globalCompositeOperation = 'source-over';
        c.scale(1, squash);
        for (const [k, col] of [[1, '#b3262f'], [0.76, '#e6e9ee'], [0.55, '#b3262f'], [0.34, '#24458a']]) {
            c.fillStyle = col;
            c.beginPath();
            c.arc(0, 0, r * k, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();
    }

    // Lá chắn năng lượng của người đỡ
    function drawGuard(c, f, k) {
        const al = Math.sin(clamp01(k) * Math.PI);
        if (al < 0.02) return;
        if (f.power === 'shield') return;    // Captain America đỡ bằng khiên, vẽ cùng nhân vật
        c.strokeStyle = rgba(f.rgb, al * 0.9);
        c.lineWidth = 0.008;
        const a0 = f.dir > 0 ? -1 : Math.PI - 1;
        for (const r of [0.13, 0.155]) {
            c.beginPath();
            c.arc(f.x, f.y, r, a0, a0 + 2);
            c.stroke();
        }
        orb(c, f.x + f.dir * 0.12, f.y, 0.10, f.rgb, al * 0.35);
    }

    // ---------------------------------------------------------------- nhân vật
    function drawFigure(c, f, attack, guard) {
        const s = 0.24 * f.s;
        if (s < 0.004) return;
        c.save();
        c.translate(f.x, f.y);
        c.scale(s * f.dir, s);
        if (f.ghost) { c.globalAlpha *= 1 - f.ghost; f.ghost = 0; }      // đang dịch chuyển hay phóng to, xem drawAttack
        if (f.rocky) c.scale(1.32, 1.06);
        c.rotate(clamp01(Math.abs(f.vx || 0)) * 0.7);
        c.globalCompositeOperation = 'lighter';
        orb(c, 0, 0, f.flame ? 1.0 : 0.75, f.rgb, f.flame ? 0.75 : 0.32);
        c.globalCompositeOperation = 'source-over';
        c.lineCap = c.lineJoin = 'round';
        const wave = Math.sin(clock * 7 + f.seed) * 0.06;
        if (f.cape) {
            c.fillStyle = f.cape;
            c.beginPath();
            c.moveTo(0.07, -0.27);
            c.quadraticCurveTo(-0.22, -0.12, -0.34 + wave, 0.42);
            c.lineTo(-0.02, 0.36 - wave);
            c.closePath();
            c.fill();
        }
        if (f.tail) {
            c.strokeStyle = f.skin;
            c.lineWidth = 0.035;
            c.beginPath();
            c.moveTo(-0.05, 0.08);
            c.bezierCurveTo(-0.30, 0.22, -0.18 + wave, 0.42, -0.44, 0.30 + wave * 2);
            c.stroke();
        }
        const limb = (pts, w, col) => {
            c.strokeStyle = col;
            c.lineWidth = w;
            c.beginPath();
            pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
            c.stroke();
        };
        limb([[-0.02, 0.08], [-0.05, 0.27], [-0.13, 0.45 + wave * 0.4]], 0.10, f.suit);
        limb([[0.03, 0.08], [0.09, 0.24], [0.02, 0.42 - wave * 0.4]], 0.10, f.suit);
        const reach = Math.max(attack, guard);
        limb([[-0.07, -0.20], [-0.17, -0.03], [-0.12, 0.10]], 0.075, f.suit);
        c.fillStyle = f.tunic || f.suit;
        c.beginPath();
        c.moveTo(-0.12, -0.26);
        c.lineTo(0.13, -0.26);
        c.lineTo(0.08, 0.10);
        c.lineTo(-0.07, 0.10);
        c.closePath();
        c.fill();
        limb([[-0.05, 0.06], [0.06, 0.06]], 0.035, f.trim);
        limb([[-0.08, -0.22], [0.09, -0.22]], 0.03, f.trim);
        const hand = [mix(0.15, 0.36, reach), mix(0.10, -0.15, reach)];
        limb([[0.09, -0.20], [mix(0.17, 0.22, reach), mix(-0.04, -0.18, reach)], hand], 0.075, f.suit);
        c.fillStyle = f.hair;
        c.beginPath();
        c.arc(-0.01, -0.385, f.hood ? 0.135 : 0.105, 0, Math.PI * 2);
        c.fill();
        if (f.long) { c.beginPath(); c.moveTo(-0.11, -0.40); c.quadraticCurveTo(-0.17, -0.26, -0.13 + wave * 0.4, -0.17); c.lineTo(-0.01, -0.24); c.lineTo(0.02, -0.42); c.fill(); }
        if (f.ears) for (const x of [-0.07, 0.05]) { c.beginPath(); c.moveTo(x - 0.035, -0.46); c.lineTo(x, -0.54); c.lineTo(x + 0.035, -0.46); c.fill(); }
        c.fillStyle = f.skin;
        c.beginPath();
        c.arc(0.03, -0.37, f.hood ? 0.07 : 0.08, 0, Math.PI * 2);
        c.fill();
        if (f.horns) for (const x of [-0.06, 0.05]) {
            c.strokeStyle = f.trim;
            c.lineWidth = 0.028;
            c.beginPath();
            c.moveTo(x, -0.47);
            c.quadraticCurveTo(x + 0.07, -0.58, x - 0.05, -0.66);
            c.stroke();
        }
        if (f.rocky) {
            c.strokeStyle = 'rgba(82, 40, 14, 0.75)';
            c.lineWidth = 0.014;
            for (const [x1, y1, x2, y2] of [[-0.10, -0.16, 0.02, -0.12], [0.02, -0.12, 0.10, -0.18], [-0.02, -0.12, -0.04, 0.02], [0.05, -0.04, -0.04, 0.0], [-0.04, -0.40, 0.03, -0.44], [-0.05, 0.24, 0.0, 0.18]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
            c.lineWidth = 0.03; c.strokeStyle = '#6b3514';
            c.beginPath(); c.moveTo(0.02, -0.405); c.lineTo(0.10, -0.40); c.stroke();
        }
        if (f.visor) limb([[0.02, -0.385], [0.10, -0.385]], 0.035, f.visor);
        if (f.hood) limb([[0.03, -0.385], [0.08, -0.385]], 0.025, '#4dff88');
        if (f.power === 'lightning') {        // rìu Stormbreaker
            limb([[hand[0] - 0.02, hand[1] + 0.14], [hand[0] + 0.05, hand[1] - 0.24]], 0.03, '#7a5a3c');
            limb([[hand[0] - 0.05, hand[1] - 0.24], [hand[0] + 0.15, hand[1] - 0.18]], 0.10, '#c3ccd8');
        }
        if (f.power === 'shield' && !attack) {
            c.save();
            c.translate(hand[0] + 0.02, hand[1]);
            c.scale(mix(0.7, 0.45, guard), 1);
            drawShield(c, 0.22, 1);
            c.restore();
        }
        if (f.power === 'rings' && !attack) {
            c.strokeStyle = rgba(f.rgb, 0.95);
            c.lineWidth = 0.022;
            for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(hand[0] - i * 0.05, hand[1] - i * 0.02, 0.02, 0.055, 0.2, 0, Math.PI * 2); c.stroke(); }
        }
        c.globalCompositeOperation = 'lighter';
        if (f.flame) for (let i = 0; i < 7; i++) {
            const q = (clock * 1.8 + i / 7) % 1;
            orb(c, -0.05 - q * 0.38, 0.30 - i * 0.09 - q * 0.22, 0.16 * (1 - q), i % 2 ? [255, 206, 80] : f.rgb, 0.7 * (1 - q));
        }
        c.restore();
    }

    function drawTrail(c, f) {
        for (let i = 1; i < f.trail.length; i++) {
            const k = i / f.trail.length;
            c.strokeStyle = rgba(f.rgb, k * k * 0.5);
            c.lineWidth = 0.045 * k * f.s;
            c.beginPath();
            c.moveTo(...f.trail[i - 1]);
            c.lineTo(...f.trail[i]);
            c.stroke();
        }
    }

    function drawLabel(o, PR, f, alpha) {
        if (alpha < 0.02) return;
        const c = o.ctx;
        c.save();
        c.globalAlpha *= alpha;
        c.font = `600 ${f.size || 10}px "JetBrains Mono", monospace`;
        c.textAlign = 'center';
        const half = c.measureText(f.name).width / 2 + 8;
        const x = Math.max(half, Math.min(o.width - half, o.cx + f.x * PR));
        c.shadowColor = 'rgba(0, 0, 0, 0.95)';
        c.shadowBlur = 6;
        c.fillStyle = rgba(f.rgb.map(v => Math.round(mix(v, 255, 0.35))), 1);
        c.fillText(f.name, x, o.cy + (f.y - 0.17) * PR);
        c.restore();
    }

    function drawFight(o, PR) {
        const c = o.ctx, t = event.t, [a, b] = event.f;
        const wide = Math.min(1.28, o.width / 2 / PR - 0.16);
        const round = Math.floor((t - ENTER) / ROUND), k = ((t - ENTER) / ROUND) % 1;
        const fighting = t >= ENTER && round < ROUNDS;
        const clash = fighting && round % 3 === 2;
        const attacker = fighting && !clash ? event.f[(round - Math.floor(round / 3)) % 2] : null;
        const leave = smooth(ENTER + ROUNDS * ROUND, FIGHT_LEN, t);

        for (const f of event.f) {
            // Vị trí đứng: hai bên hành tinh, đổi độ cao theo từng hiệp, thỉnh thoảng đổi bên
            const hop = Math.max(0, round) + smooth(0.8, 1, fighting ? k : 0);
            const swap = Math.cos(smooth(0, 1, clamp01((hop - 2.8) * 1.0)) * Math.PI) * Math.cos(smooth(0, 1, clamp01((hop - 5.8) * 1.0)) * Math.PI);
            let x = f.side * wide * swap * (0.80 + 0.12 * Math.sin(t * 0.9 + f.seed));
            let y = -0.12 + 0.44 * Math.sin(hop * 1.25 + f.seed) + 0.05 * Math.sin(t * 2.6 + f.seed);
            if (clash) { const d = Math.sin(smooth(0.05, 0.85, k) * Math.PI); x = mix(x, f.side * swap * 0.07, d); y = mix(y, -0.12, d); }
            const come = smooth(0, ENTER, t);
            f.s = come * (1 - smooth(0.3, 1, leave) * 0.94) * (leave < 0.985 ? 1 : 0);
            x = mix(f.side * 0.25, x, come);
            y = mix(0.25, y, come) - Math.sin(come * Math.PI) * 0.35;
            // Xong trận thì lượn một vòng rồi lao về lại hành tinh, chỗ đáp lóe sáng
            const homeX = f.side * swap * 0.38, homeY = f === a ? 0.10 : 0.28;
            x = mix(x, homeX, leave);
            y = mix(y, homeY, leave) - Math.sin(leave * Math.PI) * 0.32;
            if (leave >= 0.985 && !f.landed) {
                f.landed = true;
                f.trail = [];
                burst(homeX, homeY, f.rgb, 14, 0.45);
                rings.push({ x: homeX, y: homeY, t: 0, rgb: f.rgb, size: 0.16 });
            }
            f.vx = (x - f.x) * 22;
            f.x = x;
            f.y = y;
            f.trail.push([x, y]);
            if (f.trail.length > 16) f.trail.shift();
        }
        a.dir = b.x >= a.x ? 1 : -1;
        b.dir = -a.dir;

        // Tâm đòn đánh chạm nhau: tia lửa và sóng nhỏ, mỗi hiệp một lần
        if (fighting && event.hits <= round && k > (clash ? 0.44 : 0.48)) {
            event.hits = round + 1;
            if (clash) {
                for (const f of event.f) burst(0, -0.12, f.rgb, 26, 1.5);
                Sfx.play('hit', { level: 0.9 });
                Sfx.play('guard', { level: 0.6 });
                rings.push({ x: 0, y: -0.12, t: 0, rgb: a.rgb, size: 0.6 }, { x: 0, y: -0.12, t: -0.08, rgb: b.rgb, size: 0.45 });
            } else {
                const d = attacker === a ? b : a;
                burst(d.x + d.dir * 0.08, d.y, attacker.rgb, 24, 1.0);
                Sfx.play('hit', { x: d.x / 2, level: 0.6 });
                rings.push({ x: d.x + d.dir * 0.08, y: d.y, t: 0, rgb: attacker.rgb, size: 0.3 });
            }
        }

        c.save();
        c.translate(o.cx, o.cy);
        c.scale(PR, PR);
        c.globalCompositeOperation = 'lighter';
        for (const f of event.f) drawTrail(c, f);
        const attackK = attacker ? clamp01((k - 0.18) / 0.62) : 0;
        for (const f of event.f) {
            const striking = attacker === f && attackK > 0 && attackK < 1;
            const defending = attacker && attacker !== f ? smooth(0.25, 0.45, k) * (1 - smooth(0.75, 0.95, k)) : 0;
            drawFigure(c, f, striking || clash ? 1 : 0, defending);
            c.globalCompositeOperation = 'lighter';
            if (defending) drawGuard(c, f, (k - 0.3) / 0.55);
        }
        if (attacker && attackK > 0 && attackK < 1) drawAttack(c, attacker, attacker === a ? b : a, attackK);
        c.globalCompositeOperation = 'lighter';
        drawInvite(c, window.matchMedia('(pointer: coarse)').matches);
        c.restore();
        for (const f of event.f) drawLabel(o, PR, f, smooth(0.9, 1.8, t) * (1 - smooth(4.5, 5.6, t)));
    }

    const PEN = { orb, bolt, drawTrail, drawFigure, drawGuard, drawAttack, drawLabel };

    function draw(o, PR) {
        const c = o.ctx;
        view = { cx: o.cx, cy: o.cy, width: o.width, height: o.height, PR };
        Duel.controls.view = view;
        Sky.draw(o, PR, PEN);
        if (Eclipse.active) {
            c.save();
            c.globalAlpha = cut;
            Eclipse.draw(o, PR, PEN);
            c.restore();
        }
        if (event && event.kind === 'fight') {   // phép của Doom vẽ trong shader của battleworld.js
            c.save();
            c.globalAlpha = cut;
            if (Duel.active) Duel.draw(o, PR, PEN); else drawFight(o, PR);
            c.restore();
        }
        c.save();
        c.translate(o.cx, o.cy);
        c.scale(PR, PR);
        c.globalCompositeOperation = 'lighter';
        for (const r of rings) {
            if (r.t < 0) continue;
            const k = r.t / 0.7;
            orb(c, r.x, r.y, r.size * 0.6 * (1 - k) + 0.01, r.rgb, (1 - k) * 0.8);
            c.strokeStyle = rgba(r.rgb, (1 - k) * 0.9);
            c.lineWidth = 0.016 * (1 - k) + 0.002;
            c.beginPath();
            c.arc(r.x, r.y, r.size * (1 - Math.pow(1 - k, 3)), 0, Math.PI * 2);
            c.stroke();
        }
        for (const p of sparks) {
            c.fillStyle = rgba(p.rgb, p.life);
            c.beginPath();
            c.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();
    }

    // ---------------------------------------------------------------- Doctor Strange
    const TIME = [120, 255, 120], ELDRITCH = [255, 150, 50];

    // Vòng phép: hai vòng tròn, hai hình vuông lồng nhau và các vạch khắc. draw: 0..1 vẽ dần
    function mandala(c, x, y, r, rgb, rot, alpha, draw = 1, squash = 1) {
        if (alpha < 0.01 || draw < 0.01) return;
        c.save();
        c.translate(x, y);
        c.scale(squash, 1);
        c.rotate(rot);
        for (const [w, a, col] of [[0.030, 0.22, rgb], [0.007, 0.95, rgb.map(v => Math.round(mix(v, 255, 0.4)))]]) {
            c.strokeStyle = rgba(col, a * alpha);
            c.lineWidth = w * Math.sqrt(r) * 1.1;
            for (const q of [1, 0.88, 0.5]) { c.beginPath(); c.arc(0, 0, r * q, 0, Math.PI * 2 * draw); c.stroke(); }
            for (let s = 0; s < 2; s++) {
                c.beginPath();
                for (let i = 0; i <= 4 * draw; i++) { const a2 = i * Math.PI / 2 + s * Math.PI / 4; c.lineTo(Math.cos(a2) * r * 0.88, Math.sin(a2) * r * 0.88); }
                c.stroke();
            }
            for (let i = 0; i < 24 * draw; i++) {
                const a2 = i * Math.PI / 12;
                c.beginPath();
                c.moveTo(Math.cos(a2) * r * 0.90, Math.sin(a2) * r * 0.90);
                c.lineTo(Math.cos(a2) * r * 0.98, Math.sin(a2) * r * 0.98);
                c.stroke();
            }
        }
        c.restore();
    }

    // Vòng thời gian bao quanh hành tinh, có vạch giờ và hai kim quay ngược
    function timeDial(c, r, rot, alpha, draw) {
        if (alpha < 0.01) return;
        c.save();
        for (const [w, a, col] of [[0.045, 0.18, TIME], [0.009, 0.9, [205, 255, 190]]]) {
            c.strokeStyle = rgba(col, a * alpha);
            c.lineWidth = w;
            for (const q of [1, 1.10]) { c.beginPath(); c.arc(0, 0, r * q, rot, rot - Math.PI * 2 * draw, true); c.stroke(); }
            for (let i = 0; i < 60 * draw; i++) {
                const a2 = rot - i * Math.PI / 30, big = i % 5 === 0;
                c.beginPath();
                c.moveTo(Math.cos(a2) * r * (big ? 0.96 : 1.03), Math.sin(a2) * r * (big ? 0.96 : 1.03));
                c.lineTo(Math.cos(a2) * r * (big ? 1.10 : 1.07), Math.sin(a2) * r * (big ? 1.10 : 1.07));
                c.stroke();
            }
            for (const [len, speed] of [[0.82, 7], [0.55, 1.6]]) {
                const a2 = -Math.PI / 2 + rot * speed;
                c.globalAlpha = 0.55 * draw;
                c.beginPath();
                c.moveTo(0, 0);
                c.lineTo(Math.cos(a2) * r * len, Math.sin(a2) * r * len);
                c.stroke();
                c.globalAlpha = 1;
            }
        }
        c.restore();
    }

    // Cổng dịch chuyển: vòng tia lửa cam xoáy
    function portal(c, x, y, r, open) {
        if (open < 0.02) return;
        const R = r * open;
        orb(c, x, y, R * 1.25, ELDRITCH, 0.16 * open);
        for (let i = 0; i < 46; i++) {
            const a = i / 46 * Math.PI * 2 - clock * 5, j = Math.random(), l = 0.05 + j * 0.13;
            const px = x + Math.cos(a) * R * 0.62, py = y + Math.sin(a) * R;
            c.strokeStyle = rgba(j > 0.6 ? [255, 226, 150] : ELDRITCH, 0.45 + j * 0.5);
            c.lineWidth = 0.007 + j * 0.006;
            c.beginPath();
            c.moveTo(px, py);
            c.lineTo(px + (Math.sin(a) * 0.62 + Math.cos(a) * 0.4) * l, py + (-Math.cos(a) + Math.sin(a) * 0.4) * l);
            c.stroke();
        }
    }

    // rt: giây từ lúc bấm nút; p: các mốc { cast, undone, total }
    function drawTimeSpell(o, PR, rt, p) {
        const c = o.ctx, wide = Math.min(1.42, o.width / 2 / PR - 0.24);
        const f = drawTimeSpell.f || (drawTimeSpell.f = { ...HEROES.strange, seed: 2, dir: 1, vx: 0 });
        const leave = p.total - 1.5, x = -wide, y = 0.02 + Math.sin(rt * 1.6) * 0.03;
        const casting = smooth(0.9, 1.7, rt) * (1 - smooth(leave - 0.5, leave, rt));
        f.x = x;
        f.y = y;
        f.s = 1.45 * smooth(0.45, 0.95, rt) * (1 - smooth(leave + 0.35, leave + 0.8, rt));
        c.save();
        c.translate(o.cx, o.cy);
        c.scale(PR, PR);
        c.lineCap = c.lineJoin = 'round';
        c.globalCompositeOperation = 'lighter';
        const dial = smooth(1.0, p.cast + 0.2, rt), dialOff = 1 - smooth(p.undone, p.undone + 1.6, rt);
        timeDial(c, 1.10 + (1 - dialOff) * 0.25, -Math.PI / 2 - Math.max(0, rt - 1) * 0.55, dial * dialOff, dial);
        portal(c, x, y, 0.36, Math.max(smooth(0, 0.5, rt) * (1 - smooth(1.0, 1.5, rt)), smooth(leave, leave + 0.35, rt) * (1 - smooth(leave + 0.85, p.total, rt))));
        drawFigure(c, f, casting, 0);
        c.globalCompositeOperation = 'lighter';
        orb(c, x + 0.01, y - 0.05, 0.06, TIME, casting);                               // Con mắt Agamotto
        mandala(c, x + 0.17, y - 0.05, 0.17, TIME, -rt * 2.2, casting, casting, 0.55);
        mandala(c, x + 0.05, y - 0.03, 0.27, ELDRITCH, rt * 0.9, casting * 0.55, casting, 0.75);
        if (rt > p.cast && rt < p.undone) for (let i = 0; i < 2; i++) glowLine(c, bolt([x + 0.2, y - 0.05], [-0.55 + i * 0.2, (i - 0.5) * 0.5], 0.10), TIME, 0.0035, 0.45);
        c.restore();
        drawLabel(o, PR, { ...f, y: y - 0.16 }, smooth(0.9, 1.5, rt) * (1 - smooth(4.2, 5.2, rt)));
    }

    return {
        drawTimeSpell,
        fadeOut() { cutting = true; },
        reset, step, draw, begin, doomSweep, hover, grab, summon, burst, ring, jolt,
        shake: () => shaking,
        get wins() { return wins; },
        set wins(v) { wins = v; },
        hint: () => Duel.hint() || Eclipse.hint() || (event && event.kind === 'fight' && !cutting ? T('Bấm vào một nhân vật để điều khiển', 'Pick a fighter to take control') + ` • ${T('Gọi trùm', 'Boss')} ${wins}/${WINS}` : ''),
        kit: { HEROES, glowLine, bolt, orb, drawFigure, drawLabel, drawAttack },   // incursion.js dùng chung nét vẽ
        seek(v) { if (event) event.t = v; }
    };
})();
