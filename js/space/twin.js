/* Hai hố đen va nhau: một hố đen nhỏ hơn lượn vào, quay nhanh dần, nhập làm một rồi rung như chuông.
   - Sóng hấp dẫn xoắn ốc làm nền sao, chữ và nút gợn theo (uTwin, uSpiral trong shader ở index.html; đợt sóng cuối dùng chung đường của nova.js).
   - Tiếng va là tín hiệu thật GW150914 của LIGO (js/music/gw150914.wav): số liệu mở của GWOSC, gwosc.org, giấy phép CC BY 4.0,
     ghép hai trạm Hanford và Livingston, làm phẳng nhiễu và lọc 35 tới 350 Hz. Hình thì vẽ chậm lại nhiều lần cho kịp nhìn.
   - Tự diễn ra khi trang để yên một lúc (FIRST, REST, CALM), bấm nút Hai hố đen, hoặc mở trang với #hai-ho-den.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Twin = (() => {
    const INSPIRAL = 11, TAIL = 6.5;            // giây: lượn vào nhau, rồi rung và lắng xuống
    const FAR = 1.45, SPIN = 0.62;              // khoảng cách lúc đầu (theo cạnh ngắn màn hình), tốc độ quay lúc đầu (radian mỗi giây)
    const SIZE = 0.6;                           // hố đen nhỏ bằng mấy phần hố đen chính
    const FIRST = 100, REST = [420, 720], CALM = 25;        // tự diễn ra sau bao lâu, nghỉ bao lâu, và người xem phải để yên bao lâu (giây)
    const CLIP = 'js/music/gw150914.wav?v=1', PEAK = 1.0956;    // tiếng thật và giây có đỉnh sóng trong đó
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

    let t = -1, phase = 0, turns = 0, a = FAR, wait = FIRST, touched = 0, shown = null, heard = 0, said = '', phaseEnd = 0, calm = false;

    const can = () => t < 0 && !Nova.active && !Run.active && !Dive.active && !Solar.on && !Solar.moving && !Ship.on && !Globe.on && remainingPlanets > 0;
    function start(byHand) {
        if (!can()) return;
        t = 0; phase = Math.PI * 0.86; turns = 0; a = FAR; heard = 0; calm = reduceShake.matches;
        if (byHand !== false) openPanel('home');
        mouse.down = false;
        draggedPlanet = null;
        Sfx.load(CLIP);
        Sfx.play('drone');
        updatePlanetHUD(false);
    }
    function stop() {
        if (t < 0) return;
        t = -1;
        wait = REST[0] + Math.random() * (REST[1] - REST[0]);
        Nova.settle();
        updatePlanetHUD(false);
    }

    // Năng lượng mất dần theo sóng hấp dẫn nên quỹ đạo co lại, càng gần quay càng nhanh (định luật Kepler)
    function step(dt) {
        const want = can();
        if (want !== shown) { shown = want; document.getElementById('twin-btn').hidden = !want; }
        touched += dt;
        if (t < 0) {
            if (want && !reduceShake.matches && (wait -= dt) <= 0 && touched > CALM && !mouse.down && activePanel === 'home' && !Beat.on) start(false);
            return;
        }
        const before = t;
        t += dt;
        if (t < INSPIRAL) {
            a = FAR * Math.sqrt(1 - t / INSPIRAL);
            phase += Math.min(16, SPIN * (FAR / Math.max(a, 0.1)) ** 1.5) * dt;
            phaseEnd = phase;
            const lap = Math.floor(phase / Math.PI);
            if (lap !== turns) { turns = lap; Sfx.play('swing', { x: Math.cos(phase) * 0.8, level: 0.25 + 0.75 * smooth(FAR, 0.3, a) }); }
            if (!heard && t > INSPIRAL - PEAK) heard = Sfx.clip(CLIP, { level: 1.5 }) ? 1 : -1;
        }
        if (before < INSPIRAL && t >= INSPIRAL) merge();
        if (heard === 1 && t > INSPIRAL + 2.3) heard = Sfx.clip(CLIP, { level: 1.3, rate: 2 }) ? 2 : -1;
        if (before < INSPIRAL - 5 && t >= INSPIRAL - 5 && !calm) Nova.float();
        Nova.sway();
        if (hint() !== said) { said = hint(); updatePlanetHUD(false); }
        if (t > INSPIRAL + TAIL) stop();
    }
    function merge() {
        flare = calm ? 0.6 : 2.2;
        const pal = getThemeColors();
        for (let i = 0; i < 4; i++) shockwaves.push({ x: currentCx, y: currentCy, r: currentR * (0.8 + i * 0.2), maxR: Math.max(width, height) * (0.3 + i * 0.2), alpha: 1 - i * 0.15, color: i % 2 ? pal.mid : pal.core });
        for (let i = 0; i < (calm ? 8 : 40); i++) {         // tia lửa bắn ra từ mép, không từ trong lòng hố đen
            const q = i * 2.4;
            spawnSparks(currentCx + Math.cos(q) * currentR * 1.15, currentCy + Math.sin(q) * currentR * 1.15, 2, false, 2.4, pal.core, pal.mid);
        }
        Sfx.play('merge');
    }

    // ---------- hình ----------
    // Vị trí hố đen nhỏ so với tâm (trục y hướng lên), bán kính, và nó đang ở phía trước (1) hay phía sau (0)
    function spot() {
        if (t < 0 || t >= INSPIRAL) return [0, 0, 0, 0];
        const flat = 0.32, x = Math.cos(phase) * a, y = Math.sin(phase) * a * flat, c = Math.cos(-currentTilt), s = Math.sin(-currentTilt);
        return [x * c - y * s, x * s + y * c, 0.145 * SIZE * smooth(0.02, 0.2, a), smooth(0.25, -0.25, Math.sin(phase)) * smooth(0.1, 0.3, a)];
    }
    // Sóng xoắn ốc lan ra trong lúc quay: [độ méo, góc, số vòng xoắn, đã lan tới đâu]
    function spiral() {
        if (t < 0) return [0, 0, 1, 1];
        const near = smooth(FAR * 0.95, 0.2, a), out = clamp01(1 - (t - INSPIRAL) / 1.1);
        const pace = 1.05;
        return [(calm ? 0.004 : 0.024) * near * near * (t < INSPIRAL ? 1 : out), t < INSPIRAL ? 2 * phase : 2 * phaseEnd + (t - INSPIRAL) * 24, 9 + 16 * near, t < INSPIRAL ? -1 : (t - INSPIRAL) * pace];
    }
    // Đợt sóng cuối cùng lúc nhập làm một, cùng kiểu với sóng của vụ nổ (nova.js)
    function wave() {
        const age = t - INSPIRAL;
        if (t < 0 || age <= 0 || age > 3.2) return [0, 0, 1];
        const pace = Math.max(1, 0.62 * Math.max(width, height) / Math.min(width, height));
        return [age * pace * 0.85, (calm ? 0.012 : 0.085) * Math.exp(-age * 0.6) * (1 - smooth(2.1, 3.2, age)), 0.36];
    }
    // Một điểm trên màn hình bị sóng xoắn đẩy đi bao nhiêu (cho chữ, nút, tàu); công thức giống shader
    function ripple(x, y) {
        const [size, turn, tight, from] = spiral();
        if (!size) return [0, 0];
        const unit = Math.min(width, height), dx = x - currentCx, dy = currentCy - y, d = Math.max(0.01, Math.hypot(dx, dy) / unit);
        const push = Math.sin(2 * Math.atan2(dy, dx) + d * tight - turn) * size / (0.45 + d) * smooth(0.1, 0.45, d) * smooth(from, from + 0.3, d);
        return [dx / d * push, -dy / d * push];
    }
    // Hố đen lớn cũng lắc theo vì hai bên kéo nhau, rồi rung như chuông sau khi nhập
    function shape() {
        if (t < 0) return null;
        const age = t - INSPIRAL, near = smooth(FAR, 0.25, a), boom = age < 0 ? 0 : Math.exp(-age * 1.5);
        const grown = age < 0 ? 0 : 0.2 * (1 - smooth(2.2, TAIL, age)) * smooth(0, 0.25, age), ring = age < 0 ? 0 : (calm ? 0.02 : 0.11) * Math.exp(-age * 1.7) * Math.sin(age * 15);
        return {
            surge: age < 0 ? near * near * 0.9 : boom, flare: age < 0 ? 0.3 * near ** 3 : boom * 0.9, scale: 1 + grown + ring, birth: [1, 0, 1, 0], sun: 1,
            shake: calm ? 0 : age < 0 ? 5 * smooth(0.5, 0.15, a) : 15 * Math.exp(-age * 2.6), tracks: 1 - 0.6 * smooth(0, 2, t) * (1 - smooth(TAIL - 2, TAIL, age))
        };
    }
    // Tâm hố đen lớn lệch đi bao nhiêu điểm ảnh
    function lean() {
        if (t < 0 || t >= INSPIRAL + 0.6) return [0, 0];
        const [x, y] = spot(), k = -0.2 * smooth(FAR, 0.45, a) * Math.min(width, height);
        if (t < INSPIRAL) { lean.last = [x * k, -y * k]; return lean.last; }
        const back = 1 - smooth(INSPIRAL, INSPIRAL + 0.6, t);
        return (lean.last || [0, 0]).map(v => v * back);
    }
    function shade(uniforms) {
        gl.uniform4f(uniforms.uTwin, ...spot());
        gl.uniform4f(uniforms.uSpiral, ...spiral());
    }
    // Chớp sáng lúc nhập làm một
    function draw(c) {
        const age = t - INSPIRAL, k = t < 0 ? 0 : age < 0 ? smooth(-0.12, 0, age) : Math.exp(-age * 3.4);
        if (k < 0.01) return;
        const { core, mid } = getThemeColors(), r = Math.min(width, height) * (0.35 + 1.1 * Math.min(1, Math.max(0, age) * 2.2)), power = calm ? 0.3 : 0.95;
        const g = c.createRadialGradient(currentCx, currentCy, 0, currentCx, currentCy, r);
        const edge = Math.min(0.8, currentR / r);          // lòng hố đen vẫn đen
        g.addColorStop(0, `rgba(${core.join(', ')}, 0)`);
        g.addColorStop(edge * 0.94, `rgba(${core.join(', ')}, 0)`);
        g.addColorStop(edge, `rgba(${core.join(', ')}, ${k * power})`);
        g.addColorStop(edge + (1 - edge) * 0.3, `rgba(${mid.join(', ')}, ${k * power * 0.5})`);
        g.addColorStop(1, `rgba(${mid.join(', ')}, 0)`);
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = g;
        c.fillRect(0, 0, width, height);
        c.restore();
    }

    function hint() {
        if (t < 0) return '';
        if (t < INSPIRAL - 4) return T('Một hố đen khác đang lượn tới…', 'Another black hole is spiralling in…');
        if (t < INSPIRAL) return T('Hai hố đen quay quanh nhau làm không gian gợn sóng', 'Two circling black holes send ripples through space');
        if (heard === 1) return T('Bạn vừa nghe tiếng thật của hai hố đen va nhau, LIGO thu ngày 14/9/2015', 'You just heard a real black hole merger, recorded by LIGO on 14 September 2015');
        if (heard === 2) return T('Nghe lại lần nữa, tua nhanh gấp đôi cho rõ', 'Once more, at double speed so it is easier to hear');
        return t < INSPIRAL + 1.2 ? T('Hai hố đen nhập làm một', 'The two black holes become one') : T('LIGO thu được sóng từ một cú va như vậy ngày 14/9/2015', 'LIGO recorded the waves of a merger like this on 14 September 2015');
    }

    // Đèn bàn phím (keys.js): hai đốm sáng quay vào nhau rồi vòng sóng quét ra. x, y tính từ tâm theo bề rộng phím; null khi không có cảnh này
    function keys(x, y, d) {
        if (t < 0 || t > INSPIRAL + 2.4) return null;
        if (t < INSPIRAL) {
            const far = 0.4 + a * 5.6, dx = Math.cos(phase) * far, dy = -Math.sin(phase) * far * 0.42, one = Math.hypot(x - dx, y - dy), two = Math.hypot(x + dx * 0.5, y + dy * 0.5);
            return Math.exp(-((one / 0.95) ** 2)) * smooth(0, 1.5, t) + Math.exp(-((two / 1.25) ** 2)) * 0.9 + 0.22 * smooth(FAR, 0.3, a) * (0.5 + 0.5 * Math.sin(2 * Math.atan2(-y, x) + d * 1.1 - 2 * phase));
        }
        const age = t - INSPIRAL, fade = 1 - smooth(1.6, 2.4, age);
        return ((calm ? 0.4 : 1) * (Math.exp(-age * 4) + Math.exp(-(((d - age * 10) / 1.4) ** 2)) + 0.6 * Math.exp(-(((d - (age - 0.35) * 10) / 1.2) ** 2)) * (age > 0.35)) + 0.25 * Math.exp(-(((d - 2) / 0.8) ** 2))) * fade + 0.1 * (1 - fade);
    }

    for (const kind of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.addEventListener(kind, () => { touched = 0; }, { passive: true, capture: true });
    window.addEventListener('load', () => { if (location.hash === '#hai-ho-den') setTimeout(() => start(), 2500); });

    return { start, stop, step, shape, lean, spot, wave, ripple, shade, draw, hint, keys, INSPIRAL, get active() { return t >= 0; }, get busy() { return t >= 0 && t < INSPIRAL + 1; }, get time() { return t; } };
})();
