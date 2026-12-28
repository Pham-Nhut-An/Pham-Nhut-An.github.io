/* Rơi vào hố đen: máy quay lao thẳng vào, ánh sáng bẻ cong đúng theo thuyết tương đối rộng (không gian Schwarzschild),
   xuyên qua một lỗ sâu tưởng tượng rồi ra Hệ Mặt Trời (solar.js). Dài khoảng 12 giây, bấm để bỏ qua.
   Vẽ bằng mã riêng trên cùng khung WebGL với hố đen, hoà dần từ cảnh ngoài vào nên không bị cắt cảnh.
   main.js gọi step, shape, draw trong lúc hoà cảnh, rồi frame khi đã rơi hẳn vào trong; over vẽ ánh sáng lúc ra tới nơi.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Dive = (() => {
    const FADE = [0.9, 2.1], FALL = 8, TUBE = [6.5, 8.7], END = 12.4;      // giây: hoà từ cảnh ngoài vào, chạm hố đen, vào lỗ sâu, ra Hệ Mặt Trời
    const EDGE = 2.598;             // bóng hố đen to gấp chừng này bán kính chân trời
    const $ = id => document.getElementById(id);
    const clamp01 = v => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

    let t = -1, far = 18, prog = null, at = {}, ready = false, roll = 0, from = [0, 0], owed = 0, said = '', told = 0, shown = null, dots = 1.5, pace = 0, leaving = false;

    // ---------- mã vẽ ----------
    // Mỗi điểm ảnh bắn một tia sáng đi ngược từ mắt, tia cong dần theo sức hút của hố đen (đơn vị: bán kính chân trời = 1)
    const FRAG = `
        precision highp float;
        uniform vec2 uSize, uCenter;
        uniform vec4 uCam;      // cách tâm, góc quanh hố đen, độ cao (radian), góc lăn
        uniform vec4 uTube;     // đã vào lỗ sâu bao nhiêu (0 tới 1), quãng đường đã đi, cỡ cửa ra, độ xoắn
        uniform float uTime, uTheme, uLens, uShow, uSpeed;

        float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float fbm(vec2 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 4; i++) { v += a * noise(p); p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.05; a *= 0.5; }
            return v;
        }
        vec3 plasma(float t) {
            t = clamp(t, 0.0, 1.5);
            vec3 g = mix(mix(mix(vec3(0.14, 0.025, 0.005), vec3(0.82, 0.25, 0.04), smoothstep(0.0, 0.35, t)), vec3(1.0, 0.68, 0.24), smoothstep(0.30, 0.72, t)), vec3(1.0, 0.96, 0.86), smoothstep(0.70, 1.25, t));
            vec3 s = mix(mix(mix(vec3(0.02, 0.04, 0.14), vec3(0.06, 0.36, 0.82), smoothstep(0.0, 0.35, t)), vec3(0.32, 0.82, 1.0), smoothstep(0.30, 0.72, t)), vec3(0.92, 0.98, 1.0), smoothstep(0.70, 1.25, t));
            return mix(g, s, uTheme);
        }
        vec3 stars(vec3 d) {
            vec3 a = abs(d);
            vec2 q = a.x > a.y && a.x > a.z ? d.yz / d.x + 3.0 * sign(d.x) : a.y > a.z ? d.xz / d.y + 9.0 * sign(d.y) : d.xy / d.z + 15.0 * sign(d.z);
            vec3 c = vec3(0.0);
            for (int k = 0; k < 2; k++) {
                float s = k == 0 ? 26.0 : 55.0;
                vec2 g = q * s, id = floor(g);
                float h = hash(id + float(k) * 19.7);
                if (h > 0.84) {
                    vec2 o = fract(g) - 0.5 - vec2(hash(id * 1.31) - 0.5, hash(id * 2.17) - 0.5) * 0.65;
                    c += mix(vec3(0.72, 0.85, 1.0), vec3(1.0, 0.86, 0.68), fract(h * 31.1)) * smoothstep(k == 0 ? 0.075 : 0.06, 0.0, length(o)) * (0.5 + 0.9 * fract(h * 17.3));
                }
            }
            float band = exp(-pow(d.y * 1.9 + d.x * 0.7, 2.0) * 5.0);      // dải Ngân Hà mờ
            float dust = fbm(q * 2.6);
            return c * (1.0 + band) + mix(vec3(0.10, 0.065, 0.045), vec3(0.035, 0.06, 0.115), uTheme) * band * dust * dust * 1.7;
        }
        // Đĩa khí: vệt plasma quay nhanh dần khi vào trong
        vec4 disk(vec3 p, vec3 v) {
            float r = length(p.xz);
            if (r < 2.6 || r > 11.5) return vec4(0.0);
            float k = (r - 2.6) / 8.9, turn = atan(p.z, p.x) - uTime * 0.95 / (0.35 + k * 1.6) + log(k + 0.12) * 2.6;
            vec2 c = vec2(cos(turn), sin(turn)), c2 = vec2(cos(turn * 2.0 + 1.1), sin(turn * 2.0 + 1.1));
            float n = fbm(c * 2.0 + vec2(k * 7.0, k * 3.4)), m = fbm(c2 * 2.6 + vec2(k * 21.0, -k * 5.2)), f = fbm(vec2(k * 90.0, turn * 3.0) + c * 1.5);
            float gas = smoothstep(0.0, 0.06, k) * pow(1.0 - k, 1.5) * mix(0.35, 1.3, n * 0.55 + m * 0.45) * (0.72 + 0.5 * sin(k * 60.0 + n * 5.0) * 0.5 + 0.35 * f);
            vec3 way = normalize(vec3(-p.z, 0.0, p.x));
            float boost = clamp(1.0 - dot(way, normalize(v)) * 0.62 / sqrt(max(r - 1.0, 1.0)) * 1.5, 0.45, 1.7);       // bên đang quay về phía mình thì sáng hơn
            float e = gas * boost * 1.5;
            return vec4(plasma(e * 0.88) * e * 1.5, clamp(gas * 1.5, 0.0, 0.93));
        }
        vec4 fall(vec2 uv) {      // rgb là màu, a = 1 khi tia sáng rơi vào trong bóng hố đen
            float r = uCam.x, ce = cos(uCam.z), se = sin(uCam.z);
            vec3 eye = r * vec3(cos(uCam.y) * ce, se, sin(uCam.y) * ce), ahead = -eye / r;
            vec3 side = normalize(cross(ahead, vec3(0.0, 1.0, 0.0))), up = cross(side, ahead);
            float cr = cos(uCam.w), sr = sin(uCam.w);
            uv = mat2(cr, sr, -sr, cr) * uv;
            vec2 dir = uv / max(length(uv), 1e-5);
            // Mình đang rơi nên cảnh phía trước co lại (quang sai): đổi góc nhìn của người rơi ra góc của người đứng yên
            float half_ = tan(atan(length(uv) / uLens) * 0.5) * sqrt((1.0 + uSpeed) / (1.0 - uSpeed)), ang = 2.0 * atan(half_);
            vec3 v = normalize(ahead * cos(ang) * sqrt(max(1.0 - 1.0 / r, 0.0004)) + (side * dir.x + up * dir.y) * sin(ang)), p = eye;
            float h2 = dot(cross(p, v), cross(p, v)), trans = 1.0, near = 1e3, inside = 0.0;
            vec3 col = vec3(0.0);
            for (int i = 0; i < STEPS; i++) {
                float d = length(p);
                near = min(near, d);
                if (d < 1.0) { inside = trans; trans = 0.0; break; }
                if (d > 22.0 && dot(p, v) > 0.0) break;
                float ds = clamp(d * 0.16 - 0.06, 0.05, 2.2) * (abs(p.y) < 0.8 && d < 12.0 ? 0.75 : 1.0);
                vec3 a = -1.5 * h2 * p / (d * d * d * d * d), q = p + v * ds + 0.5 * a * ds * ds;
                float e = length(q);
                vec3 b = -1.5 * h2 * q / (e * e * e * e * e);
                vec3 w = v + 0.5 * (a + b) * ds;
                if (p.y * q.y < 0.0) {
                    vec4 g = disk(mix(p, q, p.y / (p.y - q.y)), w);
                    col += trans * g.rgb; trans *= 1.0 - g.a;
                    if (trans < 0.03) break;
                }
                p = q; v = w;
            }
            if (trans > 0.0 && dot(p, v) > 0.0) col += trans * stars(normalize(v)) * 1.25;
            if (near > 1.0) col += plasma(1.1) * exp(-pow((near - 1.5) / 0.045, 2.0)) * 0.9 * trans;       // vành photon
            return vec4(col, inside);
        }

        // Lỗ sâu: ống không-thời gian cong, lưới sáng, vệt sao, cửa ra ở cuối ống
        vec3 tube(vec2 uv) {
            float go = uTube.y, l = length(uv);
            vec2 bend = vec2(sin(go * 0.23), cos(go * 0.31) * 0.7) * 0.26;
            uv += bend * smoothstep(0.75, 0.0, l) - bend;
            float d = max(length(uv), 1e-4), z = 0.42 / d + go, deep = exp(-0.105 / d);
            float a = atan(uv.y, uv.x) + 0.34 * z * uTube.w + go * 0.06;
            vec2 c = vec2(cos(a), sin(a));
            float gas = fbm(c * 1.6 + vec2(z * 0.42, -z * 0.30)), wisp = fbm(vec2(cos(a * 3.0), sin(a * 3.0)) * 1.3 + vec2(z * 1.15, z * 0.35));
            float thin = 0.012 + 0.006 / d;
            float rib = abs(fract(a * 16.0 / 6.28318) - 0.5) * 2.0, ring = abs(fract(z * 0.85) - 0.5) * 2.0;
            float grid = smoothstep(1.0 - 0.075, 1.0, rib) * 0.55 + smoothstep(1.0 - min(0.6, 0.05 + thin * 2.0), 1.0, ring) * 0.8;
            vec3 warm = plasma(0.30 + gas * 0.75), cold = mix(vec3(0.16, 0.42, 1.0), vec3(1.0, 0.50, 0.16), uTheme);
            float turn = smoothstep(0.2, 0.9, 0.5 + 0.5 * sin(z * 0.13 + 0.8));
            vec3 hue = mix(warm, cold * (0.6 + gas), turn) + vec3(0.42, 0.02, 0.34) * 4.0 * turn * (1.0 - turn) * gas;     // giữa vàng và xanh đi qua tím, khỏi bị xám
            vec3 col = hue * (gas * gas * gas * 2.3 + wisp * wisp * wisp * 2.2) + hue * grid * (0.35 + wisp) * 1.15;
            for (int k = 0; k < 2; k++) {       // vệt sao lướt qua
                float n = k == 0 ? 46.0 : 90.0, lane = floor(a * n / 6.28318), h = hash(vec2(mod(lane, n), float(k) * 7.0 + 3.0));
                float run = fract(z * (0.10 + 0.07 * h) + h * 13.0), w = abs(fract(a * n / 6.28318) - 0.5);
                col += step(0.55, h) * smoothstep(0.30, 0.0, w) * smoothstep(0.35, 0.0, run) * run * 14.0 * mix(vec3(1.0), hue, 0.35) * 0.9;
            }
            col *= deep * smoothstep(0.0, 0.10, d) * (0.55 + 0.75 * smoothstep(0.05, 0.6, d));
            float gate = uTube.z, o = d / max(gate, 0.001);
            vec3 sun = mix(vec3(1.0, 0.80, 0.50), vec3(0.55, 0.82, 1.0), uTheme);
            col = mix(col, sun * (0.25 + 0.9 * exp(-o * o * 1.2)), smoothstep(1.05, 0.85, o) * 0.92);
            col += sun * (exp(-pow((o - 1.0) / 0.09, 2.0)) * 1.1 + 0.035 * gate / (d * d + 0.004) + exp(-o * 1.4) * 0.5);
            return col;
        }

        void main() {
            float unit = min(uSize.x, uSize.y);
            vec2 uv = (gl_FragCoord.xy - uCenter) / unit;
            vec3 col = vec3(0.0);
            float k = uTube.x, front = k * 2.1 - 0.35;       // miệng lỗ sâu hiện ra trong bóng hố đen trước, rồi loang ra nuốt cả màn hình
            float wide = smoothstep(front, front - 0.45, length(uv)) * step(0.001, k);
            vec4 out_ = wide < 1.0 ? fall(uv) : vec4(0.0);
            float see = max(wide, out_.a * smoothstep(0.0, 0.35, k));
            col = out_.rgb * (1.0 - wide) * (1.0 - 0.8 * smoothstep(0.15, 0.6, k));
            if (see > 0.0) col += tube(uv) * see;
            col *= 1.0 - 0.32 * smoothstep(0.5, 1.25, length(uv));
            col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
            gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(0.95)) * uShow, uShow);
        }`;

    // Dịch mã vẽ một lần, để máy tự dịch ở nền nếu được, không làm khựng cảnh
    function build() {
        if (prog || !webglReady) return;
        const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
        gl.getExtension('KHR_parallel_shader_compile');
        prog = gl.createProgram();
        prog.parts = [make(gl.VERTEX_SHADER, $('vert-shader').textContent), make(gl.FRAGMENT_SHADER, FRAG.replace('STEPS', touchScreen.matches ? '72' : '120'))];
        prog.parts.forEach(s => gl.attachShader(prog, s));
        gl.bindAttribLocation(prog, gl.getAttribLocation(glProgram, 'aPos'), 'aPos');
        gl.linkProgram(prog);
    }
    function compiled() {
        if (ready || !prog) return ready;
        if (gl.getExtension('KHR_parallel_shader_compile') && !gl.getProgramParameter(prog, 0x91B1)) return false;
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('Dive shader error:', gl.getShaderInfoLog(prog.parts[1])); arrive(); return false; }
        for (const u of ['uSize', 'uCenter', 'uCam', 'uTube', 'uTime', 'uTheme', 'uLens', 'uShow', 'uSpeed']) at[u] = gl.getUniformLocation(prog, u);
        return ready = true;
    }

    // ---------- đường bay ----------
    // Bóng hố đen nhìn từ khoảng cách r rộng bao nhiêu, và ngược lại: tìm r để nó vừa bằng hố đen đang vẽ
    const shadow = r => { const s = Math.min(1, EDGE / r * Math.sqrt(1 - 1 / r)); return s / Math.sqrt(Math.max(1e-6, 1 - s * s)); };
    function distance(size) { let a = 3, b = 60; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; shadow(m) > size ? a = m : b = m; } return a; }
    const reach = () => 1.0004 + (far - 1.0004) * (1 - Math.pow(clamp01(t / FALL), 1.55));
    const speed = r => Math.min(0.94, Math.sqrt(1 / r)) * smooth(FADE[0], 4.4, t);
    const lens = () => mix(1, 0.62, smooth(FADE[0], 5.5, t));

    const can = () => !Nova.active && !Twin.active && !Run.active && !Solar.on && !Solar.moving && !Ship.on && !Globe.on && remainingPlanets > 0 && t < 0;
    function start() {
        if (!can()) return;
        openPanel('home');
        Menu.show();
        draggedPlanet = hoveredPlanet = null;
        mouse.down = false;
        t = 0;
        flash = 0;
        leaving = false;
        if (reduceShake.matches || !webglReady) { arrive(); return; }
        build();
        dots = 1.5;
        pace = 0;
        resizeCanvases();
        far = distance(currentR / Math.min(width, height));
        roll = currentTilt;
        document.body.classList.add('diving');
        Sfx.play('dive');
        updatePlanetHUD(false);
    }
    function arrive() {
        const seen = t >= 0;
        t = -1;
        fxCanvas.style.opacity = '';
        document.body.classList.remove('diving');
        if (seen && !Solar.on) Solar.arrive();
        resizeCanvases();
        updatePlanetHUD(false);
    }
    const skip = () => { if (t >= 0 && !leaving) { leaving = true; Sfx.play('whoosh'); } };        // ánh sáng dâng lên rồi mới đổi cảnh, không cắt ngang

    // Trong lúc còn vẽ cảnh ngoài: hố đen to dần đúng theo đường bay
    function shape() {
        if (t < 0) return null;
        const size = shadow(reach()) / shadow(far);
        return { surge: smooth(0, 1.4, t) * 0.8, flare: 0.25 * smooth(0, 1.4, t), scale: size, birth: [1, 0, 1, 0], sun: 1, shake: 0, tracks: 1 - smooth(0, 0.8, t) };
    }

    function step(dt) {
        const want = can() || t >= 0;
        if (want !== shown) { shown = want; $('dive-btn').hidden = !want; }
        if (t < 0) return;
        if (t + dt < FADE[0] || compiled()) t += dt;         // mã vẽ chưa dịch xong thì chờ ở ngoài
        fxCanvas.style.opacity = t < FADE[1] ? 1 - smooth(0.15, 1.5, t) : '';
        if (t > FADE[1]) {
            const missing = Solar.types.find(type => !planetTextures[type]);     // vẽ sẵn bề mặt hành tinh cho cảnh sau, mỗi khung một cái
            if (missing) planetTextures[missing] = createPlanetTexture(missing);
        }
        if (t > FADE[1] && (leaving || t > END - 0.4)) { flash = Math.min(1, flash + dt / 0.4); if (flash === 1) arrive(); }
    }

    let flash = 0;
    function draw() {
        if (!ready || t < FADE[0]) return;
        const r = reach(), v = speed(r), ease = smooth(1, 5, t), unit = Math.min(width, height);
        const tube = smooth(...TUBE, t), trip = Math.max(0, t - TUBE[0]), late = smooth(END - 1.7, END, t);
        const x = mix(currentCx, width / 2, ease), y = mix(currentCy, height / 2, ease);
        gl.useProgram(prog);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform2f(at.uSize, glCanvas.width, glCanvas.height);
        gl.uniform2f(at.uCenter, x * glDpr, glCanvas.height - y * glDpr);
        gl.uniform4f(at.uCam, r, 0.6 + 2.3 * smooth(0.5, FALL + 1, t), mix(currentPitch, 0.36, smooth(1.2, 4.2, t)) - 0.2 * smooth(4.4, 7, t), -roll * (1 - 0.4 * ease) + 0.9 * smooth(4.5, FALL + 1.5, t));
        gl.uniform4f(at.uTube, tube, trip * trip * 1.15 + trip * 1.6, 0.012 + 0.075 * smooth(TUBE[1], END - 1.2, t) + 1.9 * late * late * late, 1 - 0.55 * late);
        gl.uniform1f(at.uTime, time);
        gl.uniform1f(at.uTheme, currentTheme);
        gl.uniform1f(at.uLens, lens());
        gl.uniform1f(at.uSpeed, v);
        gl.uniform1f(at.uShow, smooth(...FADE, t));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disable(gl.BLEND);
    }

    // Đã rơi hẳn vào trong: chỉ còn cảnh này, các hành tinh bên ngoài khỏi vẽ
    function frame(dt) {
        if (t < FADE[1]) return false;
        owed += dt;
        if (touchScreen.matches && owed < 0.03) return true;       // điện thoại vẽ 30 hình mỗi giây cho đỡ nóng
        time += owed;
        currentTheme += (currentThemeTarget - currentTheme) * 0.07;
        step(Math.min(owed, 0.1));
        pace += (owed - pace) * 0.06;
        owed = 0;
        if (t < 0) return false;
        if (pace > (touchScreen.matches ? 0.045 : 0.0235) && dots > 0.8 && t < TUBE[1]) { dots = Math.max(0.8, Math.min(dots, glDpr) - 0.25); pace = 0.012; resizeCanvases(); }      // máy vẽ không kịp thì bớt nét một nấc
        draw();
        fxCtx.clearRect(0, 0, width, height);
        caption(fxCtx);
        over(fxCtx, 0);
        return true;
    }

    // Hai dòng chữ nhỏ: đang ở đâu, đồng hồ chậm bao nhiêu
    function caption(c) {
        const r = reach(), tube = t > TUBE[0] + 0.5, a = tube ? smooth(TUBE[0] + 0.8, TUBE[1] + 0.4, t) * (1 - smooth(END - 1.8, END - 1.1, t)) : smooth(FADE[1], FADE[1] + 0.8, t) * (1 - smooth(TUBE[0] - 0.6, TUBE[0], t));
        if (a <= 0.01) return;
        if (tube) said = '';
        else if (!said || time - told > 0.12) { told = time; said = r.toLocaleString(T('vi-VN', 'en-US'), { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
        const slow = Math.round(100 / r), lines = tube
            ? [T('Lỗ sâu: lối tắt có trong phương trình của Einstein', 'A wormhole: a shortcut allowed by Einstein’s equations'), T('Ngoài đời chưa ai thấy', 'Nobody has ever seen a real one')]
            : [T(`Cách tâm ${said} lần bán kính chân trời sự kiện`, `${said} event horizon radii from the centre`), T(`Nhìn từ xa, đồng hồ của bạn chạy chậm ${slow}%`, `Seen from afar, your clock runs ${slow}% slow`)];
        c.save();
        c.translate(width / 2, height - 54);        // quầng tối sau chữ để đọc được cả khi nền sáng
        c.scale(1, 0.16);
        const wide = Math.min(width * 0.62, 420), dark = c.createRadialGradient(0, 0, 0, 0, 0, wide);
        dark.addColorStop(0, `rgba(3, 4, 8, ${0.72 * a})`);
        dark.addColorStop(0.55, `rgba(3, 4, 8, ${0.5 * a})`);
        dark.addColorStop(1, 'rgba(3, 4, 8, 0)');
        c.fillStyle = dark;
        c.fillRect(-wide, -wide, wide * 2, wide * 2);
        c.restore();
        c.save();
        c.textAlign = 'center';
        c.shadowColor = 'rgba(0, 0, 0, 0.9)';
        c.shadowBlur = 8;
        c.fillStyle = '#e8eef7';
        lines.forEach((line, i) => {
            c.globalAlpha = a * (i ? 0.62 : 0.92);
            c.font = `500 ${width < 640 ? 11 : 13}px "JetBrains Mono", monospace`;
            c.fillText(line, width / 2, height - 62 + i * 20);
        });
        c.restore();
    }

    // Ra khỏi lỗ sâu: màn hình đang chói ánh Mặt Trời, dịu dần thành Hệ Mặt Trời
    function over(c, dt) {
        if (flash <= 0) return;
        flash = Math.max(0, flash - dt / 1.9);
        const { core, mid } = Solar.light(), a = flash * flash * (3 - 2 * flash), full = clamp01((flash - 0.8) / 0.2);
        const g = c.createRadialGradient(currentCx, currentCy, 0, currentCx, currentCy, Math.hypot(width, height) * (0.12 + 0.95 * a));      // vầng sáng thu dần về Mặt Trời
        g.addColorStop(0, `rgba(${core.join(', ')}, ${a})`);
        g.addColorStop(0.45, `rgba(${mid.map((v, i) => Math.round(mix(v, core[i], full))).join(', ')}, ${a * mix(0.42, 1, full)})`);
        g.addColorStop(1, `rgba(${core.join(', ')}, ${full})`);
        c.fillStyle = g;
        c.fillRect(0, 0, width, height);
    }

    // Đèn bàn phím (keys.js): d là khoảng cách tới tâm bàn phím, trả về độ sáng, hoặc null khi không có cảnh này
    function keys(d, angle, now) {
        if (t < FADE[0]) return flash > 0.05 ? flash : null;
        if (t < TUBE[0]) { const hole = 1.05 + 9 * smooth(2.5, TUBE[0], t) ** 2; return d < hole ? 0 : Math.exp(-(((d - hole - 0.6) / 0.9) ** 2)) + 0.15 * (0.5 + 0.5 * Math.sin(angle * 2 - now * 4)); }
        const run = 0.5 + 0.5 * Math.sin(d * 1.5 - now * 13 + angle);
        return Math.max(run ** 3 * smooth(TUBE[0], TUBE[1], t), smooth(END - 0.8, END, t));
    }

    window.addEventListener('keydown', e => { if (t >= 0 && (e.key === 'Escape' || e.key === ' ')) { e.preventDefault(); skip(); } });
    window.addEventListener('load', () => setTimeout(() => { if (webglReady && gl.getExtension('KHR_parallel_shader_compile') && !touchScreen.matches) build(); }, 6000));

    return { start, skip, step, shape, draw, frame, over, keys, get active() { return t >= 0; }, get dots() { return dots; }, get time() { return t; }, set time(v) { t = v; } };
})();
