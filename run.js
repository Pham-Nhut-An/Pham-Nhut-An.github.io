/* Trò né chướng ngại vật bên trong hố đen: tàu lao theo đường hầm, né đá, cổng năng lượng và thanh laser, nhặt đốm sáng.
   Càng xa càng nhanh. Ba lớp khiên; đủ mười đốm sáng thì hồi một lớp. Kỷ lục lưu trên máy người chơi.
   Đường hầm là phối cảnh 2D: vật ở độ sâu z vẽ to F / z, tàu luôn ở z = 1, bán kính hầm là 1.
   ship.js gọi start, point, press; main.js gọi frame thay cho cảnh hố đen khi đang chơi.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Run = (() => {
    const FAR = 24, NEAR = 0.3, WALL = 1.14, ROOM = 0.74, HULL = 0.06;      // ROOM: tàu đi được xa tâm bao nhiêu
    const SHIELDS = 3, REFILL = 10;
    const PALETTES = [[[255, 170, 80], [255, 92, 40]], [[196, 140, 255], [104, 70, 255]], [[110, 230, 255], [40, 110, 255]], [[130, 255, 190], [20, 160, 150]]];

    let active = false, phase = 'fly', t = 0, dist = 0, speed = 0, shields = SHIELDS, orbs = 0, safe, nextAt, inv = 0, shake = 0, red = 0, best = 0, far = 0, record = false, F = 1;
    let me, objs = [], dust = [], bits = [], grip = null, deepNow = PALETTES[0][1];
    try { best = +localStorage.getItem('run-best') || 0; } catch (e) { /* chế độ riêng tư */ }

    const $ = id => document.getElementById(id);
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
    const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
    const spot = r => { const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r; return [Math.cos(a) * d, Math.sin(a) * d]; };
    const hard = () => 1 - Math.exp(-dist / 480);           // 0 lúc đầu, tiến dần tới 1
    const pan = x => Math.max(-1, Math.min(1, x * 1.3));

    function start() {
        active = true; phase = 'fly'; t = 0; dist = 0; speed = 5; shields = SHIELDS; orbs = 0; inv = 1.5; shake = 0; red = 0; record = false; grip = null;
        me = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
        objs = []; bits = []; safe = [0, 0]; nextAt = 16;
        dust = Array.from({ length: Math.min(width, height) < 500 ? 150 : 230 }, () => ({ a: Math.random() * Math.PI * 2, z: NEAR + Math.random() * FAR, k: Math.random() }));
        $('run-end').hidden = true;
        document.body.classList.add('running');
        Sfx.play('whoosh', { level: 1.4 });
    }

    function close() {
        active = false;
        $('run-end').hidden = true;
        document.body.classList.remove('running');
    }
    function back() { close(); Ship.eject(); }
    function again() { start(); Ship.tip(); }

    // Luôn chừa một lối đi: điểm safe dời từng đoạn vừa sức tàu, mọi chướng ngại vật đều tránh điểm này
    function spawn() {
        const h = hard(), gapT = 1.15 - 0.5 * h, reach = gapT * 0.95;
        let p;
        do p = spot(0.62); while (Math.hypot(p[0] - safe[0], p[1] - safe[1]) > reach);
        const from = safe, at = nextAt, dice = Math.random();
        safe = p;
        if (at > 120 && dice < 0.22) {
            objs.push({ kind: 'gate', at, x: p[0], y: p[1], r: 0.44 - 0.12 * h });
        } else if (at > 60 && dice < 0.5) {
            const n = Math.random() * Math.PI * 2, d = p[0] * Math.cos(n) + p[1] * Math.sin(n), off = 0.34 + Math.random() * 0.2;
            objs.push({ kind: 'beam', at, n, d: d > 0 ? d - off : d + off, spin: (Math.random() - 0.5) * 0.10 * (1 + h * 2) });
            if (h > 0.45 && Math.random() < 0.5) objs.push({ kind: 'beam', at: at + 0.4, n: n + Math.PI / 2, d: (e => (e > 0 ? e - 0.42 : e + 0.42))(p[0] * Math.cos(n + Math.PI / 2) + p[1] * Math.sin(n + Math.PI / 2)), spin: 0 });
        } else {
            const count = 2 + Math.round(h * 5 + Math.random() * 2);
            for (let i = 0, tries = 0; i < count && tries < 40; tries++) {
                const r = 0.13 + Math.random() * 0.17, q = i === 0 && Math.random() < 0.6 ? [me.x, me.y] : spot(0.92);    // hay nhắm vào chỗ tàu đang đứng
                if (Math.hypot(q[0] - p[0], q[1] - p[1]) < r + 0.24) { if (i === 0) i = 1; continue; }
                objs.push({ kind: 'rock', at: at + Math.random() * 0.8, x: q[0], y: q[1], r, mx: (Math.random() - 0.5) * 0.05 * h, my: (Math.random() - 0.5) * 0.05 * h, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 3, tint: Math.random(), pts: Array.from({ length: 10 }, () => 0.72 + Math.random() * 0.28) });
                i++;
            }
        }
        if (Math.random() < 0.65) for (let i = 1; i <= 3; i++) {     // đốm sáng dẫn đường tới lối đi
            const k = i / 4;
            objs.push({ kind: 'orb', at: at - gapT * speed * (1 - k) , x: from[0] + (p[0] - from[0]) * k, y: from[1] + (p[1] - from[1]) * k });
        }
        nextAt += Math.max(5.2, gapT * speed);
    }

    function hurt(x, y) {
        if (inv > 0 || phase !== 'fly') return;
        shields--;
        inv = 1.5;
        red = 1;
        shake = reduceShake.matches ? 0 : 1;
        burst(x, y, 26, [255, 170, 90]);
        Sfx.play('hit', { x: pan(me.x) });
        if (shields > 0) return;
        phase = 'lost';
        t = 0;
        burst(x, y, 70, [255, 120, 60]);
        burst(x, y, 40, [130, 220, 255]);
        Sfx.play('boom', { level: 0.6 });
        far = Math.floor(dist);
        record = far > best;
        if (record) { best = far; try { localStorage.setItem('run-best', best); } catch (e) { /* chế độ riêng tư */ } }
    }

    function burst(x, y, n, color) {
        for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 380; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: 0.9 + Math.random() * 1.4, r: 1 + Math.random() * 3, color }); }
    }

    // Chuột: tàu bay tới chỗ con trỏ. Ngón tay: tàu dời theo quãng kéo, để tay không che mất tàu
    function aimAt(x, y) { const d = Math.hypot(x, y), k = d > ROOM ? ROOM / d : 1; me.tx = x * k; me.ty = y * k; }
    function press(x, y) { grip = { x, y, tx: me.tx, ty: me.ty }; }
    function point(x, y, finger) {
        if (phase !== 'fly') return;
        const unit = Math.min(width, height);
        if (finger && grip) { aimAt(grip.tx + (x - grip.x) / (unit * 0.34), grip.ty + (y - grip.y) / (unit * 0.34)); const over = Math.hypot(me.tx, me.ty) >= ROOM - 0.001; if (over) grip = { x, y, tx: me.tx, ty: me.ty }; }
        else if (!finger) aimAt((x - width / 2) / (unit * 0.42), (y - height / 2) / (unit * 0.42));
    }

    function step(dt) {
        t += dt;
        const goal = phase === 'fly' ? 6.5 + 7.5 * hard() : 0.9;
        speed += (goal - speed) * Math.min(1, dt * (phase === 'fly' ? 1.5 : 2.4));
        dist += speed * dt;
        inv = Math.max(0, inv - dt);
        shake *= Math.pow(0.03, dt);
        red *= Math.pow(0.05, dt);
        for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.97; b.vy *= 0.97; b.life -= b.fade * dt; }
        bits = bits.filter(b => b.life > 0);
        for (const d of dust) { d.z -= speed * dt; if (d.z < NEAR) { d.z += FAR; d.a = Math.random() * Math.PI * 2; } }
        if (phase === 'lost') { if (t > 1.2) finish(); return; }
        if (phase !== 'fly') return;
        const [kx, ky] = Ship.dir();
        if (kx || ky) aimAt(me.tx + kx * 1.9 * dt, me.ty + ky * 1.9 * dt);
        const ox = me.x, oy = me.y, g = 1 - Math.pow(0.0006, dt);
        me.x += (me.tx - me.x) * g; me.y += (me.ty - me.y) * g;
        if (dt > 0) { me.vx += ((me.x - ox) / dt - me.vx) * 0.2; me.vy += ((me.y - oy) / dt - me.vy) * 0.2; }
        while (nextAt < dist + FAR) spawn();
        for (const o of objs) {
            const z = o.at - dist + 1;
            if (o.done || z > 1) continue;
            o.done = true;
            const [sx, sy] = project(me.x, me.y, 1);
            if (o.kind === 'orb') {
                if (Math.hypot(me.x - o.x, me.y - o.y) > 0.2) continue;
                o.got = true;
                orbs++;
                burst(sx, sy, 6, [150, 240, 255]);
                if (orbs >= REFILL && shields < SHIELDS) { orbs = 0; shields++; Sfx.play('ready', { level: 0.8 }); } else { orbs = Math.min(orbs, REFILL); Sfx.play('orb', { x: pan(o.x), level: 1 + orbs * 0.06 }); }
            } else if (o.kind === 'rock') {
                const d = Math.hypot(me.x - o.x, me.y - o.y);
                if (d < o.r * 0.9 + HULL) { if (inv <= 0) o.got = true; hurt(sx, sy); } else if (d < o.r + 0.3) Sfx.play('whoosh', { x: pan(o.x - me.x), level: 0.6 });
            } else if (o.kind === 'gate') {
                if (Math.hypot(me.x - o.x, me.y - o.y) > o.r - HULL * 0.6) hurt(sx, sy); else Sfx.play('whoosh', { level: 0.9 });
            } else if (Math.abs(me.x * Math.cos(o.n) + me.y * Math.sin(o.n) - o.d) < 0.05 + HULL) hurt(sx, sy);
            else Sfx.play('whoosh', { level: 0.5 });
        }
        objs = objs.filter(o => !o.got && o.at - dist + 1 > NEAR);
    }

    function finish() {
        phase = 'over';
        $('run-far').textContent = far.toLocaleString('vi-VN');
        $('run-best').textContent = record ? T('Xa nhất từ trước tới giờ', 'Your farthest flight yet') : T(`Xa nhất: ${best.toLocaleString('vi-VN')}`, `Farthest: ${best.toLocaleString('en-US')}`);
        $('run-end').hidden = false;
    }

    // Đổi từ toạ độ trong hầm sang màn hình; hầm uốn lượn nên càng xa càng lệch
    function project(x, y, z) {
        const k = (z - 1) * (z - 1), s = F / z;
        return [width / 2 + (x - me.x * 0.55 + Math.sin(dist * 0.045) * 0.011 * k) * s, height / 2 + (y - me.y * 0.55 + Math.cos(dist * 0.033) * 0.008 * k) * s, s];
    }

    function frame(ctx, dt) {
        F = Math.min(width, height * 0.8);
        step(dt);
        const era = dist / 260, i = Math.floor(era), k = clamp01((era - i - 0.75) * 4), A = PALETTES[i % 4], B = PALETTES[(i + 1) % 4], light = mix(A[0], B[0], k), deep = mix(A[1], B[1], k);
        deepNow = deep;
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#020307';
        ctx.fillRect(0, 0, width, height);
        if (shake > 0.01) ctx.translate((Math.random() - 0.5) * 26 * shake, (Math.random() - 0.5) * 26 * shake);
        const [ex, ey] = project(0, 0, FAR * 0.8), glow = ctx.createRadialGradient(ex, ey, 0, ex, ey, Math.max(width, height) * 0.62);
        glow.addColorStop(0, 'rgba(255, 252, 244, 1)'); glow.addColorStop(0.025, rgba(light, 0.85)); glow.addColorStop(0.09, rgba(light, 0.3)); glow.addColorStop(0.3, rgba(deep, 0.10)); glow.addColorStop(0.7, rgba(deep, 0.02)); glow.addColorStop(1, rgba(deep, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(-20, -20, width + 40, height + 40);
        ctx.globalCompositeOperation = 'lighter';
        for (let n = Math.floor((dist + FAR) / 1.1); n * 1.1 > dist - 0.7; n--) {        // vòng plasma đứt đoạn trên vách hầm
            const z = n * 1.1 - dist + 1;
            if (z < NEAR + 0.05) break;
            const fog = Math.pow(clamp01(1 - z / FAR), 1.6), [x, y, s] = project(0, 0, z);
            const near = Math.min(1, (z - NEAR) * 1.2);
            for (let q = 0; q < 3; q++) {       // ba dải xoắn dần vào sâu, mỗi dải một lớp quầng và một lõi sáng
                const a = n * 0.30 + q * 2.094 + t * 0.25, b = a + 1.25 + (n * 7 + q) % 3 * 0.2;
                ctx.lineWidth = Math.min(46, 0.17 * s); ctx.strokeStyle = rgba(deep, fog * near * 0.20);
                ctx.beginPath(); ctx.arc(x, y, WALL * s, a, b); ctx.stroke();
                ctx.lineWidth = Math.min(5, 0.018 * s); ctx.strokeStyle = rgba(light, fog * near * (q ? 0.35 : 0.8));
                ctx.beginPath(); ctx.arc(x, y, WALL * s, a, b); ctx.stroke();
            }
        }
        for (const d of dust) {
            const fog = Math.pow(clamp01(1 - d.z / FAR), 1.3), x = Math.cos(d.a) * (WALL - d.k * 0.08), y = Math.sin(d.a) * (WALL - d.k * 0.08), [x0, y0] = project(x, y, d.z), [x1, y1] = project(x, y, d.z + 0.12 + speed * 0.045);
            ctx.strokeStyle = rgba(d.k > 0.8 ? [255, 255, 255] : d.k > 0.4 ? light : deep, fog * 0.75);
            ctx.lineWidth = Math.min(3.5, 0.7 + 1.1 / d.z);
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        const list = objs.filter(o => o.at - dist + 1 < FAR).sort((a, b) => b.at - a.at);
        for (const o of list) if (o.at - dist > 0) drawObj(ctx, o, light);
        if (phase === 'fly') drawShip(ctx);
        for (const o of list) if (o.at - dist <= 0) drawObj(ctx, o, light);
        ctx.globalCompositeOperation = 'lighter';
        for (const b of bits) { ctx.fillStyle = rgba(b.color, b.life); ctx.beginPath(); ctx.arc(b.x, b.y, b.r * b.life + 0.3, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
        if (red > 0.02) { const g = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.3, width / 2, height / 2, Math.max(width, height) * 0.7); g.addColorStop(0, 'rgba(255, 60, 20, 0)'); g.addColorStop(1, `rgba(255, 60, 20, ${red * 0.6})`); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); }
        const open = phase === 'fly' ? 1 - clamp01(t / 0.9) : 0;
        if (open > 0) { ctx.fillStyle = `rgba(2, 3, 7, ${open})`; ctx.fillRect(0, 0, width, height); }
        if (phase !== 'over') hud(ctx);
    }

    function drawObj(ctx, o, light) {
        const z = o.at - dist + 1, fog = Math.pow(clamp01(1 - z / FAR), 0.9) * (z < 1 ? clamp01((z - NEAR) / (1 - NEAR)) * 0.8 : 1);
        if (fog <= 0.01) return;
        const far = z - 1;
        ctx.save();
        ctx.globalAlpha = o.kind === 'rock' && z > 1 ? Math.min(1, fog * 1.8) : fog;     // đá phải đặc, không để vòng sáng lọt qua
        if (o.kind === 'rock') {
            const [x, y, s] = project(o.x + o.mx * far, o.y + o.my * far, z), r = o.r * s, [lx, ly] = project(0, 0, FAR * 0.8), a = Math.atan2(ly - y, lx - x);
            const g = ctx.createRadialGradient(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.1, x, y, r * 1.15), base = mix([196, 172, 156], [164, 178, 204], o.tint);
            g.addColorStop(0, rgba(mix(base, [255, 255, 255], 0.35), 1)); g.addColorStop(0.5, rgba(mix(base, [60, 50, 58], 0.35), 1)); g.addColorStop(1, rgba(mix([34, 27, 36], deepNow, 0.18), 1));
            ctx.fillStyle = g;
            ctx.translate(x, y);
            ctx.rotate(o.rot + o.spin * t);
            ctx.beginPath(); o.pts.forEach((d, i) => { const q = i / o.pts.length * Math.PI * 2; ctx.lineTo(Math.cos(q) * d * r, Math.sin(q) * d * r); }); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = rgba(light, 0.75); ctx.lineWidth = Math.min(2.5, 0.6 + r * 0.04); ctx.stroke();
            ctx.fillStyle = 'rgba(10, 8, 12, 0.35)';
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 2.2) * r * 0.42, Math.sin(i * 2.2) * r * 0.42, r * (0.10 + i * 0.05), 0, Math.PI * 2); ctx.fill(); }
        } else if (o.kind === 'gate') {
            const [x, y, s] = project(0, 0, z), [hx, hy] = project(o.x, o.y, z), R = WALL * s, r = o.r * s;
            ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.arc(hx, hy, r, 0, Math.PI * 2, true);
            ctx.fillStyle = 'rgba(255, 52, 72, 0.24)'; ctx.fill('evenodd');
            ctx.save(); ctx.clip('evenodd');
            ctx.strokeStyle = 'rgba(255, 110, 120, 0.4)'; ctx.lineWidth = Math.max(0.6, s * 0.007);
            ctx.beginPath(); for (let i = -7; i <= 7; i++) { const q = i / 6 * R + Math.sin(t * 2) * R * 0.03; ctx.moveTo(x + q, y - R); ctx.lineTo(x + q, y + R); ctx.moveTo(x - R, y + q); ctx.lineTo(x + R, y + q); } ctx.stroke();
            ctx.restore();
            ctx.globalCompositeOperation = 'lighter';
            for (const [w, a] of [[0.07, 0.3], [0.022, 1]]) { ctx.lineWidth = w * s; ctx.strokeStyle = `rgba(120, 255, 210, ${a})`; ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.stroke(); }
        } else if (o.kind === 'beam') {
            const n = o.n + o.spin * far, half = Math.sqrt(Math.max(0, WALL * WALL - o.d * o.d)), cx = Math.cos(n) * o.d, cy = Math.sin(n) * o.d, [x0, y0, s] = project(cx - Math.sin(n) * half, cy + Math.cos(n) * half, z), [x1, y1] = project(cx + Math.sin(n) * half, cy - Math.cos(n) * half, z);
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            for (const [w, c] of [[0.2, 'rgba(255, 40, 60, 0.2)'], [0.09, 'rgba(255, 70, 80, 0.6)'], [0.03, 'rgba(255, 240, 235, 1)']]) { ctx.lineWidth = w * s * (0.92 + 0.08 * Math.sin(t * 40)); ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#3a4252';
            for (const [x, y] of [[x0, y0], [x1, y1]]) { ctx.beginPath(); ctx.arc(x, y, 0.08 * s, 0, Math.PI * 2); ctx.fill(); }
        } else {
            const [x, y, s] = project(o.x, o.y, z), r = 0.13 * s * (1 + 0.12 * Math.sin(t * 8 + o.at)), g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.3, 'rgba(120, 232, 255, 0.85)'); g.addColorStop(1, 'rgba(60, 140, 255, 0)');
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    // Tàu nhìn từ phía sau, nghiêng cánh theo hướng né
    function drawShip(ctx) {
        const [x, y] = project(me.x, me.y, 1), r = F * 0.10, poly = (pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(p => ctx.lineTo(p[0] * r, p[1] * r)); ctx.closePath(); ctx.fill(); };
        ctx.save();
        ctx.translate(x, y);
        if (shields > 1 || inv > 0) {
            const a = inv > 0 ? 0.35 + 0.35 * Math.sin(t * 30) : 0.10, g = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.5);
            g.addColorStop(0, 'rgba(90, 200, 255, 0)'); g.addColorStop(0.85, `rgba(110, 220, 255, ${a})`); g.addColorStop(1, 'rgba(110, 220, 255, 0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.rotate(Math.max(-0.65, Math.min(0.65, me.vx * 0.32)));
        ctx.translate(0, me.vy * r * 0.05);
        for (const k of [-1, 1]) {
            poly([[0.2 * k, -0.06], [1.12 * k, 0.16], [1.2 * k, 0.02], [1.16 * k, 0.26], [0.2 * k, 0.16]], '#5f7288');
            poly([[1.12 * k, 0.16], [1.22 * k, -0.12], [1.16 * k, 0.26]], '#ff9d3b');
            poly([[0.14 * k, -0.12], [0.34 * k, -0.5], [0.3 * k, -0.04]], '#8b9aad');
        }
        const hull = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.34);
        hull.addColorStop(0, '#f4f8fc'); hull.addColorStop(0.5, '#aebccb'); hull.addColorStop(1, '#4b586a');
        ctx.fillStyle = hull; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.42, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7fe0ff'; ctx.beginPath(); ctx.ellipse(0, -r * 0.2, r * 0.16, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        for (const k of [-0.24, 0.24]) {
            const f = r * (0.22 + 0.05 * Math.random()), g = ctx.createRadialGradient(k * r, r * 0.06, 0, k * r, r * 0.06, f);
            g.addColorStop(0, 'rgba(255, 255, 255, 1)'); g.addColorStop(0.3, 'rgba(110, 215, 255, 0.85)'); g.addColorStop(1, 'rgba(40, 110, 255, 0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(k * r, r * 0.06, f, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    function hud(ctx) {
        const top = width < 640 ? 74 : 44;
        ctx.save();
        const shade = ctx.createRadialGradient(width / 2, top, 0, width / 2, top, 130);     // nền tối cho chữ dễ đọc
        shade.addColorStop(0, 'rgba(2, 3, 7, 0.75)'); shade.addColorStop(1, 'rgba(2, 3, 7, 0)');
        ctx.fillStyle = shade;
        ctx.fillRect(width / 2 - 130, 0, 260, top + 130);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 30px "Space Grotesk", sans-serif';
        ctx.fillText((phase === 'fly' ? Math.floor(dist) : far).toLocaleString('vi-VN'), width / 2, top);
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
        ctx.fillText(best ? T(`năm ánh sáng • xa nhất ${best.toLocaleString('vi-VN')}`, `light-years • farthest ${best.toLocaleString('en-US')}`) : T('năm ánh sáng', 'light-years'), width / 2, top + 16);
        for (let i = 0; i < SHIELDS; i++) {        // khiên
            ctx.fillStyle = i < shields ? '#7fe0ff' : 'rgba(255, 255, 255, 0.16)';
            ctx.beginPath(); ctx.roundRect ? ctx.roundRect(width / 2 - 47 + i * 32, top + 26, 28, 5, 2.5) : ctx.rect(width / 2 - 47 + i * 32, top + 26, 28, 5); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'; ctx.fillRect(width / 2 - 47, top + 36, 92, 2);
        ctx.fillStyle = 'rgba(150, 240, 255, 0.8)'; ctx.fillRect(width / 2 - 47, top + 36, 92 * orbs / REFILL, 2);
        ctx.restore();
    }

    return { start, close, back, again, press, point, frame, get active() { return active; }, get over() { return phase === 'over'; }, get info() { return { phase, dist, speed, shields, orbs, me, objs, best, F }; } };
})();
