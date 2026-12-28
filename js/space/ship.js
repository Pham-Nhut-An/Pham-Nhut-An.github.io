/* Tàu vũ trụ đậu cạnh hố đen. Bấm vào tàu để lái: chuột hoặc WASD trên máy tính, kéo ngón tay trên điện thoại.
   Bay vào hố đen thì mở trò né chướng ngại vật (run.js). Rời tàu thì tàu tự bay về chỗ đậu.
   main.js gọi near, board, point, press, lift, step, draw. Tàu là hình tự thiết kế.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Ship = (() => {
    const SPEED = 400, BOOST = 1.7, KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
    const s = { x: 0, y: 0, vx: 0, vy: 0, a: -0.5, thrust: 0, ready: false };
    const held = {}, aim = { x: 0, y: 0, live: false, down: false };
    let mode = 'parked', clock = 0, sink = 0, rest = 0, lastTouch = -1e9, burst = false, hand = null;     // parked, flying, sinking, inside, homing

    const $ = id => document.getElementById(id);
    const size = () => Math.max(13, Math.min(18, Math.min(width, height) * 0.024));
    const home = () => [width * (width < 640 ? 0.84 : 0.87), height * (width < 640 ? 0.60 : 0.66) + Math.sin(clock * 0.9) * 5];
    const touching = () => performance.now() - lastTouch < 900 || aim.down && aim.finger;
    const dir = () => [(held.r ? 1 : 0) - (held.l ? 1 : 0), (held.d ? 1 : 0) - (held.u ? 1 : 0)];
    const isOn = () => mode === 'flying' || mode === 'sinking' || mode === 'inside';

    window.addEventListener('touchstart', () => { lastTouch = performance.now(); aim.finger = true; }, { capture: true, passive: true });
    window.addEventListener('touchmove', () => { lastTouch = performance.now(); }, { capture: true, passive: true });
    window.addEventListener('mousedown', () => { if (performance.now() - lastTouch > 900) aim.finger = false; }, true);
    window.addEventListener('blur', () => Object.keys(held).forEach(k => { held[k] = false; }));
    window.addEventListener('keyup', e => { if (KEYS[e.code]) held[KEYS[e.code]] = false; });
    window.addEventListener('keydown', e => {
        if (!isOn() || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        if (e.code === 'Escape') { Run.active ? Run.back() : leave(); return; }
        if (Run.active && Run.over && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); if (!e.repeat) Run.again(); return; }
        if (!KEYS[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        held[KEYS[e.code]] = true;
    });

    const near = (x, y) => mode === 'parked' && !Nova.active && !Dive.active && !Twin.active && Math.hypot(x - s.x, y - s.y) < size() + (touching() ? 26 : 16);

    function tip() {
        const finger = aim.finger || window.matchMedia('(pointer: coarse)').matches;
        const goal = Solar.on ? T('Bay gần hành tinh để xem kỹ', 'Fly near a planet for a closer look') : T('Bay vào hố đen xem có gì', 'Fly into the black hole');
        if (Hand.on) $('ship-tip').textContent = Run.active ? T('Đưa tay để né', 'Move your hand to dodge') : T('Đưa tay để lái • Nắm tay để tăng tốc • ', 'Move your hand to steer • Fist to boost • ') + goal;
        else $('ship-tip').textContent = Run.active
            ? (finger ? T('Kéo ngón tay để né', 'Drag your finger to dodge') : T('Di chuột hoặc WASD để né', 'Move the mouse or use WASD to dodge'))
            : (finger ? T('Kéo ngón tay để lái • ', 'Drag to steer • ') + goal : T('Di chuột hoặc WASD để lái • Nhấn giữ để tăng tốc • ', 'Mouse or WASD to steer • Hold to boost • ') + goal);
    }

    function board(x, y) {
        if (!near(x, y)) return false;
        enter();
        return true;
    }

    function enter() {
        if (isOn()) return;
        mode = 'flying';
        rest = 0.6;
        aim.live = false;
        hoveredPlanet = null;
        mouse.down = false;
        document.body.classList.add('flying');
        if (document.activeElement) document.activeElement.blur();
        Hand.paint();
        tip();
        Sfx.play('launch', { x: s.x / width * 2 - 1 });
    }

    function leave() {
        Hand.stop();
        if (Run.active) Run.close();
        if (mode === 'inside' || mode === 'sinking') { s.x = currentCx; s.y = currentCy - currentR * 1.6; s.vx = s.vy = 0; }
        mode = 'homing';
        hoveredPlanet = null;
        document.body.classList.remove('flying');
    }

    // Bị hố đen phun trở ra sau khi chơi xong
    function eject() {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        mode = 'flying';
        rest = 2.2;
        aim.live = false;
        s.x = currentCx + Math.cos(a) * currentR * 0.9; s.y = currentCy + Math.sin(a) * currentR * 0.9;
        s.vx = Math.cos(a) * 620; s.vy = Math.sin(a) * 620; s.a = a;
        flare = 1.3;
        for (let i = 0; i < 3; i++) shockwaves.push({ x: currentCx, y: currentCy, r: currentR, maxR: currentR * (2.4 + i), alpha: 1, color: [120, 220, 255] });
        spawnSparks(s.x, s.y, 40, false, 1.8, [120, 220, 255], [255, 226, 170]);
        Sfx.play('launch');
        tip();
    }

    // Lái bằng tay (hand.js): u, v từ -1 tới 1 tính từ giữa màn hình, u = null là thôi lái
    function steer(u, v, fast) {
        if (u === null) { if (hand) aim.live = false; hand = null; return; }
        hand = { fast };
        aim.x = width * (1 + u) / 2; aim.y = height * (1 + v) / 2; aim.live = true;
        const unit = Math.min(width, height) * 0.34;
        if (mode === 'inside') Run.point(width / 2 + u * unit, height / 2 + v * unit, false);
    }
    const point = (x, y) => { if (hand) return; aim.x = x; aim.y = y; aim.live = true; if (mode === 'inside') Run.point(x, y, aim.finger && aim.down); };
    const press = (x, y) => { if (hand) return; aim.down = true; aim.x = x; aim.y = y; aim.live = true; if (mode === 'inside') Run.press(x, y); };
    const lift = () => { aim.down = false; if (aim.finger) aim.live = false; };

    function step(dt) {
        clock += dt;
        const [hx, hy] = home();
        if (!s.ready) { s.ready = true; s.x = hx; s.y = hy; }
        if (mode === 'parked') { s.x += (hx - s.x) * 0.08; s.y += (hy - s.y) * 0.08; s.a += (-0.5 - s.a) * 0.05; s.thrust *= 0.9; return; }
        if (mode === 'inside') return;
        const dx = currentCx - s.x, dy = currentCy - s.y, d = Math.max(1, Math.hypot(dx, dy));
        if (mode === 'sinking') {           // bị kéo dãn rồi rơi vào tâm
            sink += dt / 0.75;
            const swirl = Math.atan2(dy, dx) + 0.7 * (1 - sink), go = Math.max(60, d * 5) * dt;
            s.x += Math.cos(swirl) * go; s.y += Math.sin(swirl) * go;
            s.a = Math.atan2(dy, dx);
            if (sink >= 1) { mode = 'inside'; Run.start(); tip(); }
            return;
        }
        rest = Math.max(0, rest - dt);
        let wx = 0, wy = 0;
        const [kx, ky] = dir(), top = SPEED * ((hand ? hand.fast : aim.down && !aim.finger) ? BOOST : 1);
        if (mode === 'homing') {
            const ex = hx - s.x, ey = hy - s.y, e = Math.hypot(ex, ey);
            if (e < 6) { mode = 'parked'; return; }
            const v = Math.min(420, e * 2.4 + 20);
            wx = ex / e * v; wy = ey / e * v;
        } else if (kx || ky) {
            const n = Math.hypot(kx, ky);
            wx = kx / n * top; wy = ky / n * top;
            aim.live = false;
        } else if (aim.live && rest < 1.4) {
            const ex = aim.x - s.x, ey = aim.y - s.y, e = Math.hypot(ex, ey);
            if (e > 12) { const v = Math.min(top, e * 2.6); wx = ex / e * v; wy = ey / e * v; }
        }
        const grip = 1 - Math.pow(rest > 1.4 ? 0.5 : 0.03, dt);
        s.vx += (wx - s.vx) * grip; s.vy += (wy - s.vy) * grip;
        if (mode === 'flying' && !Nova.active && rest <= 0) {       // lực hút, chỉ mạnh khi lại gần
            const g = 900 * Math.pow(Math.min(1.2, currentR / d), 2.4) * dt;
            s.vx += dx / d * g; s.vy += dy / d * g;
        }
        if (Nova.active && Nova.time > Nova.BANG && !burst) { burst = true; s.vx -= dx / d * 700; s.vy -= dy / d * 700; }
        if (!Nova.active) burst = false;
        s.x += s.vx * dt; s.y += s.vy * dt;
        const m = size();
        if (mode === 'flying') {
            if (s.x < m || s.x > width - m) { s.x = Math.max(m, Math.min(width - m, s.x)); s.vx *= -0.3; }
            if (s.y < m || s.y > height - m) { s.y = Math.max(m, Math.min(height - m, s.y)); s.vy *= -0.3; }
        }
        const v = Math.hypot(s.vx, s.vy);
        if (v > 20) { let turn = Math.atan2(s.vy, s.vx) - s.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); s.a += turn * Math.min(1, dt * 9); }
        s.thrust += (Math.min(1, v / SPEED) - s.thrust) * 0.15;
        if (v > 60) for (let i = 0; i < (v > SPEED * 1.1 ? 2 : 1); i++) {
            const back = s.a + Math.PI + (Math.random() - 0.5) * 0.5, sp = 1 + Math.random() * 1.6;
            sparks.push({ x: s.x - Math.cos(s.a) * m * 0.9, y: s.y - Math.sin(s.a) * m * 0.9, vx: Math.cos(back) * sp, vy: Math.sin(back) * sp, life: 0.9, decay: 0.035, size: 1.2 + Math.random() * 1.8, color: Math.random() < 0.6 ? [110, 214, 255] : [255, 190, 110] });
        }
        if (mode !== 'flying') return;
        hoveredPlanet = Nova.active ? null : planets.filter(p => p.state === 'orbiting' && !(p.depthZ > 0 && Math.hypot(p.sx - currentCx, p.sy - currentCy) < currentR)).find(p => Math.hypot(p.sx - s.x, p.sy - s.y) < p.radius * p.scale + (p.real ? 20 : 34)) || null;
        if (Solar.on && !Nova.active && d < currentR * 1.35) {      // Mặt Trời nóng quá, gió Mặt Trời đẩy tàu ra
            s.vx -= dx / d * 60; s.vy -= dy / d * 60;
            return;
        }
        if (!Nova.active && rest <= 0 && d < currentR * 0.96) {
            mode = 'sinking';
            sink = 0;
            hoveredPlanet = null;
            flare = 1.2;
            Sfx.play('swallow');
            Sfx.play('pull');
        }
    }

    // Tàu nhìn từ trên xuống, mũi hướng về a
    function body(ctx, r, thrust) {
        const flame = r * (0.5 + thrust * 1.5) * (0.85 + Math.random() * 0.3);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const side of [-0.26, 0.26]) {
            const g = ctx.createLinearGradient(-r * 0.8, 0, -r * 0.8 - flame, 0);
            g.addColorStop(0, 'rgba(210, 244, 255, 0.95)');
            g.addColorStop(0.35, 'rgba(80, 190, 255, 0.6)');
            g.addColorStop(1, 'rgba(40, 90, 255, 0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(-r * 0.78, (side - 0.12) * r); ctx.lineTo(-r * 0.8 - flame, side * r); ctx.lineTo(-r * 0.78, (side + 0.12) * r); ctx.fill();
        }
        ctx.restore();
        const poly = (pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(p => ctx.lineTo(p[0] * r, p[1] * r)); ctx.closePath(); ctx.fill(); };
        for (const k of [-1, 1]) {          // cánh quặp về trước, mép cam
            poly([[0.25, 0.2 * k], [-0.35, 1.02 * k], [0.12, 1.12 * k], [-0.62, 1.0 * k], [-0.72, 0.26 * k]], '#5f7288');
            poly([[-0.35, 1.02 * k], [0.12, 1.12 * k], [-0.62, 1.0 * k]], '#ff9d3b');
            poly([[-0.5, 0.14 * k], [-0.5, 0.4 * k], [-0.86, 0.38 * k], [-0.86, 0.14 * k]], '#2b3644');
        }
        const hull = ctx.createLinearGradient(0, -r * 0.34, 0, r * 0.34);
        hull.addColorStop(0, '#f4f8fc'); hull.addColorStop(0.5, '#c3cfdc'); hull.addColorStop(1, '#7c8b9d');
        ctx.fillStyle = hull;
        ctx.beginPath(); ctx.moveTo(r * 1.25, 0); ctx.quadraticCurveTo(r * 0.3, -r * 0.42, -r * 0.8, -r * 0.22); ctx.lineTo(-r * 0.8, r * 0.22); ctx.quadraticCurveTo(r * 0.3, r * 0.42, r * 1.25, 0); ctx.fill();
        ctx.fillStyle = '#0f3f63';
        ctx.beginPath(); ctx.ellipse(r * 0.34, 0, r * 0.32, r * 0.13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(130, 226, 255, 0.95)';
        ctx.beginPath(); ctx.ellipse(r * 0.40, -r * 0.03, r * 0.2, r * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    }

    function draw(ctx) {
        if (mode === 'inside' || !s.ready) return;
        const r = size(), k = mode === 'sinking' ? sink : 0;
        ctx.save();
        ctx.translate(s.x, s.y);
        if (mode === 'parked') {
            const pulse = 0.5 + 0.5 * Math.sin(clock * 2.4);
            ctx.strokeStyle = `rgba(120, 220, 255, ${0.25 + pulse * 0.35})`;
            ctx.lineWidth = 1.2;
            ctx.setLineDash([5, 6]);
            ctx.beginPath(); ctx.arc(0, 0, r * 1.75, clock * 0.6, clock * 0.6 + Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = '600 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = `rgba(200, 240, 255, ${0.65 + pulse * 0.3})`;
            ctx.fillText(T('BẤM ĐỂ LÁI', 'CLICK TO FLY'), 0, r * 1.75 + 15);
        }
        ctx.rotate(s.a);
        ctx.scale((1 + k * 2.2) * (1 - k * 0.8), (1 - k) * (1 - k * 0.3) + 0.02);
        body(ctx, r, s.thrust);
        ctx.restore();
    }

    return { near, board, enter, leave, steer, eject, point, press, lift, step, draw, tip, dir, get on() { return isOn(); }, get mode() { return mode; }, get state() { return s; } };
})();
