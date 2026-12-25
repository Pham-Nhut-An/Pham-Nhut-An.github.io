/* Battleworld ráp lại từ các mảnh thế giới. Cảnh này nối tiếp một trong hai cảnh:
   - incursion.js: ba Trái Đất va nhau, vụ nổ mang màu xanh lá của Doom (cảnh mở trang hiện tại);
   - hố đen Gargantua nuốt đủ sáu hành tinh rồi nổ (mở bằng jardani-pham.work/#ho-den).
   Mở thẳng cảnh này bằng địa chỉ jardani-pham.work/#battleworld
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Battleworld = (() => {
    const BANG = 1.5;          // giây: thời điểm nổ, tính từ lúc bắt đầu cảnh
    const DONE = BANG + 7.4;   // giây: hành tinh ráp xong
    const SHARD_COLORS = ['#3f7d3a', '#a8452c', '#e9e6dc', '#c79a4b', '#5b4a86', '#2f6f9c', '#4a4f5c', '#8fc3d6'];

    const FRAG = `
        precision highp float;
        uniform vec2 uResolution;
        uniform vec2 uCenter;
        uniform float uRadius;
        uniform float uTime;
        uniform float uT;      // giây kể từ vụ nổ
        uniform mat3 uRot;     // hướng nhìn -> toạ độ trên bề mặt hành tinh
        uniform float uTheme;
        uniform float uBirth;  // 1: lửa màu xanh của Doom, 0: màu lửa thường
        uniform vec3 uDoom;    // phép của Doom quét qua: mép trước, mép sau, độ đậm

        float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
        }
        float hash11(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
        float hash31(vec3 p) {
            p = fract(p * vec3(0.1031, 0.1030, 0.0973));
            p += dot(p, p.yzx + 33.33);
            return fract((p.x + p.y) * p.z);
        }
        float noise3(vec3 p) {
            vec3 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
                mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x), mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
                mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x), mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y),
                f.z);
        }
        float fbm3(vec3 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 4; i++) { v += a * noise3(p); p = p * 2.03 + 17.1; a *= 0.5; }
            return v;
        }
        // Làn phép của Doom quét chéo từ trái sang. v: điểm trên mặt cầu, x: độ phủ, y: vệt sáng ở hai mép
        vec2 doomWave(vec3 v, float wobble) {
            float at = dot(v, normalize(vec3(1.0, -0.35, 0.0))) + wobble;
            float head = mix(-1.5, 1.6, uDoom.x) - at, tail = mix(-1.5, 1.6, uDoom.y) - at;
            float cov = smoothstep(0.0, 0.22, head) * (1.0 - smoothstep(-0.05, 0.30, tail));
            float edge = exp(-pow((head - 0.08) * 8.0, 2.0)) + 0.5 * exp(-pow((tail - 0.10) * 8.0, 2.0));
            return vec2(cov, edge) * uDoom.z;
        }
        mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

        vec3 fire(float t) {
            t = clamp(t, 0.0, 1.5);
            vec3 g = mix(vec3(0.10, 0.015, 0.004), vec3(0.85, 0.24, 0.04), smoothstep(0.0, 0.4, t));
            g = mix(g, vec3(1.0, 0.70, 0.26), smoothstep(0.35, 0.8, t));
            g = mix(g, vec3(1.0, 0.97, 0.88), smoothstep(0.75, 1.3, t));
            vec3 b = mix(vec3(0.01, 0.03, 0.12), vec3(0.06, 0.36, 0.85), smoothstep(0.0, 0.4, t));
            b = mix(b, vec3(0.35, 0.84, 1.0), smoothstep(0.35, 0.8, t));
            b = mix(b, vec3(0.94, 0.99, 1.0), smoothstep(0.75, 1.3, t));
            vec3 d = mix(vec3(0.005, 0.05, 0.015), vec3(0.03, 0.55, 0.14), smoothstep(0.0, 0.4, t));
            d = mix(d, vec3(0.25, 1.0, 0.42), smoothstep(0.35, 0.8, t));
            d = mix(d, vec3(0.90, 1.0, 0.92), smoothstep(0.75, 1.3, t));
            return mix(mix(g, b, uTheme), d, uBirth);
        }

        vec3 stars(vec2 uv) {
            vec3 c = vec3(0.0);
            for (int k = 0; k < 2; k++) {
                float sc = k == 0 ? 38.0 : 72.0;
                vec2 g = fract(uv * sc) - 0.5, id = floor(uv * sc);
                float h = hash21(id + float(k) * 19.7);
                if (h > 0.86) {
                    vec2 o = vec2(hash21(id * 1.31) - 0.5, hash21(id * 2.17) - 0.5) * 0.65;
                    float tw = 0.65 + 0.35 * sin(uTime * (1.5 + h * 3.0) + h * 60.0);
                    c += mix(vec3(0.78, 0.88, 1.0), vec3(1.0, 0.88, 0.72), fract(h * 31.1))
                        * smoothstep(k == 0 ? 0.048 : 0.032, 0.0, length(g - o)) * tw * (0.45 + 0.55 * fract(h * 17.3));
                }
            }
            return c;
        }

        // Mỗi vùng đất là mảnh còn lại của một thế giới khác nhau
        vec3 domain(float kind, vec3 s, float h, out float lights) {
            lights = 0.0;
            float fine = noise3(s * 42.0) * 0.6 + noise3(s * 90.0) * 0.4;
            if (kind < 0.5) return mix(vec3(0.05, 0.17, 0.06), vec3(0.25, 0.42, 0.14), h * 0.8 + fine * 0.4);          // rừng nguyên sinh
            if (kind < 1.5) return mix(vec3(0.27, 0.06, 0.03), vec3(0.70, 0.27, 0.13), h * 0.8 + pow(fine, 4.0));     // hoang mạc đỏ
            if (kind < 2.5) return mix(vec3(0.60, 0.61, 0.63), vec3(0.98, 0.97, 0.93), h * 0.6 + fine * 0.5);         // vương quốc trắng
            if (kind < 3.5) return mix(vec3(0.42, 0.27, 0.10), vec3(0.88, 0.68, 0.36), 0.5 + 0.5 * sin(h * 22.0));    // sa mạc cát vàng
            if (kind < 4.5) return mix(vec3(0.12, 0.08, 0.24), vec3(0.33, 0.40, 0.44), h * 0.8 + fine * 0.3);         // rừng phép thuật
            if (kind < 5.5) {                                                                                       // biển và quần đảo
                float land = smoothstep(0.54, 0.60, h);
                return mix(mix(vec3(0.02, 0.10, 0.24), vec3(0.05, 0.32, 0.44), h * 1.3), vec3(0.36, 0.42, 0.20), land);
            }
            if (kind < 6.5) {                                                                                       // siêu đô thị
                vec3 c = abs(fract(s * 24.0) - 0.5);
                float street = smoothstep(0.40, 0.48, max(c.x, max(c.y, c.z)));
                lights = street * (0.35 + 0.65 * fine) + step(0.90, hash31(floor(s * 60.0))) * 0.7;
                return mix(vec3(0.10, 0.12, 0.15), vec3(0.28, 0.31, 0.36), fine);
            }
            return mix(vec3(0.36, 0.56, 0.66), vec3(0.86, 0.95, 0.98), h * 0.7 + fine * 0.3);                        // băng nguyên
        }

        void main() {
            vec2 p = (gl_FragCoord.xy - uCenter) / uRadius;
            float r = length(p);
            vec3 col = stars((gl_FragCoord.xy - uCenter) / uResolution.y);
            vec3 L = normalize(vec3(-0.62, 0.48, 0.62));

            // Quả cầu lửa: bung ra rồi bị hút ngược về tâm
            float E = 3.3 * (1.0 - exp(-uT * 1.9));
            E = mix(E, 0.85, smoothstep(2.1, 4.5, uT));
            float cloudAmt = 1.0 - smoothstep(3.7, 5.4, uT);
            if (cloudAmt > 0.001) {
                float sw = uT * 0.25 + smoothstep(2.0, 4.5, uT) * (2.2 / (0.6 + r));
                vec2 q = rot(sw) * p / max(E, 0.05);
                vec3 q3 = vec3(rot(0.6) * q * 2.2, uT * 0.35);
                vec3 warp = vec3(fbm3(q3 + 5.2), fbm3(q3 + 11.7), 0.0);
                float n = fbm3(q3 * 1.3 + warp * 2.4);
                float n2 = fbm3(vec3(rot(2.1) * q * 5.0, 9.0 - uT * 0.5) + warp * 3.0);
                float d = smoothstep(0.92, 0.12, length(q) + (n - 0.47) * 0.95);
                float heat = d * (0.35 + 0.95 * n2) * (1.25 * exp(-uT * 0.45) + 0.45);
                col = mix(col, fire(heat) * heat * 1.7, d * cloudAmt);
            }

            // Sóng xung kích
            float ringR = 8.5 * (1.0 - exp(-uT * 0.75));
            float ring = exp(-pow((r - ringR) / (0.10 + uT * 0.10), 2.0)) * exp(-uT * 1.1);
            col += fire(0.85) * ring * 1.1;

            // Battleworld
            float PR = smoothstep(2.9, 5.0, uT);
            float form = smoothstep(3.9, 7.2, uT);
            float aa = 1.5 / uRadius;
            if (PR > 0.02 && r < PR + aa) {
                vec2 q = p / PR;
                vec3 n = vec3(q, sqrt(max(0.0, 1.0 - dot(q, q))));
                vec3 s = uRot * n;

                // Voronoi trên mặt cầu, bẻ cong bằng nhiễu để đường ghép lởm chởm
                vec3 w = s + (vec3(noise3(s * 4.0), noise3(s * 4.0 + 31.0), noise3(s * 4.0 + 67.0)) - 0.5) * 0.26
                           + (vec3(noise3(s * 15.0), noise3(s * 15.0 + 31.0), noise3(s * 15.0 + 67.0)) - 0.5) * 0.07;
                float b1 = 9.0, b2 = 9.0, id = 0.0;
                for (int i = 0; i < 44; i++) {
                    float fi = float(i);
                    float y = 1.0 - 2.0 * (fi + 0.5) / 44.0;
                    float a = fi * 2.39996 + hash11(fi) * 0.7;
                    vec3 c = vec3(cos(a) * sqrt(1.0 - y * y), y, sin(a) * sqrt(1.0 - y * y));
                    float d = distance(w, c);
                    if (d < b1) { b2 = b1; b1 = d; id = fi; } else if (d < b2) { b2 = d; }
                }
                float edge = b2 - b1;

                float h = fbm3(s * 9.0 + id * 3.7);
                vec3 Ls = uRot * L;
                float hL = fbm3((s + Ls * 0.012) * 9.0 + id * 3.7);
                float lights;
                vec3 alb = domain(floor(fract(id * 0.0675) * 8.0), s, h, lights);

                float ndl = dot(n, L);
                float day = smoothstep(-0.12, 0.55, ndl);
                float bump = clamp(1.0 + (h - hL) * 5.0, 0.5, 1.5);
                float cliff = smoothstep(0.0, 0.05, edge);
                alb = mix(vec3(dot(alb, vec3(0.3, 0.6, 0.1))), alb, 0.80);
                vec3 surf = alb * (vec3(0.045, 0.055, 0.085) + 0.62 * day * bump) * mix(0.35, 1.0, cliff);
                surf += vec3(1.0, 0.78, 0.42) * lights * (1.0 - day) * smoothstep(0.08, 0.45, n.z) * 0.9;

                float cl = smoothstep(0.54, 0.74, fbm3(s * 3.4 + vec3(uTime * 0.018, 0.0, 4.0)));
                surf = mix(surf, vec3(0.92, 0.95, 1.0) * (0.03 + 0.6 * day), cl * 0.5);

                // Từng mảnh được đặt vào, phần chưa ráp vẫn là dung nham
                float placed = smoothstep(0.0, 0.10, form * 1.12 - hash11(id + 3.0));
                float m = fbm3(s * 4.0 + vec3(0.0, uT * 0.15, 0.0));
                vec3 molten = fire(m * 1.5) * (0.5 + m);
                surf = mix(molten, surf, placed);

                float settle = smoothstep(6.8, 9.5, uT);
                float seam = exp(-edge * mix(26.0, 70.0, settle));
                float pulse = 0.8 + 0.2 * sin(uTime * 1.3 + id);
                surf += fire(0.75) * seam * smoothstep(0.05, 0.35, n.z) * placed * mix(1.7, 0.62 * pulse, settle);

                float fres = pow(1.0 - n.z, 3.0);
                surf += mix(vec3(0.40, 0.62, 1.0), fire(0.7), 0.25) * fres * (0.12 + 0.9 * day) * settle;
                // Phép của Doom: năng lượng xanh lá pha đen quét qua bề mặt
                if (uDoom.z > 0.001) {
                    vec2 wave = doomWave(n, (noise3(s * 5.0) - 0.5) * 0.35);
                    vec3 dq = s * 3.2 + vec3(0.0, uTime * 0.22, uTime * 0.13);
                    float f1 = fbm3(dq + 2.2 * fbm3(dq * 1.4 - uTime * 0.10));
                    float vein = pow(1.0 - abs(2.0 * f1 - 0.95), 16.0);
                    float haze = smoothstep(0.42, 0.78, f1);
                    vec3 dark = surf * vec3(0.10, 0.26, 0.14) + vec3(0.0, 0.006, 0.002);
                    vec3 doom = dark + vec3(0.005, 0.30, 0.06) * haze * 0.30 + vec3(0.10, 1.0, 0.26) * vein * 0.62;
                    doom += vec3(0.12, 1.0, 0.30) * seam * 0.6 + vec3(0.04, 0.8, 0.20) * fres * 0.8;
                    surf = mix(surf, doom, wave.x) + vec3(0.12, 1.0, 0.30) * wave.y * 0.8;
                }
                col = mix(col, surf, smoothstep(PR + aa, PR - aa, r));
            }
            if (r > PR - aa && PR > 0.02) {
                float side = 0.25 + 0.75 * smoothstep(-0.7, 0.9, dot(p / max(r, 0.01), L.xy));
                vec3 air = mix(fire(0.65), vec3(0.32, 0.56, 1.0), smoothstep(6.0, 9.0, uT) * 0.75);
                if (uDoom.z > 0.001) {
                    float lick = fbm3(vec3(p / max(r, 0.01) * 2.6, uTime * 0.6 - r * 2.2));
                    vec2 wave = doomWave(vec3(p / max(r, 0.01), 0.0), (lick - 0.47) * 0.4);
                    air = mix(air, vec3(0.10, 1.0, 0.32), min(wave.x + wave.y, 1.0));
                    side = mix(side, 1.0, wave.x);
                    col += vec3(0.06, 0.85, 0.25) * min(wave.x + wave.y, 1.4) * smoothstep(0.35, 0.8, lick) * exp(-(r - PR) * 4.2) * 0.9;
                }
                col += air * exp(-(r - PR) * 11.0) * side * 0.65;
            }

            col += mix(vec3(1.0, 0.96, 0.9), vec3(0.72, 1.0, 0.80), uBirth) * exp(-uT * 2.4) * (0.35 + 1.3 * exp(-r * 0.35));
            col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
            gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
    `;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let program = null, u = {};
    let active = false, green = false, t = 0, banged = false, announced = false, titled = false;

    // Hướng của hành tinh là một ma trận xoay 3x3 (ghi theo hàng), không dùng góc ngang/dọc,
    // nên lật qua hai cực vẫn xoay tiếp được. Kéo chuột xoay quanh trục của màn hình.
    const AUTO_SPIN = 0.10, FRICTION = 1.8, MAX_FLING = 9;
    const mul = (a, b) => [0, 3, 6].flatMap(r => [0, 1, 2].map(c => a[r] * b[c] + a[r + 1] * b[c + 3] + a[r + 2] * b[c + 6]));
    function axisAngle(x, y, z, a) {
        const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
        return [
            c + x * x * k, x * y * k - z * s, x * z * k + y * s,
            y * x * k + z * s, c + y * y * k, y * z * k - x * s,
            z * x * k - y * s, z * y * k + x * s, c + z * z * k
        ];
    }
    const HOME = axisAngle(1, 0, 0, -0.25);
    let pose = HOME, tilt = 0;
    let pull = { x: 0, y: 0 }, fling = { x: 0, y: 0 };   // rad chờ xoay trong khung hình này; rad/s sau khi thả tay

    // Tự quay quanh trục hai cực, mặt trước trôi sang phải
    function spin(a) { pose = mul(axisAngle(0, 1, 0, -a), pose); }

    // Lăn mặt trước theo hướng (x sang phải, y xuống dưới), tính bằng rad
    function roll(x, y) {
        const a = Math.hypot(x, y);
        if (a < 1e-6) return;
        const c = Math.cos(tilt), s = Math.sin(tilt), ax = y / a, ay = x / a;
        const m = mul(pose, axisAngle(c * ax - s * ay, s * ax + c * ay, 0, -a));
        // Trực chuẩn hoá lại để sai số không dồn dần
        const l0 = Math.hypot(m[0], m[1], m[2]), X = [m[0] / l0, m[1] / l0, m[2] / l0];
        const d = X[0] * m[3] + X[1] * m[4] + X[2] * m[5];
        let Y = [m[3] - d * X[0], m[4] - d * X[1], m[5] - d * X[2]];
        const l1 = Math.hypot(...Y);
        Y = Y.map(v => v / l1);
        pose = [...X, ...Y, X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
    }

    function turn(dt, held) {
        if (held) {
            roll(pull.x, pull.y);
            const k = 1 - Math.exp(-dt * 18);
            fling.x += (pull.x / dt - fling.x) * k;
            fling.y += (pull.y / dt - fling.y) * k;
        } else {
            roll(pull.x + fling.x * dt, pull.y + fling.y * dt);
            const f = Math.exp(-dt * FRICTION), v = Math.hypot(fling.x, fling.y), cap = v > MAX_FLING ? MAX_FLING / v : 1;
            fling.x *= f * cap;
            fling.y *= f * cap;
            spin(AUTO_SPIN * dt);
        }
        pull.x = pull.y = 0;
    }

    let shards = [];

    // Tua ngược: Doctor Strange niệm phép, cảnh chạy lùi về lúc hố đen còn nguyên, rồi sáu hành tinh quay ra
    const CAST = 2.0, BACK = 4.6, UNCHARGE = 1.1, FROM = 9.6;
    const SPELL = { cast: CAST, undone: CAST + BACK + UNCHARGE, total: CAST + BACK + UNCHARGE + 4.2 };
    let rt = -1, flash = 0, titleAt = 0, onRebuilt = null;

    const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

    function init(gl, vertSource) {
        const make = (type, src) => {
            const sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
            console.error('Battleworld shader:', gl.getShaderInfoLog(sh));
            return null;
        };
        const vs = make(gl.VERTEX_SHADER, vertSource), fs = make(gl.FRAGMENT_SHADER, FRAG);
        if (!vs || !fs) return;
        const pr = gl.createProgram();
        gl.attachShader(pr, vs);
        gl.attachShader(pr, fs);
        gl.bindAttribLocation(pr, 0, 'aPos');
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return console.error('Battleworld link:', gl.getProgramInfoLog(pr));
        ['uResolution', 'uCenter', 'uRadius', 'uTime', 'uT', 'uRot', 'uTheme', 'uBirth', 'uDoom'].forEach(n => { u[n] = gl.getUniformLocation(pr, n); });
        program = pr;
    }

    // from: 'hole' hố đen nổ, 'incursion' nổ ngay với màu của Doom, 'done' đã ráp xong
    function start(from = 'hole') {
        if (active) return;
        active = true;
        green = from !== 'hole';
        rt = -1;
        flash = 0;
        Skirmish.reset();
        banged = announced = false;
        pose = HOME;
        pull = { x: 0, y: 0 };
        fling = { x: 0, y: 0 };
        t = from === 'done' || reduceMotion.matches ? DONE : from === 'incursion' ? BANG : -0.7;
        Title.prepare();
        titled = false;
        if (t >= BANG) banged = true;
        if (t === BANG && window.Music) Music.boom();
        if (from === 'done') { t = BANG + Title.END; titled = true; }
        shards = Array.from({ length: 110 }, (_, i) => ({
            ang: Math.random() * Math.PI * 2,
            far: 1.6 + Math.random() * 3.6,
            delay: Math.random() * 1.7,
            size: 3 + Math.random() * 9,
            spin: (Math.random() - 0.5) * 5,
            belt: i < 34,
            orbit: 1.42 + Math.random() * 0.55,
            speed: 0.10 + Math.random() * 0.08,
            color: SHARD_COLORS[i % SHARD_COLORS.length],
            pts: Array.from({ length: 5 }, (_, k) => {
                const a = (k / 5) * Math.PI * 2, d = 0.55 + Math.random() * 0.45;
                return [Math.cos(a) * d, Math.sin(a) * d];
            })
        }));
    }

    function stop() { active = false; shards = []; }

    function rewind(done) {
        if (!active || rt >= 0) return;
        if (reduceMotion.matches) { stop(); done(); return; }
        rt = 0;
        onRebuilt = done;
        Skirmish.fadeOut();
        // Vành đai mảnh vỡ đang quay theo t, nên giữ nguyên góc của nó khi kéo t về mốc bắt đầu tua
        titleAt = t - BANG;
        const k = t - BANG, skip = Math.max(0, k - FROM);
        for (const s of shards) { s.ang += skip * (0.05 + (s.belt ? s.speed : 0)); s.turn = skip * s.spin * 0.2; }
        t = Math.min(t, BANG + FROM);
    }

    function stepRewind(dt) {
        rt += dt;
        flash *= Math.pow(0.03, dt);
        if (rt < CAST) { spin(AUTO_SPIN * dt * (1 - rt / CAST)); return; }
        if (rt < CAST + BACK) {
            const q = (rt - CAST) / BACK;
            t = BANG + FROM * (1 - (0.45 * smooth(0, 1, q) + 0.55 * q));
            spin(-dt * 1.5 * smooth(0, 0.25, q));
        } else if (active) {
            if (banged) { banged = false; flash = 1; if (window.Music) Music.boom(0.5); }
            if (green) { stop(); onRebuilt(); return; }   // trước vụ nổ là ba Trái Đất, incursion.js tự tua tiếp
            t = BANG * (1 - (rt - CAST - BACK) / UNCHARGE);
            if (rt >= SPELL.undone) { stop(); onRebuilt(); }
        }
        if (rt >= SPELL.total) { rt = -1; flash = 0; }
    }

    // Vẽ đè lên mọi cảnh trong lúc tua, kể cả khi hố đen đã trở lại
    function overlay(o) {
        if (rt < 0) return;
        if (flash > 0.01) {
            o.ctx.fillStyle = `rgba(255, 250, 238, ${flash * 0.6})`;
            o.ctx.fillRect(0, 0, o.width, o.height);
        }
        Title.draw(o, titleAt, 1 - smooth(0, 0.8, rt));   // bấm nút giữa lúc tựa phim đang hiện thì cho mờ đi
        Skirmish.drawTimeSpell(o, radius(o.width, o.height), rt, SPELL);
    }

    // Trước vụ nổ: hố đen quá tải, rung rồi sụp vào tâm
    function chargeState() {
        const k = smooth(0, BANG, t), crush = smooth(BANG - 0.42, BANG, t);
        return { surge: k * 1.5, flare: k * k * 1.6, scale: (1 + 0.10 * k) * (1 - 0.86 * crush), shake: k * k * 7 };
    }

    // Nhường màn hình cho tựa phim: menu và tên tạm mờ đi (xem body.cinema trong index.html)
    function updateCinema() {
        const k = t - BANG;
        document.body.classList.toggle('cinema', active && rt < 0 && k > Title.START - 1 && k < Title.END - 1.6);
    }

    function step(dt, held) {
        updateCinema();
        if (rt >= 0) {
            stepRewind(dt);
            Skirmish.step(dt, false);
            return;
        }
        if (!active) return;
        t += dt;
        if (!banged && t >= BANG) { banged = true; if (window.Music) Music.boom(); }
        if (!titled && t >= BANG + Title.START) { titled = true; if (window.Music) Music.boom(0.45); }
        if (!announced && t >= DONE) { announced = true; updatePlanetHUD(false); }
        if (dt > 0) turn(dt, held);
        if (!reduceMotion.matches) Skirmish.step(dt, t >= BANG + Title.END);   // chờ tựa phim tan hẳn rồi mới đánh nhau
    }

    function drag(dx, dy) {
        if (rt >= 0) return;
        // Chia cho bán kính để điểm đang nắm đi đúng bằng quãng đường con trỏ
        const PR = radius(window.innerWidth, window.innerHeight);
        pull.x += dx / PR;
        pull.y += dy / PR;
    }

    // Gắn một điểm đang thấy trên màn hình vào bề mặt hành tinh, rồi tìm lại chỗ của nó sau khi hành tinh xoay
    const turned = () => mul(pose, axisAngle(0, 0, 1, tilt));
    function pin(x, y) {
        const m = turned(), z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
        return [0, 3, 6].map(r => m[r] * x - m[r + 1] * y + m[r + 2] * z);
    }
    function unpin(s) {
        const m = turned(), n = [0, 1, 2].map(i => m[i] * s[0] + m[i + 3] * s[1] + m[i + 6] * s[2]);
        return { x: n[0], y: -n[1], z: n[2] };
    }

    const radius = (w, h) => Math.min(Math.min(w, h) * 0.36, h * 0.255);

    function render(gl, o) {
        const PR = radius(o.width, o.height), k = t - BANG;
        tilt = o.tilt;
        if (gl && program) {
            gl.useProgram(program);
            gl.uniform2f(u.uResolution, o.canvas.width, o.canvas.height);
            gl.uniform2f(u.uCenter, o.cx * o.dpr, o.canvas.height - o.cy * o.dpr);
            gl.uniform1f(u.uRadius, PR * o.dpr);
            gl.uniform1f(u.uTime, o.time);
            gl.uniform1f(u.uT, k);
            const m = turned();
            gl.uniformMatrix3fv(u.uRot, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
            gl.uniform1f(u.uTheme, o.theme);
            gl.uniform1f(u.uBirth, green ? 1 - smooth(4.6, 8.2, k) : 0);
            gl.uniform3fv(u.uDoom, Skirmish.doomSweep());
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } else {
            drawFlatPlanet(o, PR, smooth(2.9, 5, k));
        }
        drawShards(o, PR, k);
        Skirmish.draw(o, PR);
        if (rt < 0) Title.draw(o, k);
        overlay(o);
    }

    // Khi trình duyệt không có WebGL
    function drawFlatPlanet(o, PR, grow) {
        const c = o.ctx;
        c.fillStyle = '#020307';
        c.fillRect(0, 0, o.width, o.height);
        if (grow < 0.02) return;
        c.save();
        c.translate(o.cx, o.cy);
        c.beginPath();
        c.arc(0, 0, PR * grow, 0, Math.PI * 2);
        c.clip();
        for (let i = 0; i < 26; i++) {
            c.fillStyle = SHARD_COLORS[i % 8];
            c.fillRect(((i % 6) - 3) * PR * 0.36, (Math.floor(i / 6) - 2.5) * PR * 0.42, PR * 0.34, PR * 0.40);
        }
        const g = c.createRadialGradient(-PR * 0.5, -PR * 0.4, PR * 0.1, 0, 0, PR * 1.1);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,8,0.92)');
        c.fillStyle = g;
        c.fillRect(-PR, -PR, PR * 2, PR * 2);
        c.restore();
    }

    function drawShards(o, PR, k) {
        const c = o.ctx, cosT = Math.cos(o.roll), sinT = Math.sin(o.roll);
        for (const s of shards) {
            const out = (1 - Math.exp(-k * 2.1)) * s.far;
            const pull = smooth(2.1 + s.delay, 4.6 + s.delay, k);
            const a = s.ang + k * 0.05 + pull * 1.9 + (s.belt ? Math.max(0, k - 4) * s.speed : 0);
            let x = Math.cos(a) * out, y = Math.sin(a) * out, front = true, fade = 1;
            if (s.belt) {
                const bx = Math.cos(a) * s.orbit, by = Math.sin(a) * s.orbit * 0.24;
                x += (bx * cosT - by * sinT - x) * pull;
                y += (bx * sinT + by * cosT - y) * pull;
                front = pull < 0.6 || Math.sin(a) > 0;
            } else {
                x *= 1 - pull * 0.82;
                y *= 1 - pull * 0.82;
                fade = 1 - smooth(0.7, 1, pull);
            }
            if (fade <= 0.01 || (!front && Math.hypot(x, y) < 1.01)) continue;
            const size = s.size * (PR / 190) * (s.belt ? 1 - pull * 0.45 : 1) * (front ? 1 : 0.8);
            c.save();
            c.globalAlpha = fade * (front ? 1 : 0.6);
            c.translate(o.cx + x * PR, o.cy + y * PR);
            c.rotate(k * s.spin * (1 - pull * 0.8) + (s.turn || 0));
            c.beginPath();
            s.pts.forEach(([px, py], i) => (i ? c.lineTo(px * size, py * size) : c.moveTo(px * size, py * size)));
            c.closePath();
            c.fillStyle = s.color;
            c.fill();
            c.fillStyle = 'rgba(4, 5, 12, 0.45)';
            c.fill();
            const hot = 1 - smooth(3.5, 7, k);
            c.strokeStyle = green && k < 6.4 ? `rgba(90, 255, 140, ${0.25 + hot * 0.7})` : o.theme > 0.5 ? `rgba(125, 211, 252, ${0.25 + hot * 0.7})` : `rgba(255, 176, 84, ${0.25 + hot * 0.7})`;
            c.lineWidth = 1;
            c.stroke();
            c.restore();
        }
    }

    return {
        init, start, stop, rewind, overlay, step, drag, render, chargeState, radius, pin, unpin,
        get active() { return active; },
        get exploded() { return active && banged; },
        get done() { return active && announced && rt < 0; },
        get rewinding() { return rt >= 0 && (active || green); },
        seek(v) { t = v; banged = v >= BANG; }
    };
})();
