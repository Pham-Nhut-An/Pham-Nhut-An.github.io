/* Cảnh mở trang: các chiều không gian nứt ra, ba Trái Đất của ba vũ trụ lộ diện, từ từ va vào nhau,
   sức mạnh xanh lá của Doctor Doom bùng lên và ép tất cả thành Battleworld (battleworld.js diễn tiếp).
   Ảnh bề mặt earth.jpg: nửa trên là ban ngày, nửa dưới là đèn đêm, ảnh gốc của NASA. */
const Incursion = (() => {
    // Mốc thời gian, tính bằng giây từ lúc mở trang
    const RIFT = 0.7, ARRIVE = 2.0, DRIFT = 5.2, TOUCH = 11.8, CRUSH = 14.4, END = 15.2;

    const FRAG = `
        precision highp float;
        uniform vec2 uResolution;
        uniform vec2 uCenter;
        uniform float uRadius;
        uniform float uTime;
        uniform vec4 uEarth[3];   // x, y, bán kính, độ rõ
        uniform mat3 uSpin[3];    // hướng nhìn -> toạ độ trên bề mặt
        uniform vec4 uRift[3];    // x, y, tầm nứt, bán kính lỗ thủng
        uniform float uBreak;     // vỏ Trái Đất nứt
        uniform float uDoom;      // sức mạnh của Doom
        uniform float uFlash;
        uniform sampler2D uMap;

        float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
        }
        vec2 hash22(vec2 p) { float n = hash21(p); return vec2(n, hash21(p + n + 7.13)); }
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

        // Màu bầu trời của từng vũ trụ
        vec3 realm(int i) { return i == 0 ? vec3(1.0, 0.20, 0.10) : i == 1 ? vec3(0.62, 0.30, 1.0) : vec3(0.16, 0.52, 1.0); }

        const float SPOKES = 13.0;
        const float RINGS = 1.7;
        // Vết vỡ như kính bị đập: Voronoi trên toạ độ cực, mảnh nhỏ ở tâm và lớn dần ra xa.
        // Mảnh có tâm nằm trong bán kính lỗ thì đã rơi mất, để lộ vũ trụ bên kia.
        // Trả về: khoảng cách tới đường nứt, 1 nếu mảnh đã rơi, số ngẫu nhiên của mảnh
        float fallen(vec2 cell, float cy, float seed, float open) {
            float h = hash21(vec2(mod(cell.x, SPOKES), cell.y) + seed + 3.3);
            return step((exp(cy / RINGS) - 0.03) * (0.72 + 0.56 * h), open);
        }
        vec3 shatter(vec2 d, float r, float seed, float open) {
            vec2 g = vec2(atan(d.y, d.x) / 6.28318 * SPOKES, log(r + 0.03) * RINGS);
            vec2 i = floor(g), f = fract(g), best = vec2(0.0), bid = vec2(0.0);
            float md = 9.0;
            for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
                vec2 o = vec2(float(x), float(y)), c = i + o;
                vec2 v = o + 0.08 + 0.84 * hash22(vec2(mod(c.x, SPOKES), c.y) + seed) - f;
                float dd = dot(v, v);
                if (dd < md) { md = dd; best = v; bid = c; }
            }
            float hole = fallen(bid, g.y + best.y, seed, open), e = 9.0;
            for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
                vec2 o = vec2(float(x), float(y)), c = i + o;
                vec2 v = o + 0.08 + 0.84 * hash22(vec2(mod(c.x, SPOKES), c.y) + seed) - f;
                vec2 w = v - best;
                if (dot(w, w) < 0.0001) continue;
                if (hole > 0.5 && fallen(c, g.y + v.y, seed, open) > 0.5) continue;   // giữa hai mảnh đã rơi không còn đường nứt
                e = min(e, dot(0.5 * (best + v), normalize(w)));
            }
            return vec3(e * (r + 0.03) * 0.52, hole, hash21(vec2(mod(bid.x, SPOKES), bid.y) + seed + 3.3));
        }

        // Đường nứt trên vỏ hành tinh
        float crust(vec3 s) {
            s += (vec3(noise3(s * 5.0), noise3(s * 5.0 + 31.0), noise3(s * 5.0 + 67.0)) - 0.5) * 0.35;
            vec3 i = floor(s), f = fract(s);
            float a = 9.0, b = 9.0;
            for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
                vec3 o = vec3(float(x), float(y), float(z));
                float h = hash31(i + o);
                vec3 v = o + vec3(h, fract(h * 57.3), fract(h * 113.7)) - f;
                float d = dot(v, v);
                if (d < a) { b = a; a = d; } else if (d < b) { b = d; }
            }
            return sqrt(b) - sqrt(a);
        }

        void main() {
            vec2 p = (gl_FragCoord.xy - uCenter) / uRadius;
            vec2 sky = (gl_FragCoord.xy - uCenter) / uResolution.y;
            float px = 1.0 / uRadius, r0 = length(p);
            vec3 col = vec3(0.0), glow = vec3(0.0);
            vec2 bend = vec2(0.0);
            float facet = 0.0, through = 0.0;
            vec3 other = vec3(0.0);

            // Ba Trái Đất: chỗ nào đè nhau thì mặt gần mắt hơn được thấy
            float z1 = -9.0, z2 = -9.0, vis = 0.0, rad = 1.0, rim = 0.0;
            vec3 n = vec3(0.0), s = vec3(0.0), tint = vec3(0.0);
            vec2 mid = vec2(0.0);
            vec3 halo = vec3(0.0);
            for (int i = 0; i < 3; i++) {
                vec4 E = uEarth[i];
                if (E.w < 0.001) continue;
                vec2 q = (p - E.xy) / E.z;
                float rr = dot(q, q), len = sqrt(rr);
                vec3 hue = mix(vec3(0.34, 0.60, 1.0), realm(i), 0.30);
                float lit = 0.3 + 0.7 * smoothstep(-0.8, 0.8, dot(q / max(len, 0.001), vec2(-0.79, 0.61)));
                if (rr >= 1.0) { halo += hue * exp(-(len - 1.0) * 15.0) * E.w * lit * 0.75; continue; }
                vec3 m = vec3(q, sqrt(1.0 - rr));
                float z = m.z * E.z;
                if (z > z1) {
                    z2 = z1; z1 = z; n = m; s = uSpin[i] * m; vis = E.w; rad = E.z; tint = hue; mid = E.xy;
                    rim = smoothstep(1.0, 1.0 - 3.0 * px / E.z, len);
                } else if (z > z2) z2 = z;
            }
            bool hidden = vis * rim > 0.999;    // nền ở đây bị hành tinh che kín, khỏi tính

            // Không gian vỡ quanh ba điểm xâm lấn
            for (int i = 0; i < 3; i++) {
                vec4 F = uRift[i];
                if (hidden || F.z < 0.01) continue;
                vec2 d = p - F.xy;
                float r = length(d), fi = float(i);
                float reach = F.z * (0.55 + 0.9 * noise3(vec3(d / max(r, 0.001) * 2.3, fi * 7.0)));
                if (r > reach + 0.4) continue;
                vec2 jag = vec2(noise3(vec3(d * 5.0, fi)), noise3(vec3(d * 5.0, fi + 9.0))) - 0.5;
                vec2 dj = d + jag * 0.07 * r;
                vec3 c = shatter(dj, length(dj), fi * 13.0, F.w);
                float live = smoothstep(reach, reach * 0.55, r);
                vec3 hue = realm(i);
                float hole = c.y;
                if (hole > 0.5) {
                    float neb = fbm3(vec3(d * 1.5 + fi * 5.0, uTime * 0.05));
                    float neb2 = fbm3(vec3(d * 3.4 - neb * 2.0, fi * 3.0 - uTime * 0.04));
                    other = mix(hue, hue.zxy, 0.25 * neb2) * (0.03 + 1.1 * pow(smoothstep(0.28, 0.80, neb), 1.6) * neb2) + stars(sky * 0.8 + fi * 3.7 + d * 0.1) * 1.1;
                    other *= 0.55 + 0.45 * smoothstep(0.0, 0.10, c.x);                           // bóng của mép kính dày
                    other += mix(hue, vec3(1.0, 0.95, 0.92), 0.5) * exp(-c.x * 75.0) * 0.8;
                    through = 1.0;
                } else {
                    bend += (vec2(c.z, fract(c.z * 37.0)) - 0.5) * 0.07 * live;
                    facet += (c.z - 0.45) * 0.10 * live;
                }
                float w = px * 0.9 + 0.010 * live * smoothstep(1.6, 0.2, r);
                float line = smoothstep(w, w * 0.25, c.x) * live * (1.0 - hole);
                float pulse = 0.75 + 0.25 * sin(uTime * 3.0 - r * 7.0 + fi * 2.0);
                glow += (mix(hue, vec3(1.0, 0.93, 0.9), 0.55) * line * 1.1 + hue * exp(-c.x * 45.0) * live * 0.30 * (1.0 - hole)) * pulse;
                glow += hue * exp(-r * 1.9) * 0.10 * min(F.z, 1.0);
            }
            glow = mix(glow, vec3(0.10, 1.0, 0.30) * dot(glow, vec3(0.45)), uDoom * 0.85);

            float dust = noise3(vec3(p * 0.9, 2.0)) * 0.7 + noise3(vec3(p * 2.1, 5.0)) * 0.3;
            if (!hidden) col = stars(sky + bend) + vec3(0.030, 0.042, 0.085) * smoothstep(0.25, 1.0, dust);
            col += max(facet, 0.0) * vec3(0.55, 0.62, 0.85);
            other = mix(other, vec3(0.05, 0.75, 0.22) * dot(other, vec3(0.6)), uDoom * 0.9);
            col = mix(col, other, through) + glow;

            // Phép của Doom phía sau ba hành tinh
            vec2 dir = p / max(r0, 0.001);
            float f1 = 0.0;
            if (uDoom > 0.001) {
                float tw = 1.6 / (0.5 + r0) + uTime * 0.25;
                vec2 sw = mat2(cos(tw), -sin(tw), sin(tw), cos(tw)) * p;
                f1 = fbm3(vec3(sw * 1.5, uTime * 0.35) + 1.6 * fbm3(vec3(sw * 2.4, 4.0 - uTime * 0.3)));
                float vein = pow(1.0 - abs(2.0 * f1 - 0.98), 13.0);
                float fall = exp(-max(r0 - 0.4, 0.0) * mix(2.8, 1.15, uDoom));
                col += (vec3(0.02, 0.55, 0.12) * smoothstep(0.35, 0.8, f1) + vec3(0.25, 1.0, 0.40) * vein * 1.2) * fall * uDoom;
            }

            col += halo;
            if (z1 > -8.0) {
                vec3 L = normalize(vec3(-0.62, 0.48, 0.62));
                float ndl = dot(n, L), day = smoothstep(-0.10, 0.60, ndl);
                vec2 uv = vec2(atan(s.x, s.z) / 6.28318 + 0.5, acos(clamp(s.y, -1.0, 1.0)) / 3.14159);
                vec3 land = texture2D(uMap, vec2(uv.x, uv.y * 0.498)).rgb;
                vec3 dark = texture2D(uMap, vec2(uv.x, 0.502 + uv.y * 0.498)).rgb;
                float lamps = max(dark.r - dark.b * 0.55, 0.0);
                land = pow(land, vec3(1.25)) * 1.55;
                float sea = smoothstep(0.02, 0.16, land.b - land.r);
                vec3 surf = land * (vec3(0.02, 0.026, 0.05) + 1.05 * day);
                surf += pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 26.0) * sea * vec3(1.0, 0.92, 0.78) * 0.45;
                surf += lamps * vec3(1.0, 0.76, 0.42) * (1.0 - day) * 2.2;
                float cl = smoothstep(0.44, 0.72, fbm3(s * vec3(3.2, 5.2, 3.2) + 1.4 * fbm3(s * 4.0 + uTime * 0.02)) * 0.78);
                surf = mix(surf, vec3(0.95, 0.97, 1.0) * (0.025 + 0.95 * day), cl * 0.85);
                float fres = pow(1.0 - n.z, 2.6);
                surf += tint * fres * (0.10 + 1.0 * day);

                // Mặt hướng vào nhau bị xé nứt trước
                vec2 toMid = -mid / max(length(mid), 0.001);
                float face = dot(n.xy, toMid);
                float hurt = smoothstep(1.0 - 1.9 * uBreak, 1.25 - 1.9 * uBreak, face + (noise3(s * 6.0) - 0.5) * 0.5);
                if (hurt > 0.001) {
                    float e = crust(s * 3.4);
                    float line = exp(-e * mix(34.0, 15.0, uBreak)) * hurt;
                    vec3 hot = mix(vec3(1.0, 0.42, 0.10), vec3(0.16, 1.0, 0.36), uDoom);
                    surf *= 1.0 - 0.55 * hurt * smoothstep(0.16, 0.0, e);
                    surf += hot * line * 1.25 + mix(vec3(1.0), hot, 0.4) * pow(line, 5.0) * 0.6;
                }
                // Ánh phép hắt lên và mối ép giữa hai hành tinh
                surf += vec3(0.05, 0.80, 0.22) * uDoom * smoothstep(-0.1, 1.0, face) * 0.55;
                float seam = exp(-(z1 - z2) / rad * 9.0) * step(-8.0, z2);
                surf += vec3(0.35, 1.0, 0.50) * seam * (0.5 + uDoom) * 1.3;
                col = mix(col, surf, vis * rim);
            }

            if (uDoom > 0.001) {
                float core = exp(-r0 * mix(7.0, 2.2, uDoom)) * uDoom;
                float ray = pow(noise3(vec3(dir * 5.0, uTime * 1.3)), 3.0) * exp(-r0 * 1.1) * uDoom;
                col += vec3(0.12, 1.0, 0.34) * (core * 1.1 + ray * 0.9) + vec3(0.8, 1.0, 0.85) * core * core * 0.9;
                float v = pow(1.0 - abs(2.0 * f1 - 1.02), 22.0) * exp(-r0 * 0.9) * uDoom;
                col += vec3(0.35, 1.0, 0.5) * v * 0.8;
            }
            col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
            col = mix(clamp(col, 0.0, 1.0), vec3(0.86, 1.0, 0.90), uFlash * (0.15 + 0.85 * exp(-r0 * 0.75)));
            gl_FragColor = vec4(col, 1.0);
        }
    `;

    const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;
    let program = null, u = {}, map = null, glRef = null;
    let active = false, t = 0, dir = 1, cues = [], rocks = [], onDone = null;

    function init(gl, vertSource, spare) {
        const make = (type, src) => {
            const sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
            console.error('Incursion shader:', gl.getShaderInfoLog(sh));
            return null;
        };
        const vs = make(gl.VERTEX_SHADER, vertSource), fs = make(gl.FRAGMENT_SHADER, FRAG);
        if (!vs || !fs) return;
        const pr = gl.createProgram();
        gl.attachShader(pr, vs);
        gl.attachShader(pr, fs);
        gl.bindAttribLocation(pr, 0, 'aPos');
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return console.error('Incursion link:', gl.getProgramInfoLog(pr));
        ['uResolution', 'uCenter', 'uRadius', 'uTime', 'uEarth', 'uSpin', 'uRift', 'uBreak', 'uDoom', 'uFlash', 'uMap'].forEach(n => { u[n] = gl.getUniformLocation(pr, n); });
        program = pr;
        glRef = gl;

        map = gl.createTexture();
        const upload = img => {
            gl.bindTexture(gl.TEXTURE_2D, map);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        };
        // Dùng tạm Trái Đất vẽ tay cho tới khi ảnh tải xong, hoặc khi mở file trực tiếp từ máy (trình duyệt không cho nạp ảnh)
        const stand = document.createElement('canvas');
        stand.width = 512;
        stand.height = 512;
        const c = stand.getContext('2d');
        c.fillRect(0, 0, 512, 512);
        c.drawImage(spare, 0, 0, 512, 256);
        upload(stand);
        const img = new Image();
        img.onload = () => { try { upload(img); } catch (e) { /* giữ ảnh tạm */ } };
        img.src = 'earth.jpg';
    }

    // Chỗ đứng của ba Trái Đất, theo đơn vị bán kính Battleworld, y hướng lên
    function layout(o, PR) {
        const hw = o.width / 2 / PR;
        if (hw < 2.1) return { size: 0.52, from: [[-hw * 0.42, 1.12], [hw * 0.46, 0.14], [-hw * 0.38, -0.92]], meet: [120, 0, 240] };
        const x = Math.min(hw * 0.64, 2.5);
        return { size: 0.58, from: [[-x, -0.22], [0, 0.42], [x, -0.12]], meet: [210, 90, 330] };
    }

    function scene(o, PR) {
        const { size, from, meet } = layout(o, PR);
        return from.map(([fx, fy], i) => {
            const born = ARRIVE + i * 0.75;
            const come = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - born) / 3.0)), 3);
            const swell = 1 + 0.10 * smooth(DRIFT, TOUCH, t) - 0.22 * smooth(TOUCH, CRUSH, t);
            const r = Math.max(0.001, size * mix(0.05, 1, come) * swell * (1 - 0.8 * smooth(CRUSH, END, t)));
            // Đi chậm lúc đầu, nhanh dần khi trọng lực kéo mạnh
            const k = Math.pow(Math.max(0, Math.min(1, (t - DRIFT) / (TOUCH - DRIFT))), 1.9);
            const gap = size * 1.10 * 1.155 * mix(1, 0.42, smooth(TOUCH, CRUSH, t)) * (1 - smooth(CRUSH, END, t));
            const a = (meet[i] - 40 * smooth(TOUCH, END, t)) * Math.PI / 180;
            const bow = Math.sin(Math.PI * k) * 0.16, tx = Math.cos(a) * gap, ty = Math.sin(a) * gap;
            const bob = Math.sin(t * 0.8 + i * 2.1) * 0.02 * (1 - k);
            const x = mix(fx, tx, k) - (ty - fy) * bow, y = mix(fy, ty, k) + (tx - fx) * bow + bob;
            return { x, y, r, vis: smooth(born, born + 0.8, t), fx, fy, size, born };
        });
    }

    // Đá bắn ra từ các chỗ va chạm. Vị trí tính thẳng từ thời gian nên tua ngược cũng đúng
    function makeRocks() {
        rocks = Array.from({ length: 90 }, () => {
            const a = Math.random() * Math.PI * 2;
            return {
                at: TOUCH - 0.1 + Math.pow(Math.random(), 1.4) * 2.6, a, v: 0.35 + Math.random() * 1.3, off: Math.random() * 0.45,
                size: 1.5 + Math.pow(Math.random(), 2) * 8, spin: (Math.random() - 0.5) * 7, green: Math.random() < 0.55,
                pts: Array.from({ length: 6 }, (_, k) => { const b = k / 6 * Math.PI * 2, d = 0.55 + Math.random() * 0.45; return [Math.cos(b) * d, Math.sin(b) * d]; })
            };
        });
    }

    function start(done) {
        if (!program) return false;
        active = true;
        t = 0;
        dir = 1;
        onDone = done;
        cues = [RIFT, ARRIVE + 0.4, TOUCH, CRUSH];
        makeRocks();
        return true;
    }

    // Sau khi Doctor Strange tua Battleworld về trước vụ nổ: ba Trái Đất tách ra, vết nứt khép lại, rồi diễn lại
    function startReversed(done) {
        if (!start(done)) return false;
        t = END;
        dir = -1;
        return true;
    }

    function stop() { active = false; }

    function step(dt, hold) {
        if (!active) return;
        if (dir < 0) {
            t = Math.max(0, t - dt * END / 4.6);
            if (t === 0 && !hold) dir = 1;
            return;
        }
        t += dt;
        while (cues.length && t >= cues[0]) {
            const level = { [RIFT]: 0.3, [TOUCH]: 0.8, [CRUSH]: 0.5 }[cues.shift()] || 0.25;
            if (window.Music) Music.boom(level);
        }
        if (t >= END) { stop(); onDone(); }
    }

    // Độ rung máy quay, tính bằng pixel
    const shake = () => (active ? 5 * smooth(TOUCH - 0.1, TOUCH + 0.1, t) * (1 - 0.65 * smooth(TOUCH + 0.2, TOUCH + 1.4, t)) + 9 * smooth(CRUSH - 0.8, END, t) + 1.5 * smooth(RIFT, RIFT + 0.1, t) * (1 - smooth(RIFT + 0.2, RIFT + 0.8, t)) : 0);

    function render(gl, o, PR) {
        const E = scene(o, PR), doom = smooth(TOUCH - 0.15, CRUSH, t);
        gl.useProgram(program);
        gl.bindTexture(gl.TEXTURE_2D, map);
        gl.uniform1i(u.uMap, 0);
        gl.uniform2f(u.uResolution, o.canvas.width, o.canvas.height);
        gl.uniform2f(u.uCenter, o.cx * o.dpr, o.canvas.height - o.cy * o.dpr);
        gl.uniform1f(u.uRadius, PR * o.dpr);
        gl.uniform1f(u.uTime, o.time);
        gl.uniform4fv(u.uEarth, E.flatMap(e => [e.x, e.y, e.r, e.vis]));
        gl.uniformMatrix3fv(u.uSpin, false, E.flatMap((e, i) => {
            // Mỗi vũ trụ quay một mặt khác nhau về phía mình: châu Mỹ, châu Á, châu Âu và châu Phi
            const lon = [-1.6, 1.75, 0.35][i] - t * 0.05, lat = [0.30, 0.22, 0.25][i];
            const cl = Math.cos(lon), sl = Math.sin(lon), ca = Math.cos(lat), sa = Math.sin(lat);
            return [cl, 0, -sl, -sl * sa, ca, -cl * sa, sl * ca, sa, cl * ca];
        }));
        gl.uniform4fv(u.uRift, E.flatMap((e, i) => {
            const at = RIFT + i * 0.75, wide = smooth(at, at + 0.5, t) * 0.7 + smooth(at + 0.5, at + 4, t) * 1.5 + 2.2 * smooth(TOUCH - 0.2, CRUSH, t);
            return [e.fx, e.fy, wide, e.size * 1.35 * smooth(at + 0.5, at + 2.4, t)];
        }));
        gl.uniform1f(u.uBreak, 0.42 * smooth(TOUCH - 2.4, TOUCH, t) + 0.75 * smooth(TOUCH, CRUSH, t));
        gl.uniform1f(u.uDoom, doom);
        gl.uniform1f(u.uFlash, Math.pow(smooth(CRUSH + 0.2, END, t), 2));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        drawRocks(o, PR);
    }

    function drawRocks(o, PR) {
        const c = o.ctx, suck = smooth(CRUSH - 0.3, END, t);
        for (const k of rocks) {
            const age = t - k.at;
            if (age <= 0) continue;
            const d = (k.off + k.v * (1 - Math.exp(-age * 0.9)) * 1.6) * (1 - suck), size = k.size * PR / 190;
            c.save();
            c.globalAlpha = Math.min(1, age * 5) * (1 - smooth(0, 0.6, suck));
            c.translate(o.cx + Math.cos(k.a) * d * PR, o.cy - Math.sin(k.a) * d * PR);
            c.rotate(age * k.spin);
            c.beginPath();
            k.pts.forEach(([x, y], i) => (i ? c.lineTo(x * size, y * size) : c.moveTo(x * size, y * size)));
            c.closePath();
            c.fillStyle = '#191512';
            c.fill();
            c.strokeStyle = k.green ? 'rgba(90, 255, 140, 0.85)' : 'rgba(255, 160, 80, 0.8)';
            c.lineWidth = 1;
            c.stroke();
            c.restore();
        }
    }

    return {
        init, start, startReversed, stop, step, render, shake,
        get active() { return active; },
        get stage() { return dir < 0 ? 'back' : t < DRIFT ? 'rift' : t < TOUCH ? 'drift' : 'doom'; },
        seek(v) { t = v; }
    };
})();
