/* Sao chổi và ba hành tinh hiếm. Lâu lâu một sao chổi bay ngang; người xem chụp lấy rồi thả hay ném vào hố đen.
   Màu sao chổi cho biết hành tinh hiếm nào sẽ có mặt trong hệ mới sau vụ nổ (nova.js gọi take).
   main.js gọi near, grab, release khi bấm chuột hay chạm, và step, drawSeeds, draw, drawRare trong vòng lặp vẽ.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Comet = (() => {
    const FIRST = 7, REST = [18, 34];               // giây chờ sao chổi đầu tiên, rồi giữa hai lần
    const CROSS = 8.5, TOP_SPEED = 950;             // giây bay hết màn hình; tốc độ ném tối đa (px/giây)

    // glow: màu đuôi sao chổi, cũng là màu chủ đạo của hành tinh
    const RARES = [
        { type: 'crystal', name: ['HÀNH TINH PHA LÊ', 'CRYSTAL PLANET'], radius: 20, spinSpeed: 0.34, glow: [186, 140, 255], atmoColor: [196, 160, 255], debrisA: [206, 170, 255], debrisB: [120, 226, 255] },
        { type: 'aurora', name: ['HÀNH TINH CỰC QUANG', 'AURORA PLANET'], radius: 21, spinSpeed: 0.30, glow: [84, 255, 176], atmoColor: [90, 255, 190], debrisA: [96, 255, 184], debrisB: [90, 150, 255] },
        { type: 'twin', name: ['HÀNH TINH BĂNG HỎA', 'ICE-FIRE PLANET'], radius: 20, spinSpeed: 0.26, glow: [120, 206, 255], atmoColor: [150, 214, 255], debrisA: [170, 226, 255], debrisB: [255, 116, 46] }
    ].map(r => ({ ...r, rare: true }));

    let c = null, wait = FIRST, seeds = [], spin = 0;

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const between = (a, b) => a + Math.random() * (b - a);
    const rgba = (v, a) => `rgba(${v[0]}, ${v[1]}, ${v[2]}, ${a})`;
    const pan = x => (x / width) * 2 - 1;
    const free = () => RARES.filter(r => !seeds.includes(r));

    function launch() {
        const kind = free()[Math.floor(Math.random() * free().length)], right = Math.random() < 0.5, x0 = right ? width + 60 : -60, x1 = right ? -60 : width + 60;
        const top = Math.min(130, height * 0.17), low = Math.max(top + 30, currentCy - currentR * 1.45);     // bay phía trên hố đen, dưới thanh menu
        const ys = Math.random() < 0.5 ? [between(top, low), between(low, currentCy)] : [between(low, currentCy), between(top, low)];
        c = { kind, state: 'flying', u: 0, x: x0, y: ys[0], vx: 0, vy: 0, path: [[x0, ys[0]], [width / 2, top - 10], [x1, ys[1]]], trail: [], age: 0, hot: 0, size: Math.max(7, Math.min(10, Math.min(width, height) * 0.0125)) };
        Sfx.play('comet', { x: pan(x0) });
    }

    function leave() { c = null; wait = between(...REST); }

    function swallow() {
        const { kind } = c;
        seeds.push(kind);
        planetTextures[kind.type] ??= createPlanetTexture(kind.type);     // vẽ sẵn bề mặt, lúc nổ khỏi khựng
        flare = 1.3;
        for (let i = 0; i < 3; i++) shockwaves.push({ x: currentCx, y: currentCy, r: currentR * (1 + i * 0.12), maxR: currentR * (2.6 + i * 1.3), alpha: 1, color: i % 2 ? kind.debrisB : kind.glow });
        spawnSparks(currentCx, currentCy, 60, false, 2, kind.glow, kind.debrisB);
        Sfx.play('swallow', { x: 0 });
        Sfx.play('ready');
        leave();
    }

    function step(dt) {
        spin += dt;
        if (!c) {
            if (!Nova.active && !Dive.active && !Twin.active && !Solar.on && !Solar.moving && free().length && remainingPlanets > 0 && (wait -= dt) <= 0) launch();
            return;
        }
        if (Solar.on) { leave(); return; }         // Hệ Mặt Trời thật thì không có trò chụp sao chổi
        c.age += dt;
        const pull = Nova.active || Solar.moving, ox = c.x, oy = c.y;
        if (Nova.active && Nova.time >= Nova.BANG) { leave(); return; }
        if (pull && c.state !== 'thrown') c.state = 'thrown';          // hố đen hút ngược thì sao chổi cũng bị kéo vào
        if (c.state === 'flying') {
            c.u += dt / CROSS;
            const u = c.u, [a, b, d] = c.path, q = (i) => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * b[i] + u * u * d[i];
            c.x = q(0); c.y = q(1);
            if (u >= 1) { leave(); return; }
        } else if (c.state === 'held') {
            c.x += (pointer.x - c.x) * 0.3;
            c.y += (pointer.y - c.y) * 0.3;
        } else {                                                        // trôi tự do, chỉ còn lực hút của hố đen
            const dx = currentCx - c.x, dy = currentCy - c.y, d = Math.max(20, Math.hypot(dx, dy)), g = (pull ? 5200 : 640) * Math.min(3, Math.max(0.35, 160 / d));
            c.vx += dx / d * g * dt; c.vy += dy / d * g * dt;
            const drag = Math.pow(pull ? 0.05 : 0.82, dt);              // mất đà dần nên bay vòng vài lượt rồi cũng rơi vào
            c.vx *= drag; c.vy *= drag;
            c.x += c.vx * dt; c.y += c.vy * dt;
            c.free = (c.free || 0) + dt;
            if (c.free > 14 || Math.hypot(dx, dy) > Math.max(width, height) * 1.6) { leave(); return; }      // ném quá mạnh thì bay mất
        }
        if (dt > 0 && c.state !== 'thrown') { c.vx += ((c.x - ox) / dt - c.vx) * 0.35; c.vy += ((c.y - oy) / dt - c.vy) * 0.35; }
        c.trail.unshift([c.x, c.y]);
        if (c.trail.length > 46) c.trail.pop();
        const dist = Math.hypot(c.x - currentCx, c.y - currentCy);
        c.hot = clamp01(1 - (dist - currentR) / (currentR * 2.2 + 1));
        if (Math.random() < 0.3 + c.hot * 0.5) spawnSparks(c.x, c.y, 1, c.hot > 0.3, 0.3 + c.hot, c.kind.glow, [255, 255, 255]);
        if (c.state !== 'flying' && dist < Math.max(currentR, 30) * 1.06) Solar.moving ? leave() : swallow();
    }

    const near = (x, y) => !!c && c.state !== 'held' && !Nova.active && Math.hypot(x - c.x, y - c.y) < (window.matchMedia('(pointer: coarse)').matches ? 46 : 34);

    function grab(x, y) {
        if (!near(x, y)) return false;
        c.state = 'held';
        spawnSparks(c.x, c.y, 16, false, 0.9, c.kind.glow, [255, 255, 255]);
        shockwaves.push({ x: c.x, y: c.y, r: 6, maxR: 60, alpha: 0.8, color: c.kind.glow });
        Sfx.play('catch', { x: pan(c.x) });
        updatePlanetHUD(false);
        return true;
    }

    function release() {
        if (!c || c.state !== 'held') return;
        c.state = 'thrown';
        const v = Math.hypot(c.vx, c.vy), k = v > TOP_SPEED ? TOP_SPEED / v : 1;
        c.vx *= k; c.vy *= k;
        updatePlanetHUD(false);
    }

    // Đuôi: đuôi bụi cong theo đường vừa bay, đuôi khí thẳng và mảnh hơn
    function draw(ctx) {
        if (!c) return;
        const { kind, trail, size } = c, n = trail.length, fade = clamp01(c.age * 2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const [w, a, rgb] of [[2.5, 0.10, kind.glow], [1.25, 0.24, kind.glow], [0.5, 0.5, [255, 255, 255]]]) {
            for (let i = 1; i < n; i++) {
                const k = 1 - i / n;
                ctx.strokeStyle = rgba(rgb, a * k * k * fade);
                ctx.lineWidth = Math.max(0.4, size * w * (0.25 + 0.75 * k));
                ctx.beginPath(); ctx.moveTo(...trail[i - 1]); ctx.lineTo(...trail[i]); ctx.stroke();
            }
        }
        const speed = Math.hypot(c.vx, c.vy);
        if (speed > 20) {
            const len = Math.min(230, 60 + speed * 0.5), tx = c.x - c.vx / speed * len, ty = c.y - c.vy / speed * len - len * 0.12;
            const g = ctx.createLinearGradient(c.x, c.y, tx, ty);
            g.addColorStop(0, rgba(kind.debrisB, 0.55 * fade));
            g.addColorStop(1, rgba(kind.debrisB, 0));
            ctx.strokeStyle = g;
            ctx.lineWidth = size * 0.5;
            ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(tx, ty); ctx.stroke();
        }
        const r = size * (4.2 + Math.sin(spin * 7) * 0.4 + c.hot * 2), g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
        g.addColorStop(0, 'rgba(255, 255, 255, 1)');
        g.addColorStop(0.18, rgba(kind.glow, 0.95));
        g.addColorStop(0.45, rgba(kind.glow, 0.3));
        g.addColorStop(1, rgba(kind.glow, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (c.state === 'flying') {             // vòng ngắm mờ để biết là chụp được
            ctx.save();
            ctx.strokeStyle = rgba(kind.glow, (0.35 + 0.25 * Math.sin(spin * 5)) * fade);
            ctx.lineWidth = 1.2;
            ctx.setLineDash([5, 7]);
            ctx.beginPath(); ctx.arc(c.x, c.y, size * 3.1, spin, spin + Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
    }

    // Đốm sáng quay sát hố đen: mỗi đốm là một sao chổi đã nuốt, đang chờ thành hành tinh hiếm
    function drawSeeds(ctx, cx, cy, R) {
        if (Solar.on) return;
        seeds.forEach((kind, i) => {
            const a = spin * 1.5 + i * Math.PI * 2 / seeds.length, d = R * 1.2;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            for (let k = 0; k < 14; k++) {
                ctx.strokeStyle = rgba(kind.glow, 0.75 * (1 - k / 14));
                ctx.lineWidth = Math.max(0.5, R * 0.035 * (1 - k / 14));
                ctx.beginPath(); ctx.arc(cx, cy, d, a - (k + 1) * 0.05, a - k * 0.05); ctx.stroke();
            }
            const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, r = R * 0.12, g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, 'rgba(255, 255, 255, 1)');
            g.addColorStop(0.3, rgba(kind.glow, 0.9));
            g.addColorStop(1, rgba(kind.glow, 0));
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        });
    }

    // Bề mặt ba hành tinh hiếm, 256x128, mép trái nối liền mép phải
    function paint(type, ctx, W, H) {
        if (!RARES.some(r => r.type === type)) return false;
        const img = ctx.createImageData(W, H), d = img.data;
        const cells = Array.from({ length: 46 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: Math.random() }));
        const wave = (x, y, s) => Math.sin((x / W) * Math.PI * 2 * s + y * 0.09 * s) + Math.sin((x / W) * Math.PI * 4 * s - y * 0.13);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            let rgb;
            if (type === 'aurora') {
                const band = Math.pow(Math.max(0, Math.sin(y * 0.16 + wave(x, y, 1) * 0.9)), 5), pole = Math.abs(y / H - 0.5) * 2;
                rgb = [10 + band * 70 + pole * 20, 26 + band * 215 + pole * 50, 58 + band * 120 + pole * 60];
            } else {
                let a = 1e9, b = 1e9, cell;     // ô Voronoi: a là tâm gần nhất, b là tâm gần nhì, a gần bằng b là đang ở vết nứt
                for (const s of cells) {
                    let dx = Math.abs(x - s.x); if (dx > W / 2) dx = W - dx;
                    const q = dx * dx + (y - s.y) * (y - s.y);
                    if (q < a) { b = a; a = q; cell = s; } else if (q < b) b = q;
                }
                const edge = Math.sqrt(b) - Math.sqrt(a);
                if (type === 'crystal') {
                    const k = 0.45 + cell.v * 0.55 + (edge < 1.4 ? 0.5 : 0);
                    rgb = [(110 + cell.v * 90) * k, (84 + (1 - cell.v) * 130) * k, 250 * k];
                } else {                        // một nửa băng, một nửa dung nham
                    const side = Math.sin((x / W) * Math.PI * 2) * 5 + wave(x, y, 3) * 0.5, fire = 1 / (1 + Math.exp(-side * 2.2));
                    const crack = edge < 2.2 ? 1 : 0, ice = [176 + cell.v * 60 - crack * 70, 220 + cell.v * 30 - crack * 50, 255], lava = crack ? [255, 176, 60] : [86 + cell.v * 60, 22 + cell.v * 14, 12];
                    rgb = ice.map((v, i) => v * (1 - fire) + lava[i] * fire);
                }
            }
            const i = (y * W + x) * 4;
            d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
        return true;
    }

    // Phần tự phát sáng của hành tinh hiếm, và tên hiện lên lúc vừa sinh ra
    function drawRare(ctx, p) {
        if (!p.rare || p.state === 'consuming') return;
        const r = p.radius * p.scale, light = 1 - p.molten;
        ctx.save();
        ctx.translate(p.sx, p.sy);
        ctx.globalCompositeOperation = 'lighter';
        const halo = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 2.1);
        halo.addColorStop(0, rgba(p.glow, 0.34 * light));
        halo.addColorStop(1, rgba(p.glow, 0));
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2); ctx.fill();
        if (p.type === 'crystal') {             // tia lấp lánh trên các mặt pha lê
            for (let i = 0; i < 5; i++) {
                const k = Math.pow(Math.max(0, Math.sin(spin * 1.7 + i * 2.1)), 6) * light, a = i * 2.4 + 0.5, x = Math.cos(a) * r * 0.7, y = Math.sin(a) * r * 0.7, l = r * 0.75 * k;
                if (k < 0.03) continue;
                ctx.strokeStyle = `rgba(255, 255, 255, ${k})`;
                ctx.lineWidth = 1.1;
                ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); ctx.moveTo(x, y - l); ctx.lineTo(x, y + l); ctx.stroke();
            }
        } else if (p.type === 'aurora') {       // màn cực quang phất phơ quanh hai cực
            ctx.rotate(0.3);
            for (const side of [-1, 1]) for (let i = 0; i < 15; i++) {
                const u = i / 14 * 2 - 1, x = u * r * 0.72, y = side * Math.sqrt(1 - u * u * 0.52) * r * 0.86, h = r * (0.4 + 0.24 * Math.sin(spin * 2.2 + i * 0.9) + 0.14 * Math.sin(spin * 3.7 + i * 2));
                const g = ctx.createLinearGradient(x, y, x, y + side * h);
                g.addColorStop(0, rgba(p.glow, 0));
                g.addColorStop(0.28, rgba(p.glow, 0.55 * light));
                g.addColorStop(1, 'rgba(120, 90, 255, 0)');
                ctx.strokeStyle = g;
                ctx.lineWidth = r * 0.12;
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + side * h); ctx.stroke();
            }
            ctx.rotate(-0.3);
        } else {                                // vành băng và lửa rượt nhau quanh hành tinh
            ctx.rotate(-0.45);
            ctx.scale(1, 0.34);
            [[150, 220, 255], [255, 128, 50]].forEach((rgb, i) => {
                for (let k = 0; k < 16; k++) {
                    const a = spin * 1.6 + i * Math.PI - k * 0.13;
                    ctx.strokeStyle = rgba(rgb, 0.85 * light * (1 - k / 16) * (Math.sin(a) < 0 ? 0.25 : 1));     // nửa sau mờ hơn
                    ctx.lineWidth = r * 0.17 * (1 - k / 16) + 0.5;
                    ctx.beginPath(); ctx.arc(0, 0, r * 1.75, a - 0.13, a); ctx.stroke();
                }
            });
        }
        ctx.restore();
        const label = clamp01(p.molten * 4) * clamp01((1 - p.molten) * 6);
        if (label > 0.01) {
            ctx.save();
            ctx.font = '600 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = rgba([255, 255, 255], label);
            ctx.shadowColor = rgba(p.glow, label);
            ctx.shadowBlur = 12;
            const text = T(...p.name), half = ctx.measureText(text).width / 2 + 8;
            ctx.fillText(text, Math.max(half, Math.min(width - half, p.sx)), p.sy - r * 1.9 - 8);
            ctx.restore();
        }
    }

    // Giao các hành tinh hiếm đang chờ cho hệ mới
    function take() { const out = seeds; seeds = []; wait = between(...REST); return out; }

    function hint() {
        if (Solar.on) return '';
        if (c && c.state === 'flying') return T('Có sao chổi! Chụp lấy rồi ném vào hố đen', 'A comet! Catch it and throw it into the black hole');
        if (c && c.state === 'held') return T('Kéo hoặc ném sao chổi vào hố đen', 'Drag or throw the comet into the black hole');
        if (seeds.length) return T('Hút hết hành tinh vào • Hệ mới sẽ có hành tinh hiếm', 'Pull every planet in • The next system gets a rare planet');
        return '';
    }

    return { step, near, grab, release, draw, drawSeeds, drawRare, paint, take, hint, launch, get held() { return !!c && c.state === 'held'; }, get current() { return c; } };
})();
