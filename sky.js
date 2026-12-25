/* Vật thể ghé qua Battleworld: thiên thạch (lướt qua hoặc đâm vào hành tinh) và kén cứu sinh búp sen SEN-07 (hiếm).
   Chỗ va chạm để lại vết trên bề mặt, xoay theo hành tinh rồi nguội dần.
   Tọa độ tính theo bán kính hành tinh, gốc là tâm hành tinh.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Sky = (() => {
    const GAP = [9, 20];                    // giây giữa hai đợt thiên thạch
    const HIT_CHANCE = 0.4;                 // tỉ lệ đâm vào hành tinh
    const POD_CHANCE = 0.16, POD_REST = 45; // mỗi đợt có 16% là kén cứu sinh, và cách nhau ít nhất 45 giây
    const POD_FLY = 6.2, SCAR = 12, BLOOM = 16;
    const FIRE = [255, 150, 60], EMBER = [255, 96, 40], JADE = [94, 234, 212], CORAL = [255, 138, 120];

    let rocks = [], scars = [], pod = null, wait = 8, sincePod = 30, clock = 0;
    let half = { x: 2.4, y: 1.7 };          // nửa khung hình, tính bằng bán kính hành tinh

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;
    const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
    const pan = x => x / half.x;

    function reset() { rocks = []; scars = []; pod = null; wait = 8; sincePod = 30; }

    function meteor(hit = Math.random() < HIT_CHANCE, size = 0.055 + Math.random() * 0.05, late = 0) {
        const side = Math.random() < 0.5 ? -1 : 1, sx = side * (half.x + 0.4), sy = -half.y * (0.35 + Math.random() * 0.75);
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.68;
        const to = hit ? [Math.cos(a) * r, Math.sin(a) * r] : [-side * (half.x + 0.6), sy + 0.5 + Math.random() * 1.5];
        rocks.push({
            hit, size, t: -late, len: hit ? 1.5 + Math.random() * 0.5 : 2.2 + Math.random() * 1.2, from: [sx, sy], to, bend: (Math.random() - 0.5) * 0.5,
            behind: !hit && Math.random() < 0.5, spin: (Math.random() - 0.5) * 9, trail: [], heard: false,
            pts: Array.from({ length: 9 }, (_, i) => { const q = i / 9 * Math.PI * 2, d = 0.72 + Math.random() * 0.34; return [Math.cos(q) * d, Math.sin(q) * d]; }),
            holes: Array.from({ length: 3 }, () => [(Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.9, 0.12 + Math.random() * 0.14])
        });
    }

    function shower(n = 9) {
        for (let i = 0; i < n; i++) meteor(i % 3 === 0, 0.03 + Math.random() * 0.07, i * 0.28 + Math.random() * 0.2);
        wait = Math.max(wait, 9);
    }

    function lotusPod() {
        if (pod) return;
        const side = Math.random() < 0.5 ? -1 : 1;
        pod = { t: 0, side, to: [side * (0.1 + Math.random() * 0.3), -0.1 + Math.random() * 0.3], x: 9, y: 9, trail: [], beep: 0 };
        sincePod = 0;
        Sfx.play('thrust', { x: side * 0.8 });
    }

    const scar = (x, y, size, kind, life) => scars.push({ s: Battleworld.pin(x, y), size, kind, life, t: 0, seed: Math.random() * 9 });

    function strike(m) {
        const [x, y] = m.to, big = m.size / 0.08;
        Skirmish.burst(x, y, FIRE, 34, 1.1 * big);
        Skirmish.burst(x, y, [255, 230, 180], 14, 0.6 * big);
        Skirmish.ring(x, y, FIRE, 0.45 * big);
        Skirmish.jolt(9 * big);
        scar(x, y, 0.10 + m.size * 0.9, 'burn', SCAR);
        Sfx.play('boom', { x: pan(x), level: Math.min(1, 0.6 * big) });
    }

    // ready: hành tinh đã ráp xong và không có gì cần nhường chỗ; busy: đang điều khiển nhân vật thì kén chờ
    function step(dt, ready, busy) {
        clock += dt;
        sincePod += dt;
        if (ready && (wait -= dt) <= 0) {
            wait = GAP[0] + Math.random() * (GAP[1] - GAP[0]);
            if (!busy && sincePod > POD_REST && Math.random() < POD_CHANCE) lotusPod();
            else if (Math.random() < 0.18) shower(5);
            else meteor();
        }
        for (const m of rocks) {
            m.t += dt;
            if (m.t < 0) continue;
            if (!m.heard) { m.heard = true; Sfx.play('whoosh', { x: pan(m.from[0]), level: m.size * 9 }); }
            const k = clamp01(m.t / m.len), e = m.hit ? Math.pow(k, 1.5) : k, b = Math.sin(k * Math.PI) * m.bend;
            m.x = mix(m.from[0], m.to[0], e);
            m.y = mix(m.from[1], m.to[1], e) + b;
            m.trail.push([m.x, m.y]);
            if (m.trail.length > 20) m.trail.shift();
            if (k >= 1) { m.over = true; if (m.hit) strike(m); }
        }
        rocks = rocks.filter(m => !m.over);
        for (const s of scars) s.t += dt;
        scars = scars.filter(s => s.t < s.life);
        if (pod) stepPod(dt);
    }

    function stepPod(dt) {
        pod.t += dt;
        const k = clamp01(pod.t / POD_FLY), e = k * k * (2.2 - 1.2 * k), s = pod.side;
        const x0 = s * (half.x + 0.3), y0 = -half.y * 0.75, x1 = -s * Math.min(1.5, half.x * 0.7), y1 = -Math.min(1.35, half.y * 0.7), u = 1 - e;
        const px = pod.x, py = pod.y, shiver = smooth(0.55, 0.9, k) * 0.012;
        pod.x = u * u * x0 + 2 * u * e * x1 + e * e * pod.to[0] + (Math.random() - 0.5) * shiver;
        pod.y = u * u * y0 + 2 * u * e * y1 + e * e * pod.to[1] + (Math.random() - 0.5) * shiver;
        if (pod.trail.length) pod.rot = Math.atan2(pod.y - py, pod.x - px);
        pod.trail.push([pod.x, pod.y]);
        if (pod.trail.length > 34) pod.trail.shift();
        if ((pod.beep -= dt) < 0 && k < 0.95) { pod.beep = 0.95; Sfx.play('beacon', { x: pan(pod.x) }); }
        if (k < 1) return;
        const [x, y] = pod.to;
        Skirmish.burst(x, y, JADE, 26, 0.7);
        Skirmish.burst(x, y, CORAL, 22, 0.5);
        Skirmish.ring(x, y, JADE, 0.5);
        Skirmish.jolt(6);
        scar(x, y, 0.13, 'lotus', BLOOM);
        Sfx.play('hit', { x: pan(x) });
        Sfx.play('bloom', { x: pan(x) });
        pod = null;
    }

    // ---------------------------------------------------------------- vẽ
    function drawTail(c, trail, width, hot, cool) {
        for (let i = 1; i < trail.length; i++) {
            const k = i / trail.length;
            c.strokeStyle = rgba(k > 0.72 ? hot : cool, k * k * 0.75);
            c.lineWidth = width * k;
            c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.stroke();
        }
    }

    function drawRock(c, m, orb) {
        c.globalCompositeOperation = 'lighter';
        drawTail(c, m.trail, m.size * 2.1, [255, 214, 140], EMBER);
        orb(c, m.x, m.y, m.size * 2.6, FIRE, 0.75);
        c.globalCompositeOperation = 'source-over';
        c.save();
        c.translate(m.x, m.y);
        c.rotate(m.t * m.spin);
        c.scale(m.size, m.size);
        const g = c.createRadialGradient(-0.3, -0.3, 0.1, 0, 0, 1.1);
        g.addColorStop(0, '#8d7466'); g.addColorStop(0.6, '#4a3a35'); g.addColorStop(1, '#1f1716');
        c.fillStyle = g;
        c.beginPath();
        m.pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
        c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255, 170, 90, 0.8)'; c.lineWidth = 0.09; c.stroke();
        c.fillStyle = 'rgba(12, 8, 8, 0.55)';
        for (const [x, y, r] of m.holes) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
        c.restore();
    }

    // Kén búp sen: năm cánh vỏ sứ ngọc khép quanh khoang tròn, đuôi có hai lá làm cánh lái
    function drawPod(c, r, open, glow, orb) {
        c.save();
        c.scale(r, r);
        for (const s of [-1, 1]) {
            c.fillStyle = '#1f8f86';
            c.beginPath(); c.moveTo(-0.75, s * 0.22); c.quadraticCurveTo(-1.25, s * 0.95, -1.75, s * 0.72); c.quadraticCurveTo(-1.35, s * 0.35, -1.0, s * 0.05); c.fill();
        }
        c.fillStyle = '#33424c';
        c.beginPath(); c.roundRect(-1.12, -0.3, 0.42, 0.6, 0.12); c.fill();
        for (const [q, tone] of [[-1, '#b9ded8'], [1, '#8fc7c0'], [-0.5, '#d9f1ec'], [0.5, '#b4dcd5'], [0, '#f2fffb']]) {
            c.save();
            c.translate(-0.8, 0);
            c.rotate(q * (0.16 + open * 1.25));
            c.fillStyle = tone;
            c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.35, -0.66, 1.3, -0.62, 2.05, 0); c.bezierCurveTo(1.3, 0.62, 0.35, 0.66, 0, 0); c.fill();
            c.strokeStyle = 'rgba(20, 90, 88, 0.55)'; c.lineWidth = 0.035; c.stroke();
            c.fillStyle = 'rgba(255, 128, 110, 0.9)';
            c.beginPath(); c.moveTo(1.62, -0.24); c.quadraticCurveTo(1.86, -0.12, 2.05, 0); c.quadraticCurveTo(1.86, 0.12, 1.62, 0.24); c.quadraticCurveTo(1.74, 0, 1.62, -0.24); c.fill();
            c.restore();
        }
        c.fillStyle = '#16323a';
        c.beginPath(); c.arc(0.02, 0, 0.30, 0, Math.PI * 2); c.fill();
        c.globalCompositeOperation = 'lighter';
        orb(c, 0.02, 0, 0.42 + glow * 0.3, [255, 214, 130], 0.75 + glow * 0.25);
        c.restore();
    }

    // Vết trên bề mặt: tính lại chỗ đứng mỗi khung hình vì hành tinh xoay, nằm mặt sau thì không vẽ
    function drawScars(c, orb) {
        for (const s of scars) {
            const p = Battleworld.unpin(s.s);
            if (p.z < 0.08) continue;
            const cool = s.t / s.life, al = Math.min(1, s.t * 6) * (1 - smooth(0.6, 1, cool)) * smooth(0.08, 0.3, p.z);
            c.save();
            c.translate(p.x, p.y);
            c.rotate(Math.atan2(p.y, p.x));
            c.scale(Math.max(0.12, p.z), 1);
            if (s.kind === 'burn') {
                c.globalCompositeOperation = 'source-over';
                c.fillStyle = `rgba(14, 8, 8, ${0.6 * al})`;
                c.beginPath(); c.arc(0, 0, s.size * 0.75, 0, Math.PI * 2); c.fill();
                c.globalCompositeOperation = 'lighter';
                orb(c, 0, 0, s.size * (1.5 - cool * 0.7), FIRE, al * (1 - cool) * 0.95);
                for (let i = 0; i < 7; i++) {
                    const q = i / 7 * Math.PI * 2 + s.seed, l = s.size * (1.1 + 0.6 * Math.sin(i * 5 + s.seed));
                    c.strokeStyle = rgba([255, 170, 80], al * (1 - cool) * 0.9);
                    c.lineWidth = 0.012 * (1 - cool * 0.6);
                    c.beginPath(); c.moveTo(Math.cos(q) * s.size * 0.4, Math.sin(q) * s.size * 0.4); c.lineTo(Math.cos(q + 0.18) * l * 0.75, Math.sin(q + 0.18) * l * 0.75); c.lineTo(Math.cos(q) * l, Math.sin(q) * l); c.stroke();
                }
            } else {        // kén mở cánh, đoá sen ánh sáng nở quanh chỗ rơi
                const open = smooth(0.8, 3.2, s.t), beat = 0.5 + 0.5 * Math.sin(s.t * 3);
                c.globalCompositeOperation = 'lighter';
                for (const [n, len, rgb] of [[12, 0.40, CORAL], [8, 0.27, JADE]]) for (let i = 0; i < n; i++) {
                    c.save();
                    c.rotate(i / n * Math.PI * 2 + s.t * 0.06);
                    const L = len * open, w = L * 0.26;
                    c.fillStyle = rgba(rgb, al * (0.26 + 0.1 * beat));
                    c.strokeStyle = rgba(rgb, al * 0.75); c.lineWidth = 0.006;
                    c.beginPath(); c.moveTo(0.04, 0); c.quadraticCurveTo(L * 0.5, w, L, 0); c.quadraticCurveTo(L * 0.5, -w, 0.04, 0); c.fill(); c.stroke();
                    c.restore();
                }
                const wave = (s.t * 0.5) % 1;
                c.strokeStyle = rgba(JADE, al * (1 - wave) * 0.7); c.lineWidth = 0.008;
                c.beginPath(); c.arc(0, 0, 0.1 + wave * 0.45, 0, Math.PI * 2); c.stroke();
                c.globalCompositeOperation = 'source-over';
                c.globalAlpha *= al;
                c.rotate(-Math.PI / 2 + 0.3);
                drawPod(c, 0.062, open, beat, orb);
            }
            c.restore();
        }
    }

    function draw(o, PR, pen) {
        half = { x: o.width / 2 / PR, y: o.cy / PR };
        if (!rocks.length && !scars.length && !pod) return;
        const c = o.ctx;
        c.save();
        c.translate(o.cx, o.cy);
        c.scale(PR, PR);
        c.lineCap = c.lineJoin = 'round';
        drawScars(c, pen.orb);
        for (const m of rocks) {
            if (!m.trail.length) continue;
            c.save();
            if (m.behind) { c.beginPath(); c.rect(-20, -20, 40, 40); c.arc(0, 0, 1.0, 0, Math.PI * 2, true); c.clip('evenodd'); }
            drawRock(c, m, pen.orb);
            c.restore();
        }
        let tag = null;
        if (pod && pod.trail.length > 1) {
            const k = pod.t / POD_FLY, r = mix(0.115, 0.06, smooth(0.45, 1, k)), burn = smooth(0.55, 0.85, k), jet = 0.6 + 0.4 * Math.sin(clock * 31) * Math.sin(clock * 7);
            const bx = pod.x - Math.cos(pod.rot) * r * 1.3, by = pod.y - Math.sin(pod.rot) * r * 1.3;
            c.globalCompositeOperation = 'lighter';
            drawTail(c, pod.trail, r * (0.7 + burn), burn > 0.3 ? [255, 190, 130] : [180, 255, 240], burn > 0.3 ? EMBER : JADE);
            pen.orb(c, bx, by, r * (1.0 + jet), JADE, 0.9);
            c.globalCompositeOperation = 'source-over';
            c.save();
            c.translate(pod.x, pod.y);
            c.rotate(pod.rot);
            drawPod(c, r, 0, 0.5 + 0.5 * Math.sin(clock * 6.6), pen.orb);
            c.restore();
            c.globalCompositeOperation = 'lighter';
            pen.orb(c, pod.x + Math.cos(pod.rot) * r, pod.y + Math.sin(pod.rot) * r, r * 2.3, FIRE, burn * 0.7);
            tag = { name: T('KÉN CỨU SINH SEN-07', 'LIFE POD SEN-07'), rgb: JADE, x: pod.x, y: pod.y + 0.01, a: smooth(0.12, 0.25, k) * (1 - smooth(0.6, 0.75, k)) };
        }
        c.restore();
        if (tag) pen.drawLabel(o, PR, tag, tag.a);
    }

    return { reset, step, draw, meteor, shower, lotusPod, get busy() { return !!pod; }, get state() { return { rocks, scars, pod }; } };
})();
