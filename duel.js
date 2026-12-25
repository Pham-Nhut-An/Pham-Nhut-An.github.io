/* Người xem điều khiển một nhân vật trong trận đánh trên Battleworld, nhân vật kia do máy đánh.
   Bấm vào nhân vật nào thì Skirmish gọi Duel.start với nhân vật đó.
   Máy tính: bay theo chuột hoặc WASD, bấm chuột hoặc Space để đánh, chuột phải hoặc Shift để đỡ, Esc để thôi.
   Điện thoại: kéo ngón tay để bay, giữ hai nút Đánh và Đỡ.
   Đánh trúng và đỡ được thì đầy thanh năng lượng, đầy rồi bấm E (hoặc nút Tuyệt chiêu) để tung chiêu, xem finisher.js.
   Máy cũng có thanh năng lượng: lúc nó gồng thì hiện vòng nhắm bám theo người chơi, vòng khoá lại rồi mới nổ, bay ra khỏi vòng là né được, đỡ thì nhẹ hơn.
   Tọa độ tính theo bán kính hành tinh, gốc là tâm hành tinh.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Duel = (() => {
    const HP = 100, MY_DAMAGE = 8, FOE_DAMAGE = 10, CLOSE_BONUS = 1.5, GUARDED = 0.2;
    const STRIKE = 0.7, IMPACT = 0.35, REST = 0.22;      // một đòn dài 0.7 giây, chạm đích ở 0.35
    const RANGE = 1.25, HIT = 0.19, SPEED = 1.9, FOE_SPEED = 1.3, WINDUP = 0.42;
    const IDLE = 25, END = 2.6, QUIT = 1.6;
    const GAIN = 17, GAIN_GUARD = 14, GAIN_HURT = 6;     // năng lượng (trên 100) mỗi lần đánh trúng, đỡ được, bị trúng
    const FOE_GAIN = 15, FOE_GAIN_GUARD = 10, FOE_GAIN_HURT = 9;
    const FOE_ULT = 2.4, FOE_GATHER = 1.05, FOE_ULT_DAMAGE = 26, BLAST = 0.4;   // máy: gồng, khoá vòng nhắm rồi nổ trong bán kính BLAST
    const ULT = 1.9, ULT_DAMAGE = 24, GATHER = 0.6;      // tuyệt chiêu: gồng 0.6 giây rồi tung

    let on = false, me = null, foe = null, all = [], fx = null, view = null;
    let ending = -1, winner = null, idle = 0;
    let power = 0, ult = -1;                             // ult: giây kể từ lúc bấm tuyệt chiêu, -1 là không
    let foePower = 0, rage = -1, aim = { x: 0, y: 0 };   // phần của máy: rage giống ult, aim là tâm vòng nhắm
    let think = 0, orbit = 0, orbitDir = 1, dodge = 0, block = 0;
    const input = { keys: new Set(), mouse: null, finger: null, byKeys: false, hit: false, guard: false, ult: false };

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;
    const touch = () => window.matchMedia('(pointer: coarse)').matches;
    const el = id => document.getElementById(id);

    function start(pair, index, frame, effects) {
        view = frame;
        fx = effects;
        all = pair;
        me = pair[index];
        foe = pair[1 - index];
        for (const f of pair) Object.assign(f, { hp: HP, shown: HP, u: 0, v: 0, act: null, cool: 0.4, up: 0, wind: 0, hurt: 0, landed: false, from: null });
        foe.cool = 1.6;
        ending = -1; winner = null; idle = 0; dodge = block = 0; think = 0; power = foePower = 0; ult = rage = -1;
        orbit = Math.atan2(foe.y - me.y, foe.x - me.x);
        clearInput();
        on = true;
        if (document.activeElement) document.activeElement.blur();
        paint();
    }

    function clearInput() {
        input.keys.clear();
        Object.assign(input, { mouse: null, finger: null, byKeys: false, hit: false, guard: false, ult: false });
    }

    function stop() {
        if (!on) return;
        on = false;
        paint();
    }

    function finish(who) {
        ending = 0;
        ult = rage = -1;
        winner = who;
        for (const f of all) { f.act = null; f.wind = 0; f.up = 0; f.from = null; }
        paint();
    }

    function paint() {
        document.body.classList.toggle('dueling', on || Eclipse.active);
        el('duel-ui').classList.toggle('done', !fighting());
        updatePlanetHUD(false);
    }

    const hint = () => {
        if (!on) return '';
        if (rage >= 0 && ending < 0) return T('Đối thủ tung tuyệt chiêu! Bay ra khỏi vòng hoặc đỡ', 'Finisher incoming! Leave the circle or guard');
        if (power >= 100 && ending < 0) return touch() ? T('Đầy năng lượng! Bấm nút Tuyệt chiêu', 'Fully charged! Tap Finisher') : T('Đầy năng lượng! Bấm E để tung tuyệt chiêu', 'Fully charged! Press E for the finisher');
        if (ending >= 0) return T('Hai nhân vật bay về Battleworld…', 'Both return to Battleworld…');
        return touch() ? T('Kéo ngón tay để bay • Giữ nút để đánh, đỡ', 'Drag to fly • Hold the buttons to fight')
            : T('Chuột hoặc WASD: bay • Bấm chuột hoặc Space: đánh • Chuột phải hoặc Shift: đỡ', 'Mouse or WASD: fly • Click or Space: attack • Right-click or Shift: guard');
    };

    // ---------------------------------------------------------------- luật chơi
    function launch(f, other, lead) {
        let dx = other.x + other.u * IMPACT * lead - f.x, dy = other.y + other.v * IMPACT * lead - f.y;
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, RANGE / d);
        f.act = { t: 0, done: false, x: f.x + dx * k, y: f.y + dy * k };    // điểm nhắm đứng yên, nên bay đi là né được
        Sfx.play('swing', { x: f.x / 2, level: 0.7 });
        if (other === foe) {
            const r = Math.random();
            if (r < 0.36) dodge = 0.36; else if (r < 0.6) block = 0.6;
        }
    }

    function land(f, other) {
        const a = f.act;
        if (Math.hypot(other.x - a.x, other.y - a.y) > HIT) { fx.burst(a.x, a.y, f.rgb, 6, 0.5); return; }
        const near = Math.hypot(other.x - f.x, other.y - f.y) < 0.42 ? CLOSE_BONUS : 1;
        const saved = other.up > 0.5;
        gain(f === me ? GAIN * (saved ? 0.4 : 1) : saved ? GAIN_GUARD : GAIN_HURT);
        foePower = Math.min(100, foePower + (f === foe ? FOE_GAIN * (saved ? 0.4 : 1) : saved ? FOE_GAIN_GUARD : FOE_GAIN_HURT));
        Sfx.play(saved ? 'guard' : 'hit', { x: other.x / 2 });
        if (!saved) fx.jolt(3 * near);
        other.hp = Math.max(0, other.hp - (f === me ? MY_DAMAGE : FOE_DAMAGE) * near * (saved ? GUARDED : 1));
        other.hurt = saved ? 0.3 : 1;
        const d = Math.hypot(other.x - f.x, other.y - f.y) || 1, push = saved ? 0.4 : 1.5;
        other.u += (other.x - f.x) / d * push;
        other.v += (other.y - f.y) / d * push;
        fx.burst(other.x, other.y, f.rgb, saved ? 10 : 24, near > 1 ? 1.4 : 1);
        fx.ring(other.x, other.y, saved ? other.rgb : f.rgb, saved ? 0.2 : 0.32 * near);
        if (!other.hp) knockOut(f, other);
    }

    function knockOut(f, other) {
        fx.burst(other.x, other.y, other.rgb, 40, 1.7);
        fx.ring(other.x, other.y, f.rgb, 0.8);
        fx.jolt(10);
        Music.boom(0.5);
        finish(f);
    }

    function gain(n) {
        const full = power >= 100;
        power = Math.min(100, power + n);
        if (!full && power >= 100) { Sfx.play('ready'); updatePlanetHUD(false); }
    }

    function unleash() {
        power = 0;
        ult = 0;
        for (const f of all) { f.act = null; f.wind = 0; }
        me.up = 0;
        Sfx.play('gather', { x: me.x / 2 });
        updatePlanetHUD(false);
    }

    // Lúc tung tuyệt chiêu: hai nhân vật gần như đứng yên, chỉ chiêu là chạy
    function stepUlt(dt) {
        const hitAt = GATHER + (ULT - GATHER) * Finisher.HIT, before = ult;
        ult += dt;
        steer(me, 0, 0, dt);
        steer(foe, 0, 0, dt);
        if (before < GATHER && ult >= GATHER) Sfx.play('ray', { x: me.x / 2, level: 0.6 });
        if (before < hitAt && ult >= hitAt) {
            const d = Math.hypot(foe.x - me.x, foe.y - me.y) || 1;
            foe.hp = Math.max(0, foe.hp - ULT_DAMAGE);
            foe.hurt = 1;
            foePower = Math.min(100, foePower + FOE_GAIN_HURT);
            foe.u = (foe.x - me.x) / d * 2.6;
            foe.v = (foe.y - me.y) / d * 2.6;
            fx.burst(foe.x, foe.y, me.rgb, 70, 1.9);
            fx.ring(foe.x, foe.y, me.rgb, 1.2);
            fx.jolt(20);
            Sfx.play('blast', { x: foe.x / 2 });
            if (!foe.hp) { knockOut(me, foe); return; }
        }
        if (ult >= ULT) { ult = -1; foe.cool = Math.max(foe.cool, 0.8); }
    }

    // Tuyệt chiêu của máy. Người chơi vẫn bay được để né
    function stepRage(dt) {
        const hitAt = FOE_GATHER + (FOE_ULT - FOE_GATHER) * Finisher.HIT, before = rage;
        rage += dt;
        steer(foe, 0, 0, dt);
        foe.up = 0;
        if (rage < FOE_GATHER) aim = { x: me.x, y: me.y };
        if (before < FOE_GATHER && rage >= FOE_GATHER) Sfx.play('ray', { x: foe.x / 2, level: 0.6 });
        if (before < hitAt && rage >= hitAt) {
            fx.burst(aim.x, aim.y, foe.rgb, 60, 1.7);
            fx.ring(aim.x, aim.y, foe.rgb, 1.0);
            fx.jolt(16);
            Sfx.play('blast', { x: aim.x / 2 });
            const dx = aim.x - foe.x, dy = aim.y - foe.y, d = Math.hypot(dx, dy) || 1, ax = me.x - foe.x, ay = me.y - foe.y;
            const inBeam = Finisher.isBeam(foe) && ax * dx + ay * dy > 0 && Math.abs(ax * dy - ay * dx) / d < 0.17;
            if (inBeam || Math.hypot(me.x - aim.x, me.y - aim.y) < BLAST) {
                const saved = me.up > 0.5;
                me.hp = Math.max(0, me.hp - FOE_ULT_DAMAGE * (saved ? 0.35 : 1));
                me.hurt = saved ? 0.4 : 1;
                me.u += dx / d * (saved ? 0.8 : 2.4);
                me.v += dy / d * (saved ? 0.8 : 2.4);
                gain(saved ? GAIN_GUARD : GAIN_HURT);
                if (saved) Sfx.play('guard', { x: me.x / 2 });
                if (!me.hp) { knockOut(foe, me); return; }
            }
        }
        if (rage >= FOE_ULT) { rage = -1; foe.cool = 1; updatePlanetHUD(false); }
    }

    function steer(f, u, v, dt, grip = 7) {
        const k = 1 - Math.exp(-grip * dt);
        f.u += (u - f.u) * k;
        f.v += (v - f.v) * k;
    }

    function toward(f, x, y, speed) {
        const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy);
        const s = Math.min(speed, d * 7);
        return d > 0.004 ? [dx / d * s, dy / d * s] : [0, 0];
    }

    // Hướng bay và nút đang giữ, dùng chung với eclipse.js
    function heading(f, top) {
        const held = c => input.keys.has(c);
        const kx = (held('KeyD') || held('ArrowRight') ? 1 : 0) - (held('KeyA') || held('ArrowLeft') ? 1 : 0);
        const ky = (held('KeyS') || held('ArrowDown') ? 1 : 0) - (held('KeyW') || held('ArrowUp') ? 1 : 0);
        const guarding = input.guard || held('ShiftLeft') || held('ShiftRight');
        const speed = top * (guarding ? 0.45 : 1), goal = input.finger || (input.byKeys ? null : input.mouse);
        let go = [0, 0];
        if (kx || ky) { const n = Math.hypot(kx, ky); go = [kx / n * speed, ky / n * speed]; }
        else if (goal && view) go = toward(f, (goal.x - view.cx) / view.PR, (goal.y - view.cy) / view.PR, speed);
        const hit = input.hit || held('Space');
        return { x: go[0], y: go[1], guard: guarding, hit, busy: !!(kx || ky || hit || guarding) };
    }

    function drive(dt) {
        const go = heading(me, SPEED), guarding = go.guard;
        steer(me, go.x, go.y, dt);
        me.up = clamp(me.up + (guarding && !me.act ? dt : -dt) * 8, 0, 1);
        if (go.hit && !guarding && !me.act && me.cool <= 0) launch(me, foe, 0.6);
        idle = go.busy ? 0 : idle + dt;
        if (rage < 0) {      // bấm lúc máy đang tung chiêu thì chờ xong rồi tới lượt mình
            if (input.ult && power >= 100) unleash();
            input.ult = false;
        }
    }

    // Máy: lượn quanh người chơi, gồng một nhịp rồi mới ra đòn để người chơi kịp né hay đỡ
    function drone(dt) {
        if ((think -= dt) <= 0) { think = 0.8 + Math.random() * 1.2; orbitDir = Math.random() < 0.5 ? 1 : -1; }
        orbit += orbitDir * dt * 0.9;
        const gap = 0.72 + 0.14 * Math.sin(orbit * 3);
        const b = bounds();
        let x = me.x + Math.cos(orbit) * gap, y = me.y + Math.sin(orbit) * gap * 0.8;
        if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) orbit += orbitDir * dt * 2.5;    // vướng mép màn hình thì vòng nhanh qua chỗ trống
        x = clamp(x, b.x0, b.x1); y = clamp(y, b.y0, b.y1);
        if (dodge > 0) {
            dodge -= dt;
            const dx = foe.x - me.x, dy = foe.y - me.y, d = Math.hypot(dx, dy) || 1;
            steer(foe, -dy / d * 1.7 * orbitDir, dx / d * 1.7 * orbitDir, dt, 11);
        } else {
            const go = toward(foe, x, y, FOE_SPEED * (foe.wind > 0 || block > 0 ? 0.4 : 1));
            steer(foe, go[0], go[1], dt, 5);
        }
        block = Math.max(0, block - dt);
        foe.up = clamp(foe.up + (block > 0 && !foe.act && !foe.wind ? dt : -dt) * 9, 0, 1);
        const d = Math.hypot(me.x - foe.x, me.y - foe.y);
        if (foePower >= 100 && !foe.act && !foe.wind && foe.cool <= 0 && !me.act) {
            foePower = 0;
            rage = 0;
            block = dodge = 0;
            Sfx.play('gather', { x: foe.x / 2 });
            updatePlanetHUD(false);
            return;
        }
        if (foe.wind > 0) {
            if ((foe.wind += dt) > WINDUP) { foe.wind = 0; foe.cool = 0.7 + Math.random() * 0.9; launch(foe, me, Math.random() * 0.9); }
        } else if (!foe.act && foe.cool <= 0 && !block && d < RANGE * 0.95) foe.wind = 0.001;
    }

    function bounds() {
        if (!view) return { x0: -1, x1: 1, y0: -0.8, y1: 1 };
        const m = 26, top = view.width < 1280 ? 128 : 92;      // chừa menu ở trên
        return { x0: (m - view.cx) / view.PR, x1: (view.width - m - view.cx) / view.PR, y0: (top - view.cy) / view.PR, y1: (view.height - 62 - view.cy) / view.PR };
    }

    // Bay về hành tinh. tumble: bị hạ thì vừa rơi vừa xoay
    function goHome(f, k, tumble) {
        if (!f.from) f.from = { x: f.x, y: f.y, s: f.s };
        const hx = clamp(f.from.x, -0.4, 0.4), hy = f === me ? 0.10 : 0.28;
        f.x = mix(f.from.x, hx, k);
        f.y = mix(f.from.y, hy, k) - (tumble ? 0 : Math.sin(k * Math.PI) * 0.25);
        f.s = f.from.s * (1 - smooth(0.35, 1, k) * 0.94);
        f.spin = tumble ? k * 9 : 0;
        if (k >= 1 && !f.landed) {
            f.landed = true;
            f.s = 0;
            f.trail = [];
            fx.burst(f.x, f.y, f.rgb, tumble ? 26 : 14, tumble ? 0.8 : 0.45);
            fx.ring(f.x, f.y, f.rgb, tumble ? 0.3 : 0.16);
        }
    }

    // Trả về true khi đã xong hẳn
    function step(dt) {
        if (activePanel !== 'home') return false;       // đang mở bảng nội dung thì tạm dừng
        dt = Math.min(dt, 0.05);
        if (ending < 0) {
            if (ult < 0) drive(dt);
            if (ult >= 0) stepUlt(dt); else if (rage >= 0) stepRage(dt); else drone(dt);
            const b = bounds();
            if (ending < 0) for (const f of all) {
                f.x = clamp(f.x + f.u * dt, b.x0, b.x1);
                f.y = clamp(f.y + f.v * dt, b.y0, b.y1);
                f.s += (1.3 - f.s) * Math.min(1, dt * 4);
                f.cool -= dt;
            }
            const dx = foe.x - me.x, dy = foe.y - me.y, d = Math.hypot(dx, dy) || 0.001;
            if (d < 0.24) { foe.x += dx / d * (0.24 - d); foe.y += dy / d * (0.24 - d); }
            for (const f of all) {
                const a = f.act;
                if (!a) continue;
                a.t += dt;
                if (!a.done && a.t >= IMPACT) { a.done = true; land(f, f === me ? foe : me); if (ending >= 0) break; }
                if (a.t >= STRIKE) { f.act = null; f.cool = Math.max(f.cool, REST); }
            }
            if (ending < 0 && idle > IDLE) finish(null);
        } else {
            ending += dt;
            for (const f of all) {
                if (winner && f !== winner) goHome(f, Math.pow(clamp(ending / 1.1, 0, 1), 1.6), true);
                else if (winner) goHome(f, smooth(0.7, END - 0.2, ending), false);     // người thắng về sau một nhịp
                else goHome(f, smooth(0, QUIT - 0.2, ending), false);
            }
        }
        const face = foe.x >= me.x ? 1 : -1;
        if (ending < 0) { me.dir = face; foe.dir = -face; }
        for (const f of all) {
            f.vx = ending < 0 ? f.u * 0.32 : 0;
            f.hurt = Math.max(0, f.hurt - dt * 3);
            f.shown += (f.hp - f.shown) * Math.min(1, dt * 5);
            if (!f.landed) { f.trail.push([f.x, f.y]); if (f.trail.length > 16) f.trail.shift(); }
        }
        return ending >= (winner ? END : QUIT);
    }

    // ---------------------------------------------------------------- vẽ
    function draw(o, PR, pen) {
        view = { cx: o.cx, cy: o.cy, width: o.width, height: o.height, PR };
        const c = o.ctx;
        c.save();
        c.translate(o.cx, o.cy);
        c.scale(PR, PR);
        const mine = ult >= 0, now = mine ? ult : rage, len = mine ? ULT : FOE_ULT, gather = mine ? GATHER : FOE_GATHER;
        const caster = mine ? me : foe, dark = now < 0 ? 0 : smooth(0, 0.3, now) * (1 - smooth(len - 0.5, len, now)) * (mine ? 1 : 0.8);
        if (dark > 0.01) { c.fillStyle = `rgba(2, 3, 12, ${0.62 * dark})`; c.fillRect(-12, -12, 24, 24); }
        c.globalCompositeOperation = 'lighter';
        for (const f of all) pen.drawTrail(c, f);
        for (const f of all) {
            if (f.landed) continue;
            const other = f === me ? foe : me;
            c.save();
            if (f.spin) { c.translate(f.x, f.y); c.rotate(f.spin); c.translate(-f.x, -f.y); }
            pen.drawFigure(c, f, f.act || f.wind || (now >= 0 && f === caster) ? 1 : 0, f.up);
            c.restore();
            c.globalCompositeOperation = 'lighter';
            if (f.up > 0.05) pen.drawGuard(c, f, f.up * 0.5);
            if (f.wind) pen.orb(c, f.x + f.dir * 0.1, f.y - 0.04, 0.05 + 0.13 * f.wind / WINDUP, f.rgb, 0.9);   // đang gồng
            if (f.hurt > 0.02) pen.orb(c, f.x, f.y, 0.22, [255, 70, 60], f.hurt * 0.7);
            if (f.act) pen.drawAttack(c, f, { x: f.act.x, y: f.act.y, dir: 0 }, clamp(f.act.t / STRIKE, 0, 1), other);
        }
        if (now >= 0) {
            c.globalCompositeOperation = 'lighter';
            const k = clamp(now / gather, 0, 1), fade = 1 - smooth(gather, gather + 0.4, now);
            pen.orb(c, caster.x, caster.y, 0.15 + 0.35 * k, caster.rgb, 0.8 * k * fade);
            for (let i = 0; i < 14; i++) {      // năng lượng hút về phía nhân vật
                const q = i * 2.4, r = 0.9 * (1 - (now * 1.6 + i * 0.13) % 1);
                pen.orb(c, caster.x + Math.cos(q) * r, caster.y + Math.sin(q) * r, 0.05, caster.rgb, fade);
            }
            if (!mine) drawAim(c, now, gather + (len - gather) * Finisher.HIT);
            if (now > gather) Finisher.draw(c, caster, mine ? foe : aim, (now - gather) / (len - gather), pen);
        }
        c.restore();
        if (dark > 0.01) drawMove(o, dark, caster, now);
        const alive = ending < 0 ? 1 : 1 - smooth(0.2, 0.9, ending);
        for (const f of all) drawBar(o, PR, f, alive, pen);
    }

    // Vòng nhắm: bám theo người chơi, khoá lại thì chuyển đỏ và nhấp nháy tới lúc nổ
    function drawAim(c, now, hitAt) {
        const locked = now >= FOE_GATHER, al = smooth(0.1, 0.4, now) * (1 - smooth(hitAt, hitAt + 0.15, now));
        if (al < 0.02) return;
        c.save();
        c.translate(aim.x, aim.y);
        c.strokeStyle = `rgba(255, ${locked ? 70 : 190}, 70, ${al * (locked ? 0.65 + 0.35 * Math.sin(now * 40) : 0.8)})`;
        c.lineWidth = locked ? 0.018 : 0.010;
        c.beginPath(); c.arc(0, 0, BLAST, 0, Math.PI * 2); c.stroke();
        c.rotate(now * 1.5);
        for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(BLAST - 0.07, 0); c.lineTo(BLAST + 0.07, 0); c.stroke(); }
        c.beginPath(); c.arc(0, 0, BLAST * clamp((hitAt - now) / hitAt, 0, 1), 0, Math.PI * 2); c.stroke();
        c.restore();
    }

    function drawMove(o, alpha, who, now) {
        const c = o.ctx, size = Math.min(44, o.width * 0.085), y = o.height * 0.79, slide = (1 - smooth(0, 0.35, now)) * (who === me ? 60 : -60);
        c.save();
        c.globalAlpha *= alpha;
        c.textAlign = 'center';
        c.font = `700 ${size}px "Be Vietnam Pro", sans-serif`;
        c.shadowColor = `rgb(${who.rgb})`;
        c.shadowBlur = 26;
        c.fillStyle = '#fff';
        c.fillText(Finisher.name(who), o.width / 2 - slide, y);
        c.restore();
    }

    // Thanh năng lượng, đầy thì nhấp nháy
    function meter(c, x, y, W, k, button = true) {
        c.fillStyle = 'rgba(0, 0, 0, 0.65)';
        c.fillRect(x - W / 2 - 1, y - 1, W + 2, 5);
        c.fillStyle = k >= 1 ? (performance.now() % 400 < 200 ? '#fff' : '#ffd86e') : '#6ee7ff';
        c.fillRect(x - W / 2, y, W * k, 3);
        if (!button) return;
        const b = el('duel-ult');
        if (b.classList.contains('full') !== k >= 1) b.classList.toggle('full', k >= 1);
    }

    function drawBar(o, PR, f, alpha, pen) {
        if (alpha < 0.02) return;
        const c = o.ctx, W = 74, x = clamp(o.cx + f.x * PR, W / 2 + 6, o.width - W / 2 - 6), y = o.cy + f.y * PR - 0.2 * PR - 8;
        c.save();
        c.globalAlpha *= alpha;
        c.fillStyle = 'rgba(0, 0, 0, 0.65)';
        c.fillRect(x - W / 2 - 1, y - 1, W + 2, 7);
        c.fillStyle = 'rgba(255, 255, 255, 0.75)';
        c.fillRect(x - W / 2, y, W * f.shown / HP, 5);
        c.fillStyle = f.hp > 30 ? `rgb(${f.rgb})` : '#ff4a3d';
        c.fillRect(x - W / 2, y, W * f.hp / HP, 5);
        meter(c, x, y + 8, W, (f === me ? power : foePower) / 100, f === me);
        c.restore();
        pen.drawLabel(o, PR, { ...f, name: f === me ? T('BẠN · ', 'YOU · ') + f.name : f.name, y: (y - 6 - o.cy) / PR + 0.17 }, alpha);
    }

    // ---------------------------------------------------------------- điều khiển
    const fighting = () => (on && ending < 0) || Eclipse.playing;
    const playing = () => fighting() && activePanel === 'home';

    // Ngón tay che mất nhân vật nên cho nhân vật bay phía trên ngón tay một chút
    const place = e => {
        if (e.pointerType === 'mouse') { input.mouse = { x: e.clientX, y: e.clientY }; input.byKeys = false; }
        else input.finger = { id: e.pointerId, x: e.clientX, y: e.clientY - 56 };
        idle = 0;
    };

    function quit() {
        if (Eclipse.active) Eclipse.quit(); else if (on && ending < 0) finish(null);
    }

    function listen(canvas) {
        canvas.addEventListener('pointerdown', e => {
            if (!playing()) return;
            if (e.pointerType !== 'mouse') { if (!input.finger) place(e); return; }
            place(e);
            if (e.button === 0) input.hit = true;
            if (e.button === 2) input.guard = true;
        });
        window.addEventListener('pointermove', e => {
            if (!playing()) return;
            if (e.pointerType === 'mouse' ? e.movementX || e.movementY : e.target === canvas && (!input.finger || input.finger.id === e.pointerId)) place(e);
        });
        const lift = e => {
            if (input.finger && input.finger.id === e.pointerId) input.finger = null;
            if (e.pointerType === 'mouse') { if (e.button === 0) input.hit = false; if (e.button === 2) input.guard = false; }
        };
        window.addEventListener('pointerup', lift);
        window.addEventListener('pointercancel', lift);
        canvas.addEventListener('contextmenu', e => { if (on || Eclipse.active) e.preventDefault(); });
        window.addEventListener('blur', () => { input.keys.clear(); input.hit = input.guard = false; input.finger = null; });
        window.addEventListener('keydown', e => {
            if (!playing() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
            if (e.code === 'Escape') { quit(); return; }
            if (e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) input.ult = true; return; }
            if (!/^(Key[WASD]|Arrow\w+|Space|Shift\w+)$/.test(e.code)) return;
            e.preventDefault();
            if (/^(Key|Arrow)/.test(e.code)) input.byKeys = true;
            input.keys.add(e.code);
        });
        window.addEventListener('keyup', e => input.keys.delete(e.code));
        for (const [id, key] of [['duel-hit', 'hit'], ['duel-guard', 'guard']]) {
            const b = el(id);
            b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); input[key] = true; });
            for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { input[key] = false; });
            b.addEventListener('contextmenu', e => e.preventDefault());
        }
        el('duel-ult').addEventListener('pointerdown', e => { e.preventDefault(); input.ult = true; });
        el('duel-quit').addEventListener('click', quit);
    }

    return { start, stop, step, draw, hint, listen, get active() { return on; }, get slow() { return ult >= 0 ? 0.45 : rage >= 0 ? 0.7 : 1; },
        controls: { input, heading, bounds, meter, paint, reset: clearInput, set view(v) { view = v; } },
        get state() { return { me, foe, ending, winner, input, ult, get power() { return power; }, set power(v) { power = v; }, rage, aim, get foePower() { return foePower; }, set foePower(v) { foePower = v; } }; }
    };
})();
