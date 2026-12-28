/* Hai hố đen va nhau: một hố đen nhỏ hơn lượn vào, quay nhanh dần, nhập làm một rồi rung như chuông.
   - Cả hai cùng quay quanh tâm chung, trên cùng một mặt phẳng với hai đĩa khí. Lại gần thì đĩa khí bị kéo mất phần ngoài, thành hai vệt xoáy
     nối hai bên; sát nhau thì hai cái bóng chảy vào nhau (uPair, uTwin trong shader). Nhập xong đĩa khí đầy lại từ trong ra.
   - Sóng hấp dẫn xoắn ốc làm nền sao, chữ và nút gợn theo (uSpiral trong shader ở index.html; đợt sóng cuối dùng chung đường của nova.js).
   - Tiếng va là tín hiệu thật GW150914 của LIGO (js/music/gw150914.wav): số liệu mở của GWOSC, gwosc.org, giấy phép CC BY 4.0,
     ghép hai trạm Hanford và Livingston, làm phẳng nhiễu và lọc 35 tới 350 Hz. Hình thì vẽ chậm lại nhiều lần cho kịp nhìn.
   - Tự diễn ra khi trang để yên một lúc (FIRST, REST, CALM), bấm nút Hai hố đen, hoặc mở trang với #hai-ho-den.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Twin = (() => {
    const INSPIRAL = 11, TAIL = 6.5;            // giây: lượn vào nhau, rồi rung và lắng xuống
    const SPIN = 0.6, MATE = 0.7;               // tốc độ quay lúc đầu (radian mỗi giây); hố đen nhỏ bằng mấy phần hố đen chính (bán kính tỉ lệ với khối lượng)
    const FIRST = 100, REST = [420, 720], CALM = 25;        // tự diễn ra sau bao lâu, nghỉ bao lâu, và người xem phải để yên bao lâu (giây)
    const CLIP = 'js/music/gw150914.wav?v=1', PEAK = 1.0956;    // tiếng thật và giây có đỉnh sóng trong đó
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

    let t = -1, phase = 0, turns = 0, FAR = 0.88, a = FAR, wait = FIRST, touched = 0, shown = null, heard = 0, said = '', phaseEnd = 0, calm = false;

    const can = () => t < 0 && !Nova.active && !Run.active && !Dive.active && !Solar.on && !Solar.moving && !Ship.on && !Globe.on && remainingPlanets > 0;
    function start(byHand) {
        if (!can()) return;
        t = 0; phase = 0.5; turns = 0; a = FAR = Math.min(0.88, 0.62 * width / Math.min(width, height)); heard = 0; calm = reduceShake.matches;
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
            a = FAR * Math.sqrt(1 - t / INSPIRAL);       // tới 0 đúng lúc nhập làm một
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
        Sfx.play('merge');
    }

    // ---------- hình ----------
    // Hai hố đen, hai đĩa khí và quỹ đạo nằm chung một mặt phẳng, nghiêng như đĩa của hố đen chính. Trục y hướng lên, tính theo cạnh ngắn.
    const lie = () => 1 - 0.42 * smooth(0, 3, t) * (1 - smooth(INSPIRAL + 1.6, INSPIRAL + TAIL - 0.8, t));       // máy quay nhấc lên cao để thấy rõ vòng quay
    const size = () => 1 - 0.24 * smooth(0, 3, t) * (1 - smooth(INSPIRAL - 0.15, INSPIRAL + 0.5, t));             // máy quay lùi ra; nhập xong hố đen to lên
    function arm() {        // từ hố lớn tới hố nhỏ
        const flat = 0.94 + (currentPitch - 0.94) * lie(), far = a + 0.45 * (1 - smooth(0, 3.2, t)), roll = -(currentTilt + mouse.x * 0.04), c = Math.cos(roll), s = Math.sin(roll);
        const x = Math.cos(phase) * far, y = Math.sin(phase) * far * flat;
        return [x * c - y * s, x * s + y * c];
    }
    const share = () => MATE / (1 + MATE) * smooth(0.3, 3.5, t);         // hố lớn cũng quay quanh tâm chung, lệch theo tỉ lệ khối lượng
    function spot() {
        if (t < 0 || t >= INSPIRAL) return [0, 0, 0, 0];
        const [x, y] = arm();
        return [x, y, 0.145 * size() * MATE * smooth(0.2, 3.2, t) * (1 - 0.14 * Math.sin(phase) * a), smooth(0.8, 3.2, t) * smooth(0.1, 0.24, a)];
    }
    function pair() {
        const [x, y] = t < 0 || t >= INSPIRAL ? [0, 0] : arm(), k = share(), age = t - INSPIRAL;
        if (t < 0) return [0, 0, 9, 9];
        const cut = age < 0 ? Math.max(0.1, 0.46 * a) + 0.6 * (1 - smooth(0.5, 3.5, t)) : 0.1 + 0.9 * smooth(0.3, 4.6, age);        // sau khi nhập, đĩa khí đầy lại từ trong ra
        return [x * k, y * k, cut, Math.max(0.06, 0.34 * a)];
    }
    // Khí xoáy quanh cả cặp: hai nhánh bám theo hai hố đen, cùng kiểu với xoáy lúc hố đen sinh lại
    function gas() {
        const age = t - INSPIRAL, reach = age < 0 ? 0.24 + 0.42 * a : 0.24 + 0.3 * smooth(0, 3, age), wide = reach * Math.min(width, height) / Math.max(54, Math.min(width, height) * 0.145);
        const turn = age < 0 ? phase : phaseEnd + 5.5 * (1 - Math.exp(-age * 0.9));
        return [lie(), age < 0 ? 0.62 * smooth(1.5, 5, t) * smooth(FAR, FAR * 0.55, a) + 0.25 * smooth(0.45, 0.15, a) : 0.87 * (1 - smooth(0.6, 4.4, age)), wide, turn + Math.log((age < 0 ? a : 0.12) * 0.6 / reach + 0.05) * 2.4];
    }
    // Sóng xoắn ốc lan ra trong lúc quay: [độ méo, góc, số vòng xoắn, đã lan tới đâu]
    function spiral() {
        if (t < 0) return [0, 0, 1, 1];
        const near = smooth(FAR, 0.2, a), out = clamp01(1 - (t - INSPIRAL) / 1.1);
        const pace = 1.05, tilt = -2 * (currentTilt + mouse.x * 0.04);
        return [(calm ? 0.004 : 0.024) * near * near * (t < INSPIRAL ? 1 : out), tilt + (t < INSPIRAL ? 2 * phase : 2 * phaseEnd + (t - INSPIRAL) * 24), 9 + 16 * near, t < INSPIRAL ? -1 : (t - INSPIRAL) * pace];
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
    // Hố đen sau khi nhập thì to lên rồi rung như chuông
    function shape() {
        if (t < 0) return null;
        const age = t - INSPIRAL, near = smooth(FAR, 0.25, a), boom = age < 0 ? 0 : Math.exp(-age * 1.5), ring = age < 0 ? 0 : (calm ? 0.02 : 0.1) * Math.exp(-age * 1.7) * Math.sin(age * 15);
        return {
            surge: age < 0 ? near * near * 0.6 : boom, flare: age < 0 ? 0.3 * near ** 3 : boom * 0.9, scale: size() * (1 - 0.06 * Math.sin(phase) * share() * (age < 0)) + ring, birth: gas(), sun: 1,
            shake: calm ? 0 : age < 0 ? 4 * smooth(0.35, 0.12, a) : 15 * Math.exp(-age * 2.6), tracks: 1 - smooth(0, 2, t) * (1 - smooth(TAIL - 2.5, TAIL, age))
        };
    }
    // Hố đen lớn lệch khỏi tâm quay chung bao nhiêu điểm ảnh
    function lean() {
        if (t < 0 || t >= INSPIRAL) return [0, 0];
        const [x, y] = pair(), unit = Math.min(width, height);
        return [-x * unit, y * unit];
    }
    // Các hành tinh trôi ra xa rồi mờ đi, nhường chỗ cho hai hố đen, xong thì trôi về chỗ cũ
    const dim = () => (t < 0 ? 1 : 1 - smooth(1, 3, t) * (1 - smooth(INSPIRAL + 3, INSPIRAL + TAIL - 0.6, t)));
    const spread = () => (t < 0 ? 1 : 1 + 1.5 * smooth(0, 3.4, t) * (1 - smooth(INSPIRAL + 1.8, INSPIRAL + TAIL, t)));
    function shade(uniforms) {
        gl.uniform4f(uniforms.uTwin, ...spot());
        gl.uniform4f(uniforms.uPair, ...pair());
        gl.uniform4f(uniforms.uSpiral, ...spiral());
    }
    // Chớp sáng lúc nhập làm một
    function draw(c) {
        const age = t - INSPIRAL, k = t < 0 ? 0 : age < 0 ? smooth(-0.12, 0, age) : Math.exp(-age * 3.4);
        if (k < 0.01) return;
        const { core, mid } = getThemeColors(), r = Math.min(width, height) * (0.35 + 1.1 * Math.min(1, Math.max(0, age) * 2.2)), power = calm ? 0.3 : 0.95;
        const g = c.createRadialGradient(currentCx, currentCy, 0, currentCx, currentCy, r);
        const edge = Math.min(0.8, currentR * 1.02 / r);          // lòng hố đen vẫn đen
        g.addColorStop(0, `rgba(${core.join(', ')}, 0)`);
        g.addColorStop(edge * 0.985, `rgba(${core.join(', ')}, 0)`);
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

    return { start, stop, step, shape, lean, spot, pair, get spread() { return spread(); }, get dim() { return dim(); }, wave, ripple, shade, draw, hint, keys, INSPIRAL, get active() { return t >= 0; }, get busy() { return t >= 0 && t < INSPIRAL + 1; }, get time() { return t; } };
})();
