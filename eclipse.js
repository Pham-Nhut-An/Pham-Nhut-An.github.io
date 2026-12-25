/* Trùm cuối: Nguyệt Thực, vầng trăng đen che mất mặt trời, một con mắt và bốn bàn tay đá bay quanh.
   Xuất hiện sau khi người xem thắng ba trận (WINS trong skirmish.js). Người xem điều khiển chim Lạc ánh sáng
   (dáng chim trên trống đồng Đông Sơn), sáu chim Lạc khác tự bay ra đánh cùng.
   Đòn của trùm đều báo trước: bàn tay nóng lên rồi đập, vệt mảnh rồi mới tới tia mắt, và chùm mảnh trăng bay toả ra.
   Đánh trúng lúc mắt vừa bắn xong (mắt mở to, màu vàng) thì mạnh gấp đôi.
   Tọa độ tính theo bán kính hành tinh, gốc là tâm hành tinh. Dùng chung nút điều khiển với duel.js.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Eclipse = (() => {
    const HP = 100, FEATHER = 0.62, FLOCK = 0.34, DIVE = 13, HURT = 13, GUARDED = 0.25;
    const COME = 4.2, DIE = 5.6, LEAVE = 3.0, IDLE = 30, SPEED = 1.9;
    const GOLD = [255, 208, 110], VIOLET = [176, 108, 255], ROSE = [255, 92, 140], SUN = [255, 236, 190];
    const FLOCK_RGB = [[255, 138, 120], [94, 234, 212], [150, 190, 255], [255, 170, 230], [190, 240, 130], [255, 190, 90]];

    let on = false, phase = 'come', t = 0, clock = 0, idle = 0, cool = 0, next = 0, turn = 0, power = 0, dive = -1, gaze = 0;
    let boss, me, birds = [], hands = [], darts = [], shards = [], beam = null, chips = [], leaving = -1, fell = false;

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;
    const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
    const pan = x => clamp(x / 2.5, -1, 1);

    const bird = (rgb, i) => ({ rgb, i, x: (i - 3) * 0.05, y: 0.1, u: 0, v: 0, s: 0, dir: 1, seed: i * 1.7, trail: [] });

    function start() {
        on = true;
        phase = 'come';
        t = idle = power = gaze = 0;
        leaving = dive = -1;
        next = 1.6; turn = 0; cool = 0; fell = false;
        boss = { x: 0, y: -0.3, r: 0.05, hp: HP, shown: HP, hurt: 0, open: 0 };
        me = Object.assign(bird(GOLD, 0), { hp: HP, shown: HP, up: 0, hurt: 0 });
        birds = FLOCK_RGB.map((rgb, i) => Object.assign(bird(rgb, i + 1), { cool: 1 + i * 0.4 }));
        hands = [0, 1, 2, 3].map(i => ({ i, x: 0, y: 0, s: 0, act: null }));
        darts = []; shards = []; chips = []; beam = null;
        Duel.controls.reset();
        Duel.controls.paint();
        Sfx.play('roar');
    }

    function stop() { if (on) { on = false; Duel.controls.paint(); } }
    function quit() { if (on && phase === 'fight') { phase = 'leave'; t = 0; Duel.controls.paint(); } }

    const hint = () => !on ? '' : phase === 'come' ? T('Nguyệt Thực đang che mất mặt trời…', 'The Eclipse is swallowing the sun…')
        : phase === 'fight' ? power >= 100 ? T('Đầy năng lượng! Gọi cả đàn lao vào', 'Fully charged! Call the whole flock') + (window.matchMedia('(pointer: coarse)').matches ? '' : ' (E)')
            : T('Bạn là chim Lạc vàng • Mắt vàng: đánh x2', 'You are the golden bird • Gold eye: x2 damage')
        : phase === 'die' ? T('Mặt trời trở lại…', 'The sun returns…') : T('Đàn chim bay về Battleworld…', 'The flock returns to Battleworld…');

    // Chỗ đứng của trùm: màn hình rộng thì ở bên phải, điện thoại dọc thì ở phía trên hành tinh
    function home(b) {
        const wide = b.x1 > 2.1;
        return wide ? { x: Math.min(1.95, b.x1 - 0.75), y: -0.12, r: 0.62 } : { x: 0, y: Math.max(-1.18, b.y0 + 0.42), r: Math.min(0.46, b.x1 * 0.4) };
    }

    function wound(amount, x, y, rgb) {
        if (phase !== 'fight') return;
        boss.hp = Math.max(0, boss.hp - amount * (gaze > 0 ? 2 : 1));
        boss.hurt = Math.min(1, boss.hurt + amount * 0.25);
        Skirmish.burst(x, y, rgb, 5, 0.5);
        if (boss.hp > 0) return;
        phase = 'die';
        t = 0;
        beam = null; shards = [];
        Skirmish.jolt(10);
        Sfx.play('roar', { level: 0.8 });
        Sfx.play('crack');
        Duel.controls.paint();
    }

    function charge(n) {
        const full = power >= 100;
        power = Math.min(100, power + n);
        if (!full && power >= 100) { Sfx.play('ready'); updatePlanetHUD(false); }
    }

    function bite(amount) {
        if (phase !== 'fight' || me.hurt > 0.55 || dive >= 0) return;
        const saved = me.up > 0.5;
        me.hp = Math.max(0, me.hp - amount * (saved ? GUARDED : 1));
        me.hurt = saved ? 0.4 : 1;
        charge(saved ? 12 : 5);
        Skirmish.burst(me.x, me.y, saved ? GOLD : ROSE, 18, 0.8);
        Skirmish.jolt(saved ? 2 : 6);
        Sfx.play(saved ? 'guard' : 'hit', { x: pan(me.x) });
        if (!me.hp) { fell = true; phase = 'leave'; t = 0; Duel.controls.paint(); }
    }

    function strike() {
        const kind = ['hand', 'beam', 'hand', 'moons'][turn++ % 4], rage = 1 - boss.hp / HP;
        next = mix(2.3, 1.45, rage);
        if (kind === 'hand') {
            const free = hands.filter(h => !h.act).slice(0, rage > 0.5 ? 2 : 1);
            free.forEach((h, i) => { h.act = { t: -i * 0.35, x: 0, y: 0, hit: false, aimed: false }; });
        } else if (kind === 'beam') {
            beam = { t: 0, a: Math.atan2(me.y - boss.y, me.x - boss.x), fired: false };
            Sfx.play('charge', { x: pan(boss.x), level: 0.6 });
            next += 1.1;
        } else {
            const n = 11;
            for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2 + clock; shards.push({ x: boss.x + Math.cos(q) * boss.r, y: boss.y + Math.sin(q) * boss.r, u: Math.cos(q) * 0.62, v: Math.sin(q) * 0.62, q }); }
            Sfx.play('swing', { x: pan(boss.x) });
        }
    }

    function fly(f, x, y, speed, dt, grip = 5) {
        const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy) || 1, s = Math.min(speed, d * 6), k = 1 - Math.exp(-grip * dt);
        f.u += (dx / d * s - f.u) * k;
        f.v += (dy / d * s - f.v) * k;
        f.x += f.u * dt;
        f.y += f.v * dt;
        if (Math.abs(f.u) > 0.12) f.dir = f.u > 0 ? 1 : -1;
    }

    const shoot = (f, power) => darts.push({ x: f.x, y: f.y, rgb: f.rgb, power, t: 0, ox: (Math.random() - 0.5) * boss.r, oy: (Math.random() - 0.5) * boss.r, bend: (Math.random() - 0.5) * 2 });

    function fight(dt, b) {
        const { input } = Duel.controls, go = Duel.controls.heading(me, SPEED);
        const guarding = go.guard, k = 1 - Math.exp(-7 * dt);
        me.u += (go.x - me.u) * k;
        me.v += (go.y - me.v) * k;
        me.x = clamp(me.x + me.u * dt, b.x0, b.x1);
        me.y = clamp(me.y + me.v * dt, b.y0, b.y1);
        me.dir = boss.x >= me.x ? 1 : -1;
        me.up = clamp(me.up + (guarding ? dt : -dt) * 8, 0, 1);
        idle = go.busy ? 0 : idle + dt;
        cool -= dt;
        if (go.hit && !guarding && cool <= 0 && dive < 0) { cool = 0.17; shoot(me, FEATHER); charge(1.15); Sfx.play('feather', { x: pan(me.x) }); }
        if (input.ult && power >= 100 && dive < 0) { dive = 0; power = 0; updatePlanetHUD(false); Sfx.play('gather'); Sfx.play('bird'); }
        input.ult = false;
        // Trùm và bàn tay
        gaze = Math.max(0, gaze - dt);
        if ((next -= dt) <= 0 && !beam && dive < 0) strike();
        for (const h of hands) {
            if (!h.act) continue;
            const a = h.act;
            a.t += dt;
            if (a.t < 0) continue;
            if (!a.aimed && a.t > 0.62) { a.aimed = true; a.x = me.x; a.y = me.y; a.fx = h.x; a.fy = h.y; Sfx.play('swing', { x: pan(h.x) }); }
            if (a.aimed && !a.hit && a.t > 0.92) {
                a.hit = true;
                Skirmish.burst(a.x, a.y, VIOLET, 20, 0.9);
                Skirmish.ring(a.x, a.y, VIOLET, 0.4);
                Skirmish.jolt(4);
                Sfx.play('hit', { x: pan(a.x), level: 0.8 });
                if (Math.hypot(me.x - a.x, me.y - a.y) < 0.27) bite(HURT);
            }
            if (a.t > 2) h.act = null;
        }
        if (beam) {
            beam.t += dt;
            if (beam.t < 0.75) { const to = Math.atan2(me.y - boss.y, me.x - boss.x); beam.a += Math.atan2(Math.sin(to - beam.a), Math.cos(to - beam.a)) * Math.min(1, dt * 6); }
            if (beam.t > 1.15 && !beam.fired) { beam.fired = true; Sfx.play('ray', { x: pan(boss.x) }); Skirmish.jolt(6); }
            if (beam.fired && beam.t < 1.75) {
                const dx = me.x - boss.x, dy = me.y - boss.y, along = dx * Math.cos(beam.a) + dy * Math.sin(beam.a), off = Math.abs(-dx * Math.sin(beam.a) + dy * Math.cos(beam.a));
                if (along > 0 && off < 0.16) bite(HURT);
            }
            if (beam.t > 1.95) { beam = null; gaze = 2.4; }
        }
        for (const s of shards) { s.x += s.u * dt; s.y += s.v * dt; if (Math.hypot(me.x - s.x, me.y - s.y) < 0.12) { s.gone = true; bite(HURT * 0.6); } }
        shards = shards.filter(s => !s.gone && Math.abs(s.x) < 5 && Math.abs(s.y) < 5);
        // Cả đàn lao xuyên qua trùm
        if (dive >= 0) {
            const before = dive;
            dive += dt;
            if (before < 0.95 && dive >= 0.95) {
                Skirmish.jolt(18);
                Skirmish.ring(boss.x, boss.y, GOLD, 1.3);
                Skirmish.burst(boss.x, boss.y, GOLD, 60, 1.8);
                Sfx.play('blast', { x: pan(boss.x) });
                wound(DIVE, boss.x, boss.y, GOLD);
            }
            if (dive > 1.7) dive = -1;
        }
        if (idle > IDLE) quit();
    }

    // Trả về true khi đã xong hẳn
    function step(dt) {
        if (activePanel !== 'home') return false;
        dt = Math.min(dt, 0.05);
        const slow = phase === 'die' && t < 1.6 ? 0.35 : dive >= 0 && dive < 0.8 ? 0.55 : 1;
        clock += dt;
        t += dt;
        const b = Duel.controls.bounds(), at = home(b), come = smooth(0.4, COME - 0.4, t);
        const out = phase === 'leave' ? 1 - smooth(0.2, LEAVE - 0.4, t) : phase === 'die' ? 1 : 1, up = phase === 'come' ? come : 1;
        const sway = Math.sin(clock * 0.8) * 0.06;
        const fx = mix(at.x * 0.3, at.x, up), fy = mix(-0.35, at.y, up);
        boss.x = mix(at.x * 1.6, fx, out) + sway;
        boss.y = fy - (1 - out) * 0.8 + Math.sin(clock * 1.3) * 0.04;
        boss.r = at.r * mix(0.1, 1, up) * mix(0.3, 1, out);
        boss.hurt = Math.max(0, boss.hurt - dt * 3);
        boss.open += ((gaze > 0 ? 1 : beam ? 0.75 : 0.45) - boss.open) * Math.min(1, dt * 6);
        boss.shown += (boss.hp - boss.shown) * Math.min(1, dt * 4);
        me.shown += (me.hp - me.shown) * Math.min(1, dt * 5);
        me.hurt = Math.max(0, me.hurt - dt * 1.5);
        for (const h of hands) {
            const q = clock * 0.55 + h.i * Math.PI / 2, a = h.act, ox = boss.x + Math.cos(q) * boss.r * 1.65, oy = boss.y + Math.sin(q) * boss.r * 1.25;
            const lunge = a && a.aimed ? smooth(0.62, 0.92, a.t) * (1 - smooth(1.15, 2, a.t)) : 0;
            h.x = mix(ox, a ? a.x : 0, lunge);
            h.y = mix(oy, a ? a.y : 0, lunge) - (a && !a.aimed && a.t > 0 ? smooth(0, 0.5, a.t) * 0.18 : 0);
            h.s = boss.r * 0.42;
            h.q = lunge > 0.05 ? Math.atan2((a.y - oy), (a.x - ox)) : Math.atan2(h.y - boss.y, h.x - boss.x);
            h.hot = a ? smooth(0, 0.5, a.t) * (1 - smooth(1.1, 1.6, a.t)) : 0;
        }
        if (phase === 'come') {
            // Đàn chim bay vút ra từ hành tinh
            const k = smooth(1.6, COME, t), side = b.x1 > 2.1 ? -1 : 0;
            [me, ...birds].forEach((f, i) => {
                const q = i / 7 * Math.PI * 2 + clock * 1.4;
                f.s = smooth(1.6 + i * 0.12, 2.6 + i * 0.12, t);
                fly(f, i ? Math.cos(q) * 1.25 * k + side * 0.3 : side * 1.35 * k, i ? Math.sin(q) * 0.75 * k : 0.55 * k, 2.4, dt);
            });
            if (t - dt < 1.7 && t >= 1.7) { Sfx.play('bird'); for (const f of [me, ...birds]) Skirmish.burst(0, 0.1, f.rgb, 6, 0.8); }
            if (t >= COME) { phase = 'fight'; t = 0; Duel.controls.paint(); }
        } else if (phase === 'fight') fight(dt, b);
        else if (phase === 'die') {
            const d = dt * slow;
            if (t < 1.6 && Math.random() < 0.3) { const q = Math.random() * 7, r = Math.random() * boss.r; Skirmish.burst(boss.x + Math.cos(q) * r, boss.y + Math.sin(q) * r, SUN, 6, 0.6); }
            if (t - dt < 1.7 && t >= 1.7) {
                Skirmish.jolt(26);
                Skirmish.ring(boss.x, boss.y, SUN, 2.6);
                Skirmish.ring(boss.x, boss.y, VIOLET, 1.6);
                Skirmish.burst(boss.x, boss.y, SUN, 90, 2.6);
                Skirmish.burst(boss.x, boss.y, VIOLET, 60, 1.8);
                Sfx.play('blast', { x: pan(boss.x) });
                chips = Array.from({ length: 26 }, (_, i) => { const q = i * 2.4, v = 0.4 + Math.random() * 1.5; return { x: boss.x + Math.cos(q) * boss.r * 0.5, y: boss.y + Math.sin(q) * boss.r * 0.5, u: Math.cos(q) * v, v: Math.sin(q) * v, s: 0.03 + Math.random() * 0.1, q, w: (Math.random() - 0.5) * 6, k: 3 + i % 4 }; });
            }
            for (const p of chips) { p.x += p.u * d; p.y += p.v * d; p.q += p.w * d; }
        }
        if (phase === 'die' || phase === 'leave') {
            // Bay một vòng quanh hành tinh rồi về
            const from = phase === 'die' ? 2.2 : 0, len = phase === 'die' ? DIE - 2.2 : LEAVE, k = clamp((t - from) / len, 0, 1);
            [me, ...birds].forEach((f, i) => {
                const drop = fell && !i, q = i / 7 * Math.PI * 2 + k * 5, r = mix(1.3, 0.25, smooth(0.45, 0.95, k));
                if (t >= from) fly(f, drop ? 0 : Math.cos(q) * r, drop ? 0.2 : Math.sin(q) * r * 0.75, drop ? 1.2 : 3, dt, 6);
                f.s = 1 - smooth(0.78, 0.98, k);
                if (k > 0.97 && !f.home) { f.home = true; Skirmish.burst(f.x, f.y, f.rgb, 10, 0.4); }
            });
        } else if (phase === 'fight') birds.forEach((f, i) => {
            if (dive >= 0) {
                const q = i / 6 * Math.PI * 2, past = smooth(0.85, 1.3, dive);
                fly(f, boss.x + Math.cos(q) * mix(1.1, -0.9, past), boss.y + Math.sin(q) * mix(0.9, -0.8, past), 5.5, dt, 12);
                return;
            }
            const q = i / 6 * Math.PI * 2 + clock * 0.7, r = boss.r + 0.5 + 0.12 * Math.sin(clock * 2 + i);
            fly(f, clamp(boss.x + Math.cos(q) * r, b.x0, b.x1), clamp(boss.y + Math.sin(q) * r * 0.9, b.y0, b.y1), 1.5, dt);
            if ((f.cool -= dt) < 0) { f.cool = 1.7 + Math.random(); shoot(f, FLOCK); }
        });
        for (const p of darts) {
            p.t += dt;
            const dx = boss.x + p.ox - p.x, dy = boss.y + p.oy - p.y, d = Math.hypot(dx, dy) || 1, v = 3.4 * dt, side = p.bend * Math.exp(-p.t * 4);
            p.px = p.x; p.py = p.y;
            p.x += (dx / d - dy / d * side) * v;
            p.y += (dy / d + dx / d * side) * v;
            if (d < 0.09 || p.t > 2) { p.gone = true; wound(p.power, p.x, p.y, p.rgb); }
        }
        darts = darts.filter(p => !p.gone);
        for (const f of [me, ...birds]) { f.trail.push([f.x, f.y]); if (f.trail.length > 14) f.trail.shift(); }
        return (phase === 'die' && t >= DIE) || (phase === 'leave' && t >= LEAVE);
    }

    // ---------------------------------------------------------------- vẽ
    // Chim Lạc: mỏ dài, mào dài, đuôi xoè ba lông, cánh có vạch như hoa văn trống đồng
    function drawBird(c, f, size) {
        if (f.s < 0.02) return;
        const flap = Math.sin(clock * 11 + f.seed), tilt = clamp(f.v * 0.35, -0.6, 0.6);
        c.globalCompositeOperation = 'lighter';
        for (let i = 1; i < f.trail.length; i++) {
            const k = i / f.trail.length;
            c.strokeStyle = rgba(f.rgb, k * k * 0.4 * f.s); c.lineWidth = size * 0.5 * k;
            c.beginPath(); c.moveTo(...f.trail[i - 1]); c.lineTo(...f.trail[i]); c.stroke();
        }
        c.save();
        c.translate(f.x, f.y);
        c.scale(f.dir * size * f.s, size * f.s);
        c.rotate(tilt);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 2.1);
        g.addColorStop(0, rgba(f.rgb, 0.45)); g.addColorStop(1, rgba(f.rgb, 0));
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, 2.1, 0, Math.PI * 2); c.fill();
        c.globalCompositeOperation = 'source-over';
        const light = f.rgb.map(v => Math.round(mix(v, 255, 0.55)));
        c.lineCap = 'round';
        for (const q of [-0.22, 0, 0.22]) {     // đuôi
            c.strokeStyle = rgba(f.rgb, 0.95); c.lineWidth = 0.13;
            c.beginPath(); c.moveTo(-0.55, 0); c.quadraticCurveTo(-1.1, q * 1.6 + flap * 0.05, -1.75, q * 3 + flap * 0.12); c.stroke();
            c.fillStyle = rgba(light, 1); c.beginPath(); c.arc(-1.75, q * 3 + flap * 0.12, 0.10, 0, Math.PI * 2); c.fill();
        }
        const wing = back => {
            c.fillStyle = rgba(back ? f.rgb.map(v => Math.round(v * 0.55)) : f.rgb, 1);
            const h = -1.25 * flap * (back ? 0.8 : 1);
            c.beginPath(); c.moveTo(0.28, -0.05); c.quadraticCurveTo(0.2, h * 0.9, -0.55, h * 1.15); c.quadraticCurveTo(-0.45, h * 0.35, -0.5, 0.05); c.fill();
            if (back) return;
            c.strokeStyle = rgba(light, 0.9); c.lineWidth = 0.05;
            for (const k of [0.3, 0.55, 0.8]) { c.beginPath(); c.moveTo(0.16 - k * 0.2, h * k * 0.75); c.lineTo(-0.44, h * (k * 0.85 + 0.1)); c.stroke(); }
        };
        wing(true);
        c.fillStyle = rgba(light, 1);            // mình, cổ, mỏ
        c.beginPath(); c.moveTo(-0.65, 0); c.quadraticCurveTo(0, -0.34, 0.62, -0.26); c.lineTo(1.5, -0.12); c.lineTo(0.66, -0.02); c.quadraticCurveTo(0, 0.34, -0.65, 0); c.fill();
        c.strokeStyle = rgba(f.rgb, 1); c.lineWidth = 0.09;
        c.beginPath(); c.moveTo(0.62, -0.24); c.quadraticCurveTo(0.2, -0.62, -0.35, -0.56); c.stroke();   // mào
        c.fillStyle = '#1b1020'; c.beginPath(); c.arc(0.66, -0.15, 0.05, 0, Math.PI * 2); c.fill();
        wing(false);
        c.restore();
    }

    function drawHand(c, h, orb) {
        c.globalCompositeOperation = 'lighter';
        if (h.hot > 0.02) orb(c, h.x, h.y, h.s * 1.9, VIOLET, h.hot * 0.9);
        c.globalCompositeOperation = 'source-over';
        c.save();
        c.translate(h.x, h.y);
        c.rotate(h.q);
        c.scale(h.s, h.s);
        c.fillStyle = '#2a2436'; c.strokeStyle = rgba(VIOLET, 0.55 + h.hot * 0.45); c.lineWidth = 0.05;
        const slab = (x, y, w, l, q) => { c.save(); c.translate(x, y); c.rotate(q); c.beginPath(); c.roundRect(0, -w / 2, l, w, 0.08); c.fill(); c.stroke(); c.restore(); };
        const curl = 1 - h.hot * 0.5;
        slab(-0.45, 0, 0.85, 0.7, 0);
        [-0.33, -0.11, 0.11, 0.33].forEach((y, i) => { slab(0.3, y, 0.19, 0.42, y * 0.5 * curl); slab(0.72, y * (1 + 0.35 * curl), 0.16, 0.3, y * 0.9 * curl + 0.05 * Math.sin(clock * 3 + i)); });
        slab(-0.15, 0.42, 0.2, 0.52, 0.8);
        c.fillStyle = rgba(VIOLET, 0.5 + h.hot * 0.5);
        c.beginPath(); c.arc(-0.1, 0, 0.13, 0, Math.PI * 2); c.fill();
        c.restore();
    }

    function drawBoss(c, orb) {
        const { x, y, r } = boss, dying = phase === 'die' ? smooth(0, 1.7, t) : 0;
        if (phase === 'die' && t > 1.7) {
            const fade = 1 - smooth(3, DIE - 0.6, t), flash = 1 - smooth(1.7, 2.9, t);
            c.globalCompositeOperation = 'lighter';
            orb(c, x, y, r * (1.5 + (t - 1.7) * 2.2), SUN, flash);
            c.globalCompositeOperation = 'source-over';
            for (const p of chips) {
                c.save(); c.translate(p.x, p.y); c.rotate(p.q);
                c.fillStyle = `rgba(42, 34, 56, ${fade})`; c.strokeStyle = rgba(SUN, fade); c.lineWidth = 0.008;
                c.beginPath(); for (let i = 0; i < p.k; i++) { const q = i / p.k * Math.PI * 2; c.lineTo(Math.cos(q) * p.s, Math.sin(q) * p.s * 0.8); } c.closePath(); c.fill(); c.stroke();
                c.restore();
            }
            return;
        }
        // Quầng sáng của mặt trời bị che
        c.globalCompositeOperation = 'lighter';
        const halo = c.createRadialGradient(x, y, r * 0.92, x, y, r * 1.75);
        halo.addColorStop(0, rgba([255, 214, 190], 0.95)); halo.addColorStop(0.12, rgba(ROSE, 0.6)); halo.addColorStop(0.45, rgba(VIOLET, 0.22)); halo.addColorStop(1, rgba(VIOLET, 0));
        c.fillStyle = halo;
        c.beginPath(); c.arc(x, y, r * 1.75, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 18; i++) {
            const q = i / 18 * Math.PI * 2 + clock * 0.06, l = r * (1.16 + 0.24 * Math.sin(clock * 1.7 + i * 2.3));
            c.strokeStyle = rgba([255, 190, 180], 0.4); c.lineWidth = r * 0.035;
            c.beginPath(); c.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r); c.lineTo(x + Math.cos(q + 0.06) * l, y + Math.sin(q + 0.06) * l); c.stroke();
        }
        c.globalCompositeOperation = 'source-over';
        const body = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        body.addColorStop(0, '#2b2438'); body.addColorStop(0.6, '#15111f'); body.addColorStop(1, '#07060c');
        c.fillStyle = body;
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
        c.save();
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
        c.translate(x, y); c.scale(r, r);
        for (const [a, d, s] of [[0.5, 0.68, 0.16], [2.2, 0.72, 0.12], [3.7, 0.66, 0.19], [5.1, 0.74, 0.13], [1.3, 0.8, 0.1], [4.4, 0.82, 0.09]]) {
            c.fillStyle = 'rgba(0, 0, 0, 0.45)'; c.strokeStyle = 'rgba(150, 120, 190, 0.28)'; c.lineWidth = 0.02;
            c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, Math.PI * 2); c.fill(); c.stroke();
        }
        // Vết nứt lan dần theo lượng máu đã mất
        const hurt = Math.max(1 - boss.shown / HP, dying);
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
            const grow = clamp(hurt * 1.5 - i * 0.07, 0, 1), q = i * 2.399;
            if (!grow) continue;
            c.strokeStyle = rgba(dying ? SUN : ROSE, 0.5 + dying * 0.5); c.lineWidth = 0.016 + dying * 0.05;
            c.beginPath(); c.moveTo(Math.cos(q), Math.sin(q));
            for (let j = 1; j <= 4; j++) { const e = 1 - j / 4 * 0.75 * grow, w = q + Math.sin(i * 3 + j * 2.1) * 0.22; c.lineTo(Math.cos(w) * e, Math.sin(w) * e); }
            c.stroke();
        }
        // Con mắt dọc
        const open = boss.open * (dying ? 1.3 : 1), look = Math.atan2(me.y - y, me.x - x), iris = gaze > 0 ? GOLD : ROSE;
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#f3e6ff';
        c.beginPath(); c.moveTo(0, -0.52); c.quadraticCurveTo(0.55 * open, 0, 0, 0.52); c.quadraticCurveTo(-0.55 * open, 0, 0, -0.52); c.fill();
        c.save(); c.clip();
        const ix = Math.cos(look) * 0.07, iy = Math.sin(look) * 0.13;
        c.fillStyle = rgba(iris, 1); c.beginPath(); c.arc(ix, iy, 0.19, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#12081a'; c.beginPath(); c.ellipse(ix, iy, 0.045, 0.15, 0, 0, Math.PI * 2); c.fill();
        c.restore();
        c.globalCompositeOperation = 'lighter';
        orb(c, ix, iy, 0.55, iris, 0.25 + (gaze > 0 ? 0.35 : 0) + (beam ? 0.4 * smooth(0, 1.1, beam.t) : 0) + dying * 0.4);
        if (boss.hurt > 0.02) { c.fillStyle = rgba(SUN, boss.hurt * 0.3); c.fillRect(-1, -1, 2, 2); }
        c.restore();
    }

    function drawBeam(c, orb) {
        if (!beam) return;
        const dx = Math.cos(beam.a), dy = Math.sin(beam.a), far = 7, fired = beam.t > 1.15;
        const live = fired ? 1 - smooth(1.6, 1.95, beam.t) : 0.35 + 0.35 * Math.sin(clock * 30), w = fired ? 0.20 * live : 0.008;
        for (const [m, a, col] of [[1.9, 0.25, VIOLET], [1, 0.6, ROSE], [0.4, 1, [255, 240, 250]]]) {
            c.strokeStyle = rgba(col, a * live); c.lineWidth = w * m;
            c.beginPath(); c.moveTo(boss.x, boss.y); c.lineTo(boss.x + dx * far, boss.y + dy * far); c.stroke();
        }
        if (fired) orb(c, boss.x, boss.y, 0.4, ROSE, live);
    }

    function bar(o, x, y, w, k, shown, rgb, name) {
        const c = o.ctx;
        c.fillStyle = 'rgba(0, 0, 0, 0.6)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 8);
        c.fillStyle = 'rgba(255, 255, 255, 0.7)'; c.fillRect(x - w / 2, y, w * shown / HP, 6);
        c.fillStyle = rgba(rgb, 1); c.fillRect(x - w / 2, y, w * k / HP, 6);
        c.font = '600 11px "JetBrains Mono", monospace'; c.textAlign = 'center';
        c.shadowColor = '#000'; c.shadowBlur = 6; c.fillStyle = '#fff'; c.fillText(name, x, y - 7); c.shadowBlur = 0;
    }

    function draw(o, PR, pen) {
        if (!on) return;
        const c = o.ctx, night = phase === 'come' ? smooth(0.2, 2.6, t) : phase === 'die' ? 1 - smooth(1.6, 2.4, t) : phase === 'leave' ? 1 - smooth(0.6, LEAVE - 0.6, t) : 1;
        c.fillStyle = `rgba(10, 4, 24, ${0.5 * night})`;
        c.fillRect(0, 0, o.width, o.height);
        c.save();
        c.translate(o.cx, o.cy);
        c.scale(PR, PR);
        c.lineCap = c.lineJoin = 'round';
        const gone = phase === 'leave' ? 1 - smooth(1.4, LEAVE - 0.3, t) : phase === 'come' ? smooth(0, 1, t) : 1;
        c.save();
        c.globalAlpha *= gone;
        if (phase === 'come' && t < 2) { c.beginPath(); c.rect(-20, -20, 40, 40); c.arc(0, 0, 1, 0, Math.PI * 2, true); c.clip('evenodd'); }   // nhô lên từ sau hành tinh
        drawBoss(c, pen.orb);
        if (phase !== 'die' || t < 1.7) for (const h of hands) drawHand(c, h, pen.orb);
        c.restore();
        c.globalCompositeOperation = 'lighter';
        if (phase === 'fight') drawBeam(c, pen.orb);
        for (const s of shards) {
            pen.orb(c, s.x, s.y, 0.15, VIOLET, 0.6);
            c.save(); c.translate(s.x, s.y); c.rotate(s.q + clock * 2);
            c.fillStyle = 'rgba(236, 220, 255, 0.95)';
            c.beginPath(); c.arc(0, 0, 0.065, -1.3, 1.3); c.quadraticCurveTo(0.045, 0, 0.017, -0.063); c.fill();
            c.restore();
        }
        for (const p of darts) {
            c.strokeStyle = rgba(p.rgb, 0.95); c.lineWidth = 0.022;
            c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - (p.x - (p.px ?? p.x)) * 2.4, p.y - (p.y - (p.py ?? p.y)) * 2.4); c.stroke();
        }
        if (dive >= 0) pen.orb(c, boss.x, boss.y, boss.r * 2.6 * smooth(0.4, 1, dive), GOLD, 0.7 * (1 - smooth(1, 1.7, dive)));
        for (const f of birds) drawBird(c, f, 0.062);
        drawBird(c, me, 0.105);
        c.globalCompositeOperation = 'lighter';
        if (me.up > 0.05) for (const r of [0.2, 0.235]) { c.strokeStyle = rgba(GOLD, me.up * 0.9); c.lineWidth = 0.012; c.beginPath(); c.arc(me.x, me.y, r, 0, Math.PI * 2); c.stroke(); }
        if (me.hurt > 0.02) pen.orb(c, me.x, me.y, 0.24, [255, 70, 60], me.hurt * 0.6);
        c.restore();
        if (phase !== 'fight') return;
        const w = Math.min(320, o.width * 0.62), x = clamp(o.cx + boss.x * PR, w / 2 + 12, o.width - w / 2 - 12);
        bar(o, x, Math.max(o.width < 1280 ? 146 : 104, o.cy + (boss.y - boss.r * 1.75) * PR), w, boss.hp, boss.shown, gaze > 0 ? GOLD : ROSE, T('NGUYỆT THỰC', 'THE ECLIPSE'));
        const mx = clamp(o.cx + me.x * PR, 46, o.width - 46), my = o.cy + (me.y - 0.27) * PR;
        bar(o, mx, my, 74, me.hp, me.shown, GOLD, T('BẠN', 'YOU'));
        Duel.controls.meter(c, mx, my + 9, 74, power / 100);
    }

    return {
        start, stop, step, draw, hint, quit,
        get active() { return on; },
        get playing() { return on && phase === 'fight'; },
        get ready() { return power >= 100; },
        get state() { return { boss, me, phase, t, gaze, beam, hands, shards, get power() { return power; }, set power(v) { power = v; } }; }
    };
})();
