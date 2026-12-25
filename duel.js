/* Người xem điều khiển một nhân vật trong trận đánh trên Battleworld, nhân vật kia do máy đánh.
   Bấm vào nhân vật nào thì Skirmish gọi Duel.start với nhân vật đó.
   Máy tính: bay theo chuột hoặc WASD, bấm chuột hoặc Space để đánh, chuột phải hoặc Shift để đỡ, Esc để thôi.
   Điện thoại: kéo ngón tay để bay, giữ hai nút Đánh và Đỡ.
   Tọa độ tính theo bán kính hành tinh, gốc là tâm hành tinh. */
const Duel = (() => {
    const HP = 100, MY_DAMAGE = 8, FOE_DAMAGE = 10, CLOSE_BONUS = 1.5, GUARDED = 0.2;
    const STRIKE = 0.7, IMPACT = 0.35, REST = 0.22;      // một đòn dài 0.7 giây, chạm đích ở 0.35
    const RANGE = 1.25, HIT = 0.19, SPEED = 1.9, FOE_SPEED = 1.3, WINDUP = 0.42;
    const IDLE = 25, END = 6.2, QUIT = 1.6;

    let on = false, me = null, foe = null, all = [], fx = null, view = null;
    let ending = -1, winner = null, idle = 0;
    let think = 0, orbit = 0, orbitDir = 1, dodge = 0, block = 0;
    const input = { keys: new Set(), mouse: null, finger: null, byKeys: false, hit: false, guard: false };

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
        ending = -1; winner = null; idle = 0; dodge = block = 0; think = 0;
        orbit = Math.atan2(foe.y - me.y, foe.x - me.x);
        input.keys.clear();
        Object.assign(input, { mouse: null, finger: null, byKeys: false, hit: false, guard: false });
        on = true;
        if (document.activeElement) document.activeElement.blur();
        paint();
    }

    function stop() {
        if (!on) return;
        on = false;
        paint();
    }

    function finish(who) {
        ending = 0;
        winner = who;
        for (const f of all) { f.act = null; f.wind = 0; f.up = 0; f.from = null; }
        paint();
    }

    function paint() {
        document.body.classList.toggle('dueling', on);
        el('duel-ui').classList.toggle('over', ending >= 0 && !!winner);
        el('duel-ui').classList.toggle('done', ending >= 0);
        updatePlanetHUD(false);
    }

    const hint = () => {
        if (!on) return '';
        if (ending >= 0) return winner ? T(`${winner.name} chiến thắng`, `${winner.name} wins`) : T('Hai nhân vật bay về Battleworld…', 'Both return to Battleworld…');
        return touch() ? T('Kéo ngón tay để bay • Giữ nút để đánh, đỡ', 'Drag to fly • Hold the buttons to fight')
            : T('Chuột hoặc WASD: bay • Bấm chuột hoặc Space: đánh • Chuột phải hoặc Shift: đỡ', 'Mouse or WASD: fly • Click or Space: attack • Right-click or Shift: guard');
    };

    // ---------------------------------------------------------------- luật chơi
    function launch(f, other, lead) {
        let dx = other.x + other.u * IMPACT * lead - f.x, dy = other.y + other.v * IMPACT * lead - f.y;
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, RANGE / d);
        f.act = { t: 0, done: false, x: f.x + dx * k, y: f.y + dy * k };    // điểm nhắm đứng yên, nên bay đi là né được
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
        other.hp = Math.max(0, other.hp - (f === me ? MY_DAMAGE : FOE_DAMAGE) * near * (saved ? GUARDED : 1));
        other.hurt = saved ? 0.3 : 1;
        const d = Math.hypot(other.x - f.x, other.y - f.y) || 1, push = saved ? 0.4 : 1.5;
        other.u += (other.x - f.x) / d * push;
        other.v += (other.y - f.y) / d * push;
        fx.burst(other.x, other.y, f.rgb, saved ? 10 : 24, near > 1 ? 1.4 : 1);
        fx.ring(other.x, other.y, saved ? other.rgb : f.rgb, saved ? 0.2 : 0.32 * near);
        if (!other.hp) {
            fx.burst(other.x, other.y, other.rgb, 40, 1.7);
            fx.ring(other.x, other.y, f.rgb, 0.8);
            if (window.Music) Music.boom(0.5);
            finish(f);
        }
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

    function drive(dt) {
        const held = c => input.keys.has(c);
        const kx = (held('KeyD') || held('ArrowRight') ? 1 : 0) - (held('KeyA') || held('ArrowLeft') ? 1 : 0);
        const ky = (held('KeyS') || held('ArrowDown') ? 1 : 0) - (held('KeyW') || held('ArrowUp') ? 1 : 0);
        const guarding = input.guard || held('ShiftLeft') || held('ShiftRight');
        const speed = SPEED * (guarding ? 0.45 : 1), goal = input.finger || (input.byKeys ? null : input.mouse);
        let go = [0, 0];
        if (kx || ky) { const n = Math.hypot(kx, ky); go = [kx / n * speed, ky / n * speed]; }
        else if (goal && view) go = toward(me, (goal.x - view.cx) / view.PR, (goal.y - view.cy) / view.PR, speed);
        steer(me, go[0], go[1], dt);
        me.up = clamp(me.up + (guarding && !me.act ? dt : -dt) * 8, 0, 1);
        if ((input.hit || held('Space')) && !guarding && !me.act && me.cool <= 0) launch(me, foe, 0.6);
        idle = kx || ky || input.hit || guarding || held('Space') ? 0 : idle + dt;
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
            drive(dt);
            drone(dt);
            const b = bounds();
            for (const f of all) {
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
                else if (winner) {
                    if (ending < END - 1.7) { steer(f, 0, Math.sin(ending * 3) * 0.05, dt); f.x += f.u * dt; f.y += f.v * dt; }
                    else goHome(f, smooth(END - 1.7, END - 0.3, ending), false);
                } else goHome(f, smooth(0, QUIT - 0.2, ending), false);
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
        c.globalCompositeOperation = 'lighter';
        for (const f of all) pen.drawTrail(c, f);
        for (const f of all) {
            if (f.landed) continue;
            const other = f === me ? foe : me;
            c.save();
            if (f.spin) { c.translate(f.x, f.y); c.rotate(f.spin); c.translate(-f.x, -f.y); }
            pen.drawFigure(c, f, f.act || f.wind ? 1 : 0, f.up);
            c.restore();
            c.globalCompositeOperation = 'lighter';
            if (f.up > 0.05) pen.drawGuard(c, f, f.up * 0.5);
            if (f.wind) pen.orb(c, f.x + f.dir * 0.1, f.y - 0.04, 0.05 + 0.13 * f.wind / WINDUP, f.rgb, 0.9);   // đang gồng
            if (f.hurt > 0.02) pen.orb(c, f.x, f.y, 0.22, [255, 70, 60], f.hurt * 0.7);
            if (f.act) pen.drawAttack(c, f, { x: f.act.x, y: f.act.y, dir: 0 }, clamp(f.act.t / STRIKE, 0, 1), other);
        }
        c.restore();
        const alive = ending < 0 ? 1 : 1 - smooth(0.2, 0.9, ending);
        for (const f of all) drawBar(o, PR, f, f === me ? alive : alive, pen);
        if (winner) drawBanner(o, PR);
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
        c.restore();
        pen.drawLabel(o, PR, { ...f, name: f === me ? T('BẠN · ', 'YOU · ') + f.name : f.name, y: (y - 6 - o.cy) / PR + 0.17 }, alpha);
    }

    function drawBanner(o, PR) {
        const c = o.ctx, k = smooth(0.7, 1.3, ending) * (1 - smooth(END - 1.9, END - 1.2, ending));
        if (k < 0.02) return;
        const won = winner === me, size = Math.min(54, o.width * 0.115);
        c.save();
        c.globalAlpha *= k;
        c.font = `700 ${size}px "Space Grotesk", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.shadowColor = `rgba(${winner.rgb}, 0.9)`;
        c.shadowBlur = 26;
        c.fillStyle = '#fff';
        c.fillText(won ? T('BẠN THẮNG', 'YOU WIN') : T('BẠN THUA', 'YOU LOSE'), o.cx, o.cy + (1 - k) * 14);
        c.restore();
    }

    // ---------------------------------------------------------------- điều khiển
    const playing = () => on && ending < 0 && activePanel === 'home';

    // Ngón tay che mất nhân vật nên cho nhân vật bay phía trên ngón tay một chút
    const place = e => {
        if (e.pointerType === 'mouse') { input.mouse = { x: e.clientX, y: e.clientY }; input.byKeys = false; }
        else input.finger = { id: e.pointerId, x: e.clientX, y: e.clientY - 56 };
        idle = 0;
    };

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
        canvas.addEventListener('contextmenu', e => { if (on) e.preventDefault(); });
        window.addEventListener('blur', () => { input.keys.clear(); input.hit = input.guard = false; input.finger = null; });
        window.addEventListener('keydown', e => {
            if (!playing() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
            if (e.code === 'Escape') { finish(null); return; }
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
        el('duel-quit').addEventListener('click', () => { if (on && ending < 0) finish(null); });
        el('duel-again').addEventListener('click', () => {
            if (!on || !winner) return;
            const b = bounds(), i = all.indexOf(me);
            all.forEach((f, n) => { f.x = (n === i ? -1 : 1) * Math.min(0.9, b.x1); f.y = 0.1; f.s = 0.1; f.spin = 0; f.trail = []; });
            start(all, i, view, fx);
        });
    }

    return { start, stop, step, draw, hint, listen, get active() { return on; }, get state() { return { me, foe, ending, winner, input }; } };
})();
