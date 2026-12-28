/* Đoạn kết khi hố đen nuốt đủ các hành tinh: hút ngược mọi thứ quanh nó, tự sụp thành một chấm sáng, nổ,
   mảnh vụn bay ra rồi va vào nhau từng cặp, lớn dần thành hệ hành tinh mới. Mỗi lần thứ tự quỹ đạo và kích cỡ một khác.
   main.js gọi step, state (hình dạng hố đen), drawUnder, drawRubble, drawOver trong vòng lặp vẽ. Giây tính từ lúc bắt đầu.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Nova = (() => {
    const PULL = 2.6, BANG = 2.95;                  // hút xong thì tối đen một nhịp rồi nổ
    const GATHER = 4.5, STAGGER = 0.4;              // mảnh vụn bắt đầu tìm nhau; hành tinh sau trễ hơn hành tinh trước
    const ROUNDS = [1.15, 0.95, 0.8, 0.65];         // thời gian mỗi vòng ghép đôi: 16 mảnh, 8, 4, 2, rồi thành hành tinh
    const BORN = BANG + 0.4, LAY = 5.3, LIT = 7.3;  // hố đen mới: xoáy khí mở ra từ một chấm, đĩa ngả xuống, vành sáng bừng lên
    const WAVE = { start: BANG + 0.12, last: 3.4, size: 0.055, length: 0.42 };  // sóng hấp dẫn: size là độ méo, length là bước sóng
    const COOL = 3.2, LEAVES = 1 << ROUNDS.length;
    const FORM = GATHER + ROUNDS.reduce((a, b) => a + b, 0);

    let t = -1, flash = 0, end = 0, streams = [], groups = [], afloat = null;

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;
    const rgba = (c, a) => `rgba(${c.map(Math.round).join(', ')}, ${a})`;
    const pan = x => (x / width) * 2 - 1;

    function start() {
        Twin.stop();
        if (reduceShake.matches) { initPlanets(Solar.next() || shuffled()); return; }
        t = 0;
        const far = Math.hypot(width, height) * 0.62;
        streams = Array.from({ length: 190 }, (_, i) => {
            const spec = PLANET_SPECS[i % PLANET_SPECS.length];
            return { a: Math.random() * Math.PI * 2, r: far * (0.25 + 0.85 * Math.random()), at: Math.random() * 1.5, len: 0.75 + Math.random() * 0.5, turn: 1.2 + Math.random() * 1.6, w: 0.6 + Math.random() * 1.8, rgb: i % 3 ? spec.debrisA : [255, 236, 205] };
        });
        Sfx.play('implode');
        updatePlanetHUD(false);
    }

    // Hệ mới: thêm hành tinh hiếm nếu có, xáo thứ tự quỹ đạo, mỗi hành tinh to nhỏ hơn cũ một chút
    function shuffled() {
        const specs = [...PLANET_SPECS, Exo.next(), ...Comet.take()], last = specs.length - 1;
        const orbits = specs.map((_, i) => [Math.random(), mix(2.05, 4.42 + (last - 5) * 0.06, i / last)]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
        return specs.map((p, i) => ({ ...p, rFactor: orbits[i], radius: p.radius * (0.85 + Math.random() * 0.35) }));
    }

    function bang() {
        flash = 1;
        flare = 1.6;
        Music.boom();
        const specs = Solar.next() || shuffled();     // lần nổ thứ ba là Hệ Mặt Trời thật
        initPlanets(specs);
        remainingPlanets = 0;
        groups = planets.map((p, g) => makeGroup(p, g));
        end = Math.max(...planets.map(p => p.formAt)) + 1.4;
        specs.forEach((p, i) => {
            spawnSparks(currentCx, currentCy, 30, false, 1.8 + i * 0.4, p.debrisA, p.debrisB);
            shockwaves.push({ x: currentCx, y: currentCy, r: 8 + i * 5, maxR: Math.max(width, height) * (0.35 + i * 0.13), alpha: 1, color: p.debrisA });
        });
        streams = [];
        updatePlanetHUD(false);
        float();
    }

    // Sóng hấp dẫn: [bán kính, biên độ, bước sóng], tính theo cạnh ngắn màn hình
    function wave() {
        if (t < 0) return Twin.wave();
        const age = t - WAVE.start;
        if ( age <= 0 || age >= WAVE.last) return [0, 0, 1];
        const pace = Math.max(1, 0.62 * Math.max(width, height) / Math.min(width, height));
        return [age * pace * 0.8, WAVE.size * Math.exp(-age * 0.55) * (1 - smooth(WAVE.last - 1.1, WAVE.last, age)), WAVE.length];
    }

    // Một điểm trên màn hình bị sóng đẩy đi bao nhiêu
    function ripple(x, y) {
        const [front, size, length] = wave(), more = Twin.ripple(x, y);        // more: sóng của hai hố đen (twin.js)
        if (!size) return more;
        const unit = Math.min(width, height), dx = x - currentCx, dy = y - currentCy, d = Math.max(1, Math.hypot(dx, dy)), q = (d / unit - front) / length;
        const push = -Math.sin(q * Math.PI * 2) * (q > 0 ? Math.exp(-q * q * 5) : Math.exp(q * 0.8)) * size / (1 + d / unit * 1.2) * smooth(0.06, 0.32, d / unit) * unit;
        return [dx / d * push + more[0], dy / d * push + more[1]];
    }

    // Tách tên thành từng chữ cái, dòng giới thiệu thành từng từ, để mỗi phần gợn riêng; sóng qua thì trả lại như cũ
    function float() {
        settle();
        const split = (el, by) => {
            const text = el.textContent.trim().replace(/\s+/g, ' ');
            el.setAttribute('aria-label', text);
            el.replaceChildren(...text.split(by).map(part => {
                if (!part.trim()) return part;
                const span = document.createElement('span');
                span.style.display = 'inline-block';
                span.textContent = part;
                return span;
            }));
            return { el, text, parts: [...el.children] };
        };
        const words = [split(document.querySelector('footer h1'), ''), split(document.querySelector('footer p'), /( )/)];
        const parts = [...words.flatMap(w => w.parts), ...document.querySelectorAll('header .glass-pill, footer .glass-pill, footer .accent-text')].filter(el => !el.closest('[hidden]') && el.offsetWidth);
        afloat = { words, parts: parts.map(el => { const b = el.getBoundingClientRect(); return { el, x: b.x + b.width / 2, y: b.y + b.height / 2 }; }) };
    }
    function settle() {
        if (!afloat) return;
        for (const { el } of afloat.parts) el.style.translate = el.style.rotate = '';
        for (const { el, text, parts } of afloat.words) {
            if (parts[0].parentNode === el) el.textContent = text;     // đổi ngôn ngữ giữa chừng thì chữ đã được thay rồi
            el.removeAttribute('aria-label');
        }
        afloat = null;
    }
    function sway() {
        if (!afloat) return;
        if (!Twin.active && (t < 0 || t > WAVE.start + WAVE.last)) { settle(); return; }
        for (const { el, x, y } of afloat.parts) {
            const [dx, dy] = ripple(x, y);
            el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
            if (el.offsetWidth < 90) el.style.rotate = `${(dx * 0.5).toFixed(2)}deg`;
        }
    }

    // Cây ghép đôi: tầng 0 là 16 mảnh nhỏ, hai mảnh kề nhau đâm vào nhau thành một mảnh ở tầng trên
    function makeGroup(p, g) {
        p.formAt = FORM + g * STAGGER;
        const reach = Math.min(width, height), body = Math.max(p.radius, 7), spread = 34 + body * 2.6;
        const levels = [Array.from({ length: LEAVES }, () => {
            const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * spread, q = Math.random() * Math.PI * 2;
            return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7, born: BANG, q, far: reach * (0.16 + 0.5 * Math.random()), drift: (Math.random() - 0.5) * 0.5 };
        })];
        let time = GATHER + g * STAGGER;
        for (let r = 1; r <= ROUNDS.length; r++) {
            time += ROUNDS[r - 1];
            const last = r === ROUNDS.length;
            levels.push(Array.from({ length: LEAVES >> r }, (_, j) => {
                const [m, n] = [levels[r - 1][j * 2], levels[r - 1][j * 2 + 1]];
                return { x: last ? 0 : (m.x + n.x) * 0.42, y: last ? 0 : (m.y + n.y) * 0.42, born: last ? p.formAt : time - Math.random() * 0.32, done: false };
            }));
        }
        levels.forEach((level, r) => level.forEach((node, i) => {
            const up = levels[r + 1] && levels[r + 1][i >> 1];
            node.dies = up ? up.born : Infinity;
            node.to = up || node;
            node.size = body * Math.cbrt((1 << r) / LEAVES) * (r ? 0.9 + Math.random() * 0.2 : 0.45 + Math.random() ** 2 * 1.1);
            node.spin = (Math.random() - 0.5) * 5 / (r + 1);
            node.rgb = Math.random() < 0.5 ? p.debrisA : p.debrisB;
            const rough = 0.42 / (r + 1);           // mảnh càng lớn càng tròn
            node.pts = Array.from({ length: 9 }, (_, k) => { const a = k / 9 * Math.PI * 2, d = 1 - Math.random() * rough; return [Math.cos(a) * d, Math.sin(a) * d]; });
        }));
        return { p, levels, start: GATHER + g * STAGGER };
    }

    function place(group, node, level) {
        const { p } = group, near = level ? node.born : group.start, k = clamp01((t - near) / (node.dies - near)), e = k * k * k;    // càng gần nhau càng rơi nhanh
        const swirl = Math.sin(k * Math.PI) * 0.35, dx = node.to.x - node.x, dy = node.to.y - node.y;
        let x = p.sx + node.x + dx * e - dy * swirl, y = p.sy + node.y + dy * e + dx * swirl;
        if (!level) {       // từ vụ nổ bay ra, rồi bị kéo về quỹ đạo của hành tinh sắp thành
            const age = t - BANG, d = node.far * (1 - Math.exp(-age * 1.9)), a = node.q + node.drift * age, home = smooth(BANG + 0.7, group.start + 0.7, t);
            x = mix(currentCx + Math.cos(a) * d, x, home);
            y = mix(currentCy + Math.sin(a) * d * 0.72, y, home);
        }
        return [x, y];
    }

    function step(dt) {
        flash *= Math.pow(0.05, dt);
        if (t < 0) return;
        const before = t;
        t += dt;
        if (before < BANG && t >= BANG) bang();
        sway();
        if (before < BORN && t >= BORN) Sfx.play('pull');
        if (before < LIT && t >= LIT) {
            flare = 1.5;
            shockwaves.push({ x: currentCx, y: currentCy, r: currentR, maxR: currentR * 5, alpha: 0.9, color: [255, 206, 140] });
            Sfx.play('bloom', { level: 0.7 });
        }
        for (const group of groups) for (let r = 1; r < group.levels.length; r++) for (const node of group.levels[r]) {
            if (node.done || t < node.born) continue;
            node.done = true;
            const last = r === ROUNDS.length, [x, y] = last ? [group.p.sx, group.p.sy] : place(group, node, r), { p } = group;
            spawnSparks(x, y, last ? 34 : 4 + r * 3, false, last ? 1.25 : 0.35 + r * 0.15, p.debrisA, [255, 176, 84]);
            shockwaves.push({ x, y, r: 2, maxR: last ? Math.max(p.radius, 7) * 5 : 10 + r * 9, alpha: last ? 0.95 : 0.5, color: last ? p.debrisA : [255, 190, 110] });
            if (last) {
                p.formAt = null;
                p.molten = 1;
                remainingPlanets++;
                updatePlanetHUD(true);
                Sfx.play('form', { x: pan(x), level: Math.min(1.2, Math.max(0.35, p.radius / 24)) });
                if (p.rare) Sfx.play('rare', { x: pan(x) });
            } else Sfx.play('crash', { x: pan(x), level: 0.25 + r * 0.2 });
        }
        if (t > BANG && t >= end) { t = -1; groups = []; Sfx.play('bloom'); updatePlanetHUD(false); }
    }

    // Hành tinh vừa thành còn nóng chảy, nguội dần
    const cool = (p, dt) => { if (p.molten) p.molten = Math.max(0, p.molten - dt / COOL); };

    // Hình dạng hố đen: phình, sụp thành chấm, rồi sinh lại từ một xoáy khí nhỏ, vừa quay vừa lớn dần
    function state() {
        if (t < 0) return null;
        const load = smooth(0, PULL * 0.8, t), crush = smooth(PULL - 0.75, PULL, t), back = smooth(BANG + 0.7, LIT, t);
        const boiling = t < BANG, age = Math.max(0, t - BORN), lie = smooth(LAY, LIT, t);
        return {
            surge: boiling ? load * 2.2 : 0.6 * (1 - back), flare: boiling ? load * load * 1.6 : 0.5 * (1 - back),
            scale: boiling ? (1 + 0.14 * load) * (1 - 0.97 * crush) : 0.02 + 0.5 * smooth(BORN, LAY + 0.4, t) + 0.48 * smooth(LAY, LIT, t),
            birth: boiling ? [1, 0, 1, 0] : [lie, smooth(BORN, BORN + 0.5, t) * (1 - smooth(LAY + 0.9, LIT + 0.3, t)), 0.12 + 3.7 * (1 - Math.exp(-age * 0.95)), age * 1.3 + 5.5 * (1 - Math.exp(-age))],
            sun: boiling ? 1 : smooth(BORN + 0.4, LIT, t),     // Mặt Trời mới (solar.js): đỏ mờ rồi bừng sáng
            shake: boiling ? load * load * 9 * (1 - smooth(PULL - 0.1, PULL + 0.05, t)) : 16 * (1 - smooth(BANG, BANG + 0.9, t)),
            tracks: t < BANG ? 1 - smooth(0, 1, t) : smooth(LAY + 0.8, FORM, t)
        };
    }

    // Bụi và ánh sáng bị hút ngược vào, rồi màn hình tối dần chỉ còn chấm sáng ở tâm
    function drawUnder(c, cx, cy) {
        if (t < 0 || t >= BANG) return;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.lineCap = 'round';
        for (const s of streams) {
            const k = (t - s.at) / s.len;
            if (k <= 0 || k >= 1) continue;
            const at = q => { const e = clamp01(q), r = s.r * (1 - e * e * e), a = s.a + s.turn * e * e; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8]; };
            c.strokeStyle = rgba(s.rgb, Math.min(1, k * 4) * 0.75);
            c.lineWidth = s.w * (1.2 - k * 0.5);
            c.beginPath();
            c.moveTo(...at(k - 0.12));
            for (let q = 5; q >= 0; q--) c.lineTo(...at(k - q * 0.02));
            c.stroke();
        }
        for (let i = 0; i < 6; i++) {       // vòng sáng co lại
            const k = (t - 0.2 - i * 0.34) / 0.95;
            if (k <= 0 || k >= 1) continue;
            c.strokeStyle = rgba([255, 200, 130], Math.sin(k * Math.PI) * 0.5);
            c.lineWidth = 1 + 2.5 * k;
            c.beginPath(); c.arc(cx, cy, Math.max(width, height) * 0.6 * (1 - k * k), 0, Math.PI * 2); c.stroke();
        }
        c.restore();
        const dark = smooth(PULL - 1.1, PULL, t);
        if (dark > 0) {
            const g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * mix(1.1, 0.03, dark));
            g.addColorStop(0, `rgba(2, 3, 7, ${smooth(PULL - 0.15, PULL, t)})`);
            g.addColorStop(1, `rgba(2, 3, 7, ${dark})`);
            c.fillStyle = g;
            c.fillRect(0, 0, width, height);
        }
        const dot = smooth(PULL - 0.2, PULL, t);
        if (dot > 0) {
            const beat = 1 + 0.5 * Math.sin(t * 60), len = Math.min(width, height) * 0.35 * smooth(PULL, BANG, t);
            const g = c.createRadialGradient(cx, cy, 0, cx, cy, 16 * beat);
            g.addColorStop(0, `rgba(255, 255, 255, ${dot})`);
            g.addColorStop(0.3, `rgba(255, 214, 150, ${dot * 0.7})`);
            g.addColorStop(1, 'rgba(255, 140, 50, 0)');
            c.fillStyle = g;
            c.beginPath(); c.arc(cx, cy, 16 * beat, 0, Math.PI * 2); c.fill();
            c.strokeStyle = `rgba(255, 236, 205, ${dot * 0.8})`;
            c.lineWidth = 1.2;
            c.beginPath(); c.moveTo(cx - len, cy); c.lineTo(cx + len, cy); c.stroke();
        }
    }

    // Vệt lửa kéo sau mảnh vụn lúc vừa bị hất ra
    function drawTrail(c, cx, cy, x, y, node, age) {
        const back = 0.42 * Math.exp(-age * 1.9), tx = mix(x, cx, back), ty = mix(y, cy, back), a = (1 - age / 1.5) * 0.8;
        const g = c.createLinearGradient(x, y, tx, ty);
        g.addColorStop(0, `rgba(255, 214, 140, ${a})`);
        g.addColorStop(0.4, `rgba(255, 120, 40, ${a * 0.5})`);
        g.addColorStop(1, 'rgba(255, 70, 10, 0)');
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = g;
        c.lineCap = 'round';
        c.lineWidth = node.size * 1.3;
        c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
        c.restore();
    }

    function drawChunk(c, x, y, node, heat, light) {
        const r = node.size;
        c.save();
        if (heat > 0.03) {
            c.globalCompositeOperation = 'lighter';
            const g = c.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4);
            g.addColorStop(0, `rgba(255, 170, 80, ${0.75 * heat})`);
            g.addColorStop(1, 'rgba(255, 90, 20, 0)');
            c.fillStyle = g;
            c.beginPath(); c.arc(x, y, r * 2.4, 0, Math.PI * 2); c.fill();
            c.globalCompositeOperation = 'source-over';
        }
        const lx = Math.cos(light) * r * 0.55, ly = Math.sin(light) * r * 0.55, base = node.rgb;
        const g = c.createRadialGradient(x + lx, y + ly, r * 0.1, x, y, r * 1.25);
        g.addColorStop(0, rgba(base.map((v, i) => mix(v * 0.85, [255, 226, 160][i], heat)), 1));
        g.addColorStop(0.55, rgba(base.map((v, i) => mix(v * 0.42, [255, 150, 58][i], heat)), 1));
        g.addColorStop(1, rgba(base.map((v, i) => mix(v * 0.10, [196, 58, 14][i], heat)), 1));
        c.fillStyle = g;
        c.translate(x, y);
        c.rotate(t * node.spin + node.size);
        c.beginPath();
        node.pts.forEach((p, i) => (i ? c.lineTo(p[0] * r, p[1] * r) : c.moveTo(p[0] * r, p[1] * r)));
        c.closePath();
        c.fill();
        c.restore();
    }

    // behind: vẽ lượt các mảnh nằm sau hố đen (bị hố đen che) hay lượt nằm trước
    function drawRubble(c, cx, cy, R, behind) {
        if (t < BANG || !groups.length) return;
        c.save();
        if (behind) { c.beginPath(); c.rect(0, 0, width, height); c.arc(cx, cy, R * 1.012, 0, Math.PI * 2, true); c.clip('evenodd'); }
        for (const group of groups) {
            if (!group.p.formAt || group.p.depthZ > 0 !== behind) continue;
            group.levels.forEach((level, r) => {
                for (const node of level) {
                    if (t < node.born || t >= node.dies || r === ROUNDS.length) continue;
                    const [x, y] = place(group, node, r), age = t - node.born;
                    if (!r && age < 1.5) drawTrail(c, cx, cy, x, y, node, age);
                    // mảnh bay ngang trước xoáy khí thì mờ đi, không che mất hố đen đang sinh ra
                    c.globalAlpha = mix(1, mix([0.12, 0.2, 0.45, 0.8][r], 1, smooth(0.14, 0.36, Math.hypot(x - cx, y - cy) / Math.min(width, height))), smooth(BORN, BORN + 0.6, t));
                    drawChunk(c, x, y, node, Math.max(mix(0.55, 0.3, smooth(LAY, LIT, t)), 1 - age / (r ? 1.1 : 2.4)), Math.atan2(cy - y, cx - x));
                }
            });
        }
        c.restore();
    }

    // Lớp dung nham trên hành tinh mới thành
    function drawMolten(c, p) {
        if (!p.molten) return;
        const r = p.radius * p.scale, m = p.molten;
        c.save();
        c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, r * (1.3 + 1.2 * m));
        g.addColorStop(0, `rgba(255, 220, 150, ${0.95 * m})`);
        g.addColorStop(0.45, `rgba(255, 120, 40, ${0.85 * m})`);
        g.addColorStop(1, 'rgba(255, 60, 10, 0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(p.sx, p.sy, r * (1.3 + 1.2 * m), 0, Math.PI * 2); c.fill();
        c.restore();
    }

    // Chớp sáng loang từ tâm ra
    function drawOver(c, cx, cy) {
        if (flash < 0.01) return;
        c.save();
        c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * (0.35 + 0.45 * flash));
        g.addColorStop(0, rgba([255, mix(150, 250, flash), mix(60, 238, flash)], flash));
        g.addColorStop(0.35, rgba([255, mix(110, 206, flash), mix(30, 130, flash)], flash * 0.7));
        g.addColorStop(1, 'rgba(255, 110, 30, 0)');
        c.fillStyle = g;
        c.fillRect(0, 0, width, height);
        c.restore();
    }

    function hint() {
        if (t < 0) return '';
        if (t < BANG && Solar.on) return T('Mặt Trời co sập lại thành một chấm…', 'The Sun collapses to a single point…');
        if (t < BANG) return T('Hố đen hút ngược mọi thứ vào tâm…', 'The black hole pulls everything back in…');
        if (t < GATHER) return T('Vụ nổ hất mảnh vụn ra khắp nơi…', 'Debris flies out in every direction…');
        if (Solar.on) return T('Khí bụi co lại thành Mặt Trời và 8 hành tinh thật…', 'Gas and dust become the real Sun and 8 planets…');
        return T('Mảnh vụn va vào nhau thành hành tinh mới…', 'Debris collides and builds new planets…');
    }

    return { start, step, state, wave, ripple, float, settle, sway, cool, hint, drawUnder, drawRubble, drawMolten, drawOver, BANG, GATHER, get active() { return t >= 0; }, get time() { return t; } };
})();
