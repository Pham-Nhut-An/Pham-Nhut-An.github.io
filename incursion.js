/* Cảnh mở trang, phỏng theo Avengers: Doomsday. Ba vũ trụ xâm lấn nhau, ba Trái Đất lộ ra qua các vết nứt.
   Fantastic Four và Captain America đi lắp súng đẩy ba Trái Đất ra xa. Doom chiếm quyền cả ba khẩu.
   Các anh hùng kịp phá hai khẩu, còn khẩu trên Trái Đất của X-Men tự quay lại bắn nổ chính Trái Đất đó.
   Hai Trái Đất còn lại lao vào nhau, Shang-Chi và Magneto cố giữ nhưng thất bại, rồi Doom rèn chúng thành Battleworld
   (battleworld.js diễn tiếp).
   Ảnh bề mặt earth.jpg: nửa trên là ban ngày, nửa dưới là đèn đêm, ảnh gốc của NASA.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Incursion = (() => {
    // Mốc thời gian, tính bằng giây từ lúc mở trang
    const RIFT = 0.7, ARRIVE = 2.0;                    // không gian nứt, các Trái Đất ló ra
    const SHIP = 5.4, PUSH = 11.6;                     // tàu cất cánh, súng cùng bắn đẩy ra xa
    const BETRAY = 15.0, STRIKE = 16.2;                // Doom chiếm ba khẩu súng, các anh hùng lao tới phá
    const FIRE = 18.6, BLAST = 20.4;                   // khẩu còn lại bắn, Trái Đất của X-Men nổ
    const FALL = 21.6, HOLD = 25.0, FAIL = 29.2;       // hai Trái Đất lao vào nhau, bị giữ lại, rồi tuột
    const TOUCH = 30.0, CRUSH = 32.6, END = 33.4;      // va chạm, bị ép lại, nổ

    const FRAG = `
        precision highp float;
        uniform vec2 uResolution;
        uniform vec2 uCenter;
        uniform float uRadius;
        uniform float uTime;
        uniform vec4 uEarth[3];   // x, y, bán kính, độ rõ
        uniform mat3 uSpin[3];    // hướng nhìn -> toạ độ trên bề mặt
        uniform vec4 uRift[3];    // x, y, tầm nứt, bán kính lỗ thủng
        uniform float uBreak[3];  // vỏ Trái Đất nứt
        uniform float uHot[3];    // vết nứt màu dung nham (0) hay màu phép của Doom (1)
        uniform vec3 uBlast;      // Trái Đất của X-Men nổ: x, y, số giây từ lúc nổ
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
            float cracked = 0.0, green = 0.0;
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
                    z2 = z1; z1 = z; n = m; s = uSpin[i] * m; vis = E.w; rad = E.z; tint = hue; mid = E.xy; cracked = uBreak[i]; green = uHot[i];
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
                float hurt = smoothstep(1.0 - 1.9 * cracked, 1.25 - 1.9 * cracked, face + (noise3(s * 6.0) - 0.5) * 0.5);
                if (hurt > 0.001) {
                    float e = crust(s * 3.4);
                    float line = exp(-e * mix(34.0, 15.0, min(cracked, 1.0))) * hurt;
                    vec3 hot = mix(vec3(1.0, 0.42, 0.10), vec3(0.16, 1.0, 0.36), max(uDoom, green));
                    surf *= 1.0 - 0.55 * hurt * smoothstep(0.16, 0.0, e);
                    surf += hot * line * 1.25 + mix(vec3(1.0), hot, 0.4) * pow(line, 5.0) * 0.6;
                }
                // Ánh phép hắt lên và mối ép giữa hai hành tinh
                surf += vec3(0.05, 0.80, 0.22) * uDoom * smoothstep(-0.1, 1.0, face) * 0.55;
                float seam = exp(-(z1 - z2) / rad * 9.0) * step(-8.0, z2);
                surf += vec3(0.35, 1.0, 0.50) * seam * (0.5 + uDoom) * 1.3;
                col = mix(col, surf, vis * rim);
            }

            // Trái Đất của X-Men nổ tung
            if (uBlast.z > 0.0 && uBlast.z < 4.0) {
                vec2 d = p - uBlast.xy;
                float r = length(d), age = uBlast.z, size = 0.55 + 1.15 * (1.0 - exp(-age * 1.7));
                if (r < size * 1.5) {
                    float f = fbm3(vec3(d * 2.6 / size, age * 0.7) + 1.5 * fbm3(vec3(d * 3.4 / size, 3.0 - age)));
                    float body = smoothstep(1.0, 0.15, r / size + (f - 0.47) * 1.3) * exp(-age * 1.15);
                    col = mix(col, vec3(0.05, 0.75, 0.22) * f * 1.8 + vec3(0.7, 1.0, 0.8) * pow(f, 2.5) * 2.4 * exp(-age * 1.4), min(body * 1.7, 1.0));
                }
                float ring = (r - 0.4 - age * 1.9) / (0.05 + age * 0.07);
                col += vec3(0.25, 1.0, 0.45) * exp(-ring * ring) * exp(-age * 1.5) * 0.9;
                col += vec3(0.75, 1.0, 0.85) * exp(-age * 5.0) * exp(-r * 0.9) * 1.1;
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
    const clamp01 = v => Math.max(0, Math.min(1, v));
    let program = null, u = {}, map = null, glRef = null;
    let active = false, t = 0, dir = 1, cues = [], noises = [], rocks = [], onDone = null;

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
        ['uResolution', 'uCenter', 'uRadius', 'uTime', 'uEarth', 'uSpin', 'uRift', 'uBreak', 'uHot', 'uBlast', 'uDoom', 'uFlash', 'uMap'].forEach(n => { u[n] = gl.getUniformLocation(pr, n); });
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

    // ---------------------------------------------------------------- đường đi của ba Trái Đất
    // 0: Trái Đất-10005 của X-Men, 1: Trái Đất-616, 2: Trái Đất-828 của Fantastic Four.
    // Đơn vị là bán kính Battleworld, y hướng lên. home: chỗ hiện ra, near: sau khi trôi lại gần, far: sau khi bị đẩy ra,
    // aim: chỗ các tia đẩy gặp nhau, axis: hướng từ tâm tới Trái Đất-616 lúc hai Trái Đất cuối va nhau
    function layout(o, PR) {
        const hw = o.width / 2 / PR;
        const top = (o.height * 0.45 - 104) / PR, up = Math.min(1.16, top - 0.51);    // chừa chỗ cho menu ở trên
        if (hw < 2.1) return {
            size: 0.50, aim: [-hw * 0.42, 0.12], axis: [0.35, 0.937], hero: 1.25, lift: 0.34, flip: -1, doom: [hw * 0.02, -0.34], throne: [0, Math.min(1.45, top - 0.32)],
            home: [[-hw * 0.42, up * 0.95], [hw * 0.46, 0.16], [-hw * 0.38, -0.92]],
            near: [[-hw * 0.38, up * 0.82], [hw * 0.42, 0.14], [-hw * 0.34, -0.74]],
            far: [[-hw * 0.46, up], [hw * 0.54, 0.16], [-hw * 0.44, -0.98]]
        };
        const x = Math.min(hw * 0.64, 2.4);
        return {
            size: 0.55, aim: [0, -0.52], axis: [-1, 0], hero: 1.5, lift: 0.55, flip: 1, doom: [0, -0.52], throne: [0, 0.98],
            home: [[-x, -0.20], [0, 0.42], [x, -0.12]],
            near: [[-x * 0.70, -0.24], [0, 0.44], [x * 0.70, -0.18]],
            far: [[-x * 1.04, -0.16], [0, 0.60], [x * 1.04, -0.12]]
        };
    }

    function scene(L) {
        const { size, home, near, far, axis } = L;
        return home.map((h, i) => {
            const born = ARRIVE + i * 0.75;
            const come = 1 - Math.pow(1 - clamp01((t - born) / 3.0), 3);
            const swell = 1 + 0.10 * smooth(FALL, TOUCH, t) - 0.14 * smooth(TOUCH, CRUSH, t);
            const r = Math.max(0.001, size * mix(0.05, 1, come) * swell * (1 - 0.8 * smooth(CRUSH, END, t)));
            const draw = Math.pow(clamp01((t - SHIP) / (PUSH - SHIP)), 1.6), pushed = 1 - Math.pow(1 - clamp01((t - PUSH - 0.4) / 3.0), 3);
            let x = mix(mix(h[0], near[i][0], draw), far[i][0], pushed), y = mix(mix(h[1], near[i][1], draw), far[i][1], pushed);
            y += Math.sin(t * 0.8 + i * 2.1) * 0.02 * (1 - smooth(FALL, HOLD, t));
            if (i && t > FALL) {
                // Khoảng hở giữa hai mặt cầu: khép nhanh, bị giữ lại, nhích dần, rồi sập vào nhau
                const gap = mix(mix(0.86, 0.60, smooth(HOLD, FAIL, t)), -0.05, Math.pow(clamp01((t - FAIL) / (TOUCH - FAIL)), 1.8));
                const reach = (size * 1.10 + gap / 2) * mix(1, 0.40, smooth(TOUCH, CRUSH, t)) * (1 - smooth(CRUSH, END, t));
                const go = Math.pow(smooth(FALL, HOLD, t), 1.3), side = i === 1 ? 1 : -1, turn = -0.6 * smooth(TOUCH, END, t);
                const ax = axis[0] * Math.cos(turn) - axis[1] * Math.sin(turn), ay = axis[0] * Math.sin(turn) + axis[1] * Math.cos(turn);
                const strain = holding() * 0.010;
                x = mix(x, ax * reach * side, go) + Math.sin(t * 47 + i) * strain;
                y = mix(y, ay * reach * side, go) + Math.cos(t * 53 + i) * strain;
            }
            const vis = smooth(born, born + 0.8, t) * (i ? 1 : 1 - smooth(BLAST, BLAST + 0.25, t));
            return { x, y, r, vis, fx: h[0], fy: h[1], size };
        });
    }
    const WRECKED = [Infinity, STRIKE + 1.5, STRIKE + 2.1];      // lúc từng khẩu súng bị phá
    const holding = () => smooth(HOLD - 0.4, HOLD + 0.3, t) * (1 - smooth(FAIL, FAIL + 0.3, t));

    // Đá bắn ra từ vụ nổ và chỗ va chạm. Vị trí tính thẳng từ thời gian nên tua ngược cũng đúng
    function makeRocks() {
        rocks = Array.from({ length: 150 }, (_, n) => {
            const blast = n < 70, a = Math.random() * Math.PI * 2;
            return {
                blast, a, at: blast ? BLAST + Math.random() * 0.15 : TOUCH - 0.1 + Math.pow(Math.random(), 1.4) * 2.6,
                v: 0.35 + Math.random() * 1.3, off: Math.random() * 0.45,
                size: 1.5 + Math.pow(Math.random(), 2) * (blast ? 11 : 8), spin: (Math.random() - 0.5) * 7, green: Math.random() < 0.6,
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
        cues = [[RIFT, 0.3], [ARRIVE + 0.4, 0.25], [PUSH, 0.4], [WRECKED[1], 0.45], [WRECKED[2], 0.45], [FIRE, 0.4], [BLAST, 0.9], [FAIL, 0.4], [TOUCH, 0.9], [CRUSH, 0.5]];
        noises = [
            [RIFT, 'crack', 1], [RIFT + 0.75, 'crack', 0.7], [RIFT + 1.5, 'crack', 0.6], [SHIP, 'thrust', 1], [SHIP + 3, 'thrust', 0.7],
            [PUSH - 1.5, 'charge', 0.8], [PUSH, 'cannon', 0.9], [BETRAY, 'alarm', 1], [STRIKE, 'swing', 1], [STRIKE + 0.7, 'swing', 1],
            [WRECKED[1], 'hit', 1], [WRECKED[2], 'hit', 1], [FIRE - 1.6, 'charge', 1], [FIRE, 'cannon', 1], [FALL, 'whoosh', 1.2], [FALL + 1.6, 'whoosh', 1.4],
            [HOLD, 'strain', 1], [FAIL, 'crack', 1], [CRUSH - 1.2, 'gather', 0.9]
        ].sort((a, b) => a[0] - b[0]);
        makeRocks();
        return true;
    }

    // Sau khi Doctor Strange tua Battleworld về trước vụ nổ: mọi thứ chạy lùi, vết nứt khép lại, rồi diễn lại
    function startReversed(done) {
        if (!start(done)) return false;
        t = END;
        dir = -1;
        Sfx.play('gather', { level: 0.6 });
        return true;
    }

    function stop() { active = false; }

    function step(dt, hold) {
        if (!active) return;
        Skirmish.step(dt, false);       // cho áo choàng và tia lửa của nhân vật chuyển động
        if (dir < 0) {
            t = Math.max(0, t - dt * END / 4.6);
            if (t === 0 && !hold) dir = 1;
            return;
        }
        t += dt;
        while (cues.length && t >= cues[0][0]) {
            const [, level] = cues.shift();
            if (window.Music) Music.boom(level);
        }
        while (noises.length && t >= noises[0][0]) {
            const [at, name, level] = noises.shift();
            if (t - at < 0.3) Sfx.play(name, { level });
        }
        if (t >= END) { stop(); onDone(); }
    }

    // Độ rung máy quay, tính bằng pixel
    const jolt = (at, power, calm) => power * smooth(at - 0.05, at + 0.05, t) * (1 - smooth(at + 0.1, at + calm, t));
    const shake = () => (active ? jolt(RIFT, 1.5, 0.8) + jolt(WRECKED[1], 3, 0.6) + jolt(WRECKED[2], 3, 0.6) + jolt(BLAST, 9, 1.6) + jolt(TOUCH, 7, 1.6) + 1.6 * holding() + 9 * smooth(CRUSH - 0.8, END, t) : 0);

    function render(gl, o, PR) {
        const L = layout(o, PR), E = scene(L), doom = smooth(TOUCH - 0.15, CRUSH, t);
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
            const lon = [-1.6, 1.75, 0.35][i] - t * 0.03, lat = [0.30, 0.22, 0.25][i];
            const cl = Math.cos(lon), sl = Math.sin(lon), ca = Math.cos(lat), sa = Math.sin(lat);
            return [cl, 0, -sl, -sl * sa, ca, -cl * sa, sl * ca, sa, cl * ca];
        }));
        gl.uniform4fv(u.uRift, E.flatMap((e, i) => {
            const at = RIFT + i * 0.75, wide = smooth(at, at + 0.5, t) * 0.7 + smooth(at + 0.5, at + 4, t) * 1.5 + 2.2 * smooth(TOUCH - 0.2, CRUSH, t);
            const gone = i ? 1 : 1 - smooth(BLAST + 0.4, BLAST + 2.6, t);       // vũ trụ của X-Men tắt hẳn
            return [e.fx, e.fy, wide * gone, e.size * 1.35 * smooth(at + 0.5, at + 2.4, t) * gone];
        }));
        const late = 0.40 * smooth(HOLD, FAIL, t) + 0.12 * smooth(FAIL, TOUCH, t) + 0.70 * smooth(TOUCH, CRUSH, t);
        gl.uniform1fv(u.uBreak, [1.1 * smooth(FIRE + 0.35, BLAST, t), late, late]);
        gl.uniform1fv(u.uHot, [1, 0, 0]);
        gl.uniform3f(u.uBlast, E[0].x, E[0].y, t - BLAST);
        gl.uniform1f(u.uDoom, doom);
        gl.uniform1f(u.uFlash, Math.pow(smooth(CRUSH + 0.2, END, t), 2));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        drawRocks(o, PR, E[0]);
        drawStory(o, PR, L, E);
    }

    function drawRocks(o, PR, home) {
        const c = o.ctx, suck = smooth(CRUSH - 0.3, END, t);
        for (const k of rocks) {
            const age = t - k.at;
            if (age <= 0 || (k.blast && age > 3)) continue;
            const pull = k.blast ? 0 : suck, d = (k.off + k.v * (1 - Math.exp(-age * 0.9)) * 1.6) * (1 - pull), size = k.size * PR / 190;
            c.save();
            c.globalAlpha = Math.min(1, age * 5) * (1 - smooth(0, 0.6, pull)) * (k.blast ? 1 - smooth(1.4, 3, age) : 1);
            c.translate(o.cx + (Math.cos(k.a) * d + (k.blast ? home.x : 0)) * PR, o.cy - (Math.sin(k.a) * d + (k.blast ? home.y : 0)) * PR);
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

    // ---------------------------------------------------------------- nhân vật, tàu và súng (lớp 2D, y hướng xuống)
    const { HEROES, glowLine, bolt, orb, drawFigure, drawLabel, drawAttack } = Skirmish.kit;
    const CYAN = [120, 210, 255], GREEN = HEROES.doom.rgb, GOLD = HEROES.shang.rgb, VIOLET = HEROES.magneto.rgb;
    const cast = {}, actor = id => cast[id] || (cast[id] = { ...HEROES[id], seed: id.length, dir: 1, vx: 0 });
    const blend = (a, b, k) => a.map((v, i) => Math.round(mix(v, b[i], k)));
    const FLIGHTS = [[SHIP, SHIP + 2.4, 2, 1], [SHIP + 3.0, SHIP + 5.2, 1, 0], [FIRE - 0.4, BLAST - 0.1, 0, 1]];   // chuyến cuối đón X-Men chạy thoát
    const BUILT = [SHIP + 5.0, SHIP + 2.3, SHIP - 0.9];

    // Súng: đế nằm trên mặt đất, nòng có các vòng lớn, lõi sáng. a: hướng nòng
    function drawCannon(c, x, y, a, grow, rgb, power) {
        if (grow < 0.02) return;
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.scale(grow, grow);
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#39424c';
        c.strokeStyle = '#aeb9c4';
        c.lineWidth = 0.006;
        c.beginPath();
        c.moveTo(-0.05, -0.075); c.lineTo(0.03, -0.045); c.lineTo(0.03, 0.045); c.lineTo(-0.05, 0.075);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#59646f';
        c.fillRect(0.02, -0.020, 0.17, 0.040);
        for (const [px, r] of [[0.06, 0.085], [0.12, 0.070], [0.18, 0.055]]) {
            c.strokeStyle = '#2b323a';
            c.lineWidth = 0.022;
            c.beginPath(); c.ellipse(px, 0, r * 0.32, r, 0, 0, Math.PI * 2); c.stroke();
            c.strokeStyle = '#c9d3dc';
            c.lineWidth = 0.009;
            c.beginPath(); c.ellipse(px, 0, r * 0.32, r, 0, 0, Math.PI * 2); c.stroke();
        }
        c.globalCompositeOperation = 'lighter';
        orb(c, 0.20, 0, 0.06 + 0.08 * power, rgb, 0.45 + 0.55 * power);
        c.restore();
    }

    // Tàu của Fantastic Four: thân bạc, cánh xanh, biểu tượng số 4
    function drawShip(c, x, y, a, s) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.scale(s, s * (Math.abs(a) > Math.PI / 2 ? -1 : 1));
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) orb(c, -0.17 - i * 0.045, 0, 0.055 * (1 - i / 11) * (0.85 + Math.random() * 0.3), i < 3 ? [190, 235, 255] : [70, 150, 255], 0.75 * (1 - i / 9));
        c.globalCompositeOperation = 'source-over';
        const shape = (fill, pts) => { c.fillStyle = fill; c.beginPath(); pts.forEach(p => (p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p))); c.closePath(); c.fill(); };
        shape('#2c62b8', [[-0.16, -0.02], [-0.21, -0.115], [-0.13, -0.10], [-0.02, -0.03]]);
        shape('#2c62b8', [[-0.16, 0.02], [-0.21, 0.115], [-0.13, 0.10], [-0.02, 0.03]]);
        shape('#e8eef4', [[-0.17, -0.035], [0.02, -0.062, 0.19, 0], [0.02, 0.062, -0.17, 0.035]]);
        shape('#9fb0c0', [[-0.17, 0.005], [0.04, 0.02, 0.19, 0], [0.02, 0.062, -0.17, 0.035]]);
        shape('#7fd0ff', [[0.07, -0.026], [0.11, -0.024, 0.135, -0.006], [0.10, -0.004, 0.07, -0.006]]);
        c.fillStyle = '#2c62b8';
        c.beginPath(); c.arc(-0.03, -0.004, 0.030, 0, Math.PI * 2); c.fill();
        if (Math.abs(a) > Math.PI / 2) { c.translate(-0.06, 0); c.scale(-1, 1); }   // bay sang trái thì số 4 vẫn xuôi chiều
        c.strokeStyle = '#fff';           // số 4
        c.lineWidth = 0.007;
        c.beginPath();
        c.moveTo(-0.016, 0.004); c.lineTo(-0.046, 0.004); c.lineTo(-0.028, -0.022); c.lineTo(-0.028, 0.017);
        c.stroke();
        c.restore();
    }

    // Human Torch và Namor phá hai khẩu súng bị Doom chiếm
    const SABOTEURS = [['namor', 1], ['torch', 2]];
    function drawSaboteurs(c, guns, P, E, flip) {
        for (const [id, i] of SABOTEURS) {
            const f = actor(id), g = guns[i], turn = (i === 1 ? -1 : 1) * flip, end = WRECKED[i], from = end - 1.7, gone = end + 1.3;
            f.s = 0;
            if (t > from && t < gone) {
                // Vòng ra từ sau hành tinh, đứng chếch bên khẩu súng, xong việc thì bay về
                const inn = smooth(from, from + 0.8, t), back = smooth(end + 0.4, gone, t), k = inn * (1 - back);
                const out = Math.atan2(g.y - P[i][1], g.x - P[i][0]), side = out + turn * 0.95, d = E[i].r + 0.30;
                f.x = P[i][0] + Math.cos(mix(side + turn * 0.8, side, k)) * d * mix(0.5, 1, k);
                f.y = P[i][1] + Math.sin(mix(side + turn * 0.8, side, k)) * d * mix(0.5, 1, k) + Math.sin(t * 5 + i) * 0.012;
                f.s = 1.15 * smooth(0.05, 0.6, k);
                f.dir = g.x >= f.x ? 1 : -1;
                f.vx = (1 - k) * 0.6;
                const hit = clamp01((t - end + 1.0) / 1.0) * 0.74;
                drawFigure(c, f, hit > 0 && t < end ? 1 : 0, 0);
                c.globalCompositeOperation = 'lighter';
                if (hit > 0 && t < end) drawAttack(c, f, { x: g.x, y: g.y, dir: 0 }, hit);
            }
            const age = t - end;
            if (age > 0 && age < 1.4) {     // súng nổ
                const fade = 1 - age / 1.4, grow = 1 - Math.exp(-age * 5);
                orb(c, g.x, g.y, 0.10 + 0.34 * grow, [255, 190, 90], fade * fade);
                orb(c, g.x, g.y, 0.05 + 0.18 * grow, GREEN, fade * fade);
                c.strokeStyle = `rgba(255, 214, 140, ${fade * 0.8})`;
                c.lineWidth = 0.02 * fade + 0.002;
                c.beginPath(); c.arc(g.x, g.y, 0.55 * grow, 0, Math.PI * 2); c.stroke();
                c.globalCompositeOperation = 'source-over';
                for (let n = 0; n < 14; n++) {
                    const a = n * 2.4 + i, v = (0.25 + (n * 37 % 11) / 14) * grow;
                    c.save();
                    c.translate(g.x + Math.cos(a) * v, g.y + Math.sin(a) * v);
                    c.rotate(age * (n % 5 - 2) * 4 + n);
                    c.fillStyle = n % 3 ? `rgba(120, 132, 145, ${fade})` : `rgba(210, 220, 230, ${fade})`;
                    c.fillRect(-0.022, -0.007, 0.044 - (n % 4) * 0.007, 0.014);
                    c.restore();
                }
                c.globalCompositeOperation = 'lighter';
            }
        }
    }

    function drawStory(o, PR, L, E) {
        const c = o.ctx, P = E.map(e => [e.x, -e.y]), aim = [L.aim[0], -L.aim[1]];
        const tag = (name, rgb, x, y, alpha) => drawLabel(o, PR, { name, rgb, x, y, size: o.width < 640 ? 11 : 12 }, alpha);
        c.save();
        c.translate(o.cx, o.cy);
        c.scale(PR, PR);
        c.lineCap = c.lineJoin = 'round';

        // Súng trên từng Trái Đất
        const turned = smooth(BETRAY + 0.8, FIRE - 0.3, t), rgb = blend(CYAN, GREEN, smooth(BETRAY + 0.2, BETRAY + 0.8, t));
        const push = smooth(PUSH, PUSH + 0.4, t) * (1 - smooth(BETRAY - 0.2, BETRAY + 0.3, t));
        const kill = smooth(FIRE, FIRE + 0.25, t) * (1 - smooth(BLAST + 0.1, BLAST + 0.5, t));
        const guns = P.map((p, i) => {
            // Bị Doom chiếm: súng rời mặt đất, quay ngược nòng vào chính Trái Đất của nó
            const base = Math.atan2(aim[1] - p[1], aim[0] - p[0]), far = E[i].r * 0.97 + L.lift * turned * (i ? 0.45 : 1);
            const x = p[0] + Math.cos(base) * far, y = p[1] + Math.sin(base) * far, a = base + Math.PI * turned;
            return { x, y, a, grow: smooth(BUILT[i], BUILT[i] + 0.7, t) * (i ? (t < WRECKED[i] ? 1 : 0) : 1 - smooth(BLAST - 0.1, BLAST + 0.1, t)), mx: x + Math.cos(a) * 0.2, my: y + Math.sin(a) * 0.2 };
        });
        c.globalCompositeOperation = 'lighter';
        if (push > 0.01) {
            for (const g of guns) glowLine(c, bolt([g.mx, g.my], aim, 0.05), CYAN, 0.012 * (0.8 + Math.random() * 0.4), push);
            orb(c, ...aim, 0.24 + Math.random() * 0.03, CYAN, push);
            for (let i = 0; i < 3; i++) {       // sóng đẩy lan ra
                const k = (t * 0.7 + i / 3) % 1;
                c.strokeStyle = `rgba(150, 225, 255, ${(1 - k) * 0.55 * push})`;
                c.lineWidth = 0.02 * (1 - k) + 0.003;
                c.beginPath(); c.arc(...aim, 0.15 + k * 1.5, 0, Math.PI * 2); c.stroke();
            }
        }
        if (kill > 0.01) {
            // Tia khoan vào lòng đất, tới cuối thì xuyên qua phía bên kia
            const g = guns[0], ux = Math.cos(g.a), uy = Math.sin(g.a), r = E[0].r, wide = 1 + 0.8 * smooth(FIRE + 0.8, BLAST, t);
            const near = [P[0][0] - ux * r * 0.93, P[0][1] - uy * r * 0.93], out = smooth(BLAST - 0.7, BLAST - 0.2, t);
            glowLine(c, [[g.mx, g.my], near], GREEN, 0.034 * wide * (0.85 + Math.random() * 0.3), kill);
            glowLine(c, bolt([g.mx, g.my], near, 0.12), GREEN, 0.006, kill * 0.8);
            orb(c, ...near, (0.26 + Math.random() * 0.05) * wide, GREEN, kill);
            if (out > 0.01) {
                const back = [P[0][0] + ux * r * 0.95, P[0][1] + uy * r * 0.95];
                orb(c, ...back, 0.3 * out, GREEN, kill * out);
                glowLine(c, [back, [back[0] + ux * out * 1.4, back[1] + uy * out * 1.4]], GREEN, 0.026, kill * out * 0.8);
            }
        }
        guns.forEach((g, i) => drawCannon(c, g.x, g.y, g.a, g.grow * (0.75 + 0.25 * L.hero), rgb, Math.max(push, kill, turned * 0.7)));
        drawSaboteurs(c, guns, P, E, L.flip);

        // Tàu bay giữa các Trái Đất
        let ship = null;
        for (const [a, b, from, to] of FLIGHTS) {
            if (t <= a || t >= b) continue;
            const at = k => { const q = k * k * (3 - 2 * k); return [mix(P[from][0], P[to][0], q), mix(P[from][1], P[to][1], q) - Math.sin(Math.PI * q) * 0.38]; };
            const k = (t - a) / (b - a), p = at(k), q = at(Math.min(1, k + 0.02)), z = at(Math.max(0, k - 0.02));
            ship = [p[0], p[1], smooth(0, 0.18, k) * (1 - smooth(0.85, 1, k))];
            drawShip(c, p[0], p[1], Math.atan2(q[1] - z[1], q[0] - z[0]), (0.35 + 0.95 * ship[2]) * 0.95);
        }

        // Doom hiện ra ở chỗ các tia gặp nhau, rồi lần nữa trên cao lúc rèn Battleworld
        const doom = actor('doom'), first = smooth(BETRAY - 0.1, BETRAY + 0.5, t) * (1 - smooth(FALL - 0.2, FALL + 0.5, t));
        const last = smooth(TOUCH - 0.5, TOUCH + 0.4, t) * (1 - smooth(CRUSH + 0.1, END - 0.2, t));
        if (first + last > 0.01) {
            const on = Math.max(first, last);
            [doom.x, doom.y] = first > last ? [L.doom[0], -L.doom[1]] : [L.throne[0], -L.throne[1]];
            doom.y += Math.sin(t * 2.2) * 0.02;
            doom.dir = first > last && P[0][0] < doom.x ? -1 : 1;
            doom.s = 1.75 * on * (0.7 + 0.3 * L.hero / 1.5);
            c.globalCompositeOperation = 'lighter';
            orb(c, doom.x, doom.y, 0.42 + Math.random() * 0.02, GREEN, 0.38 * on);
            if (first > last && t < BLAST) for (const g of guns) if (g.grow > 0.5) glowLine(c, bolt([doom.x, doom.y - 0.05], [g.x, g.y], 0.10), GREEN, 0.005, 0.75 * on);
            if (last > first) for (let i = -1; i < 2; i++) glowLine(c, bolt([doom.x + i * 0.12, doom.y], [i * 0.16, 0], 0.14), GREEN, 0.007, on);
            drawFigure(c, doom, 1, 0);
        }

        // Shang-Chi và Magneto chống hai Trái Đất
        const grip = holding(), away = smooth(FAIL, FAIL + 0.8, t), inn = smooth(HOLD - 1.0, HOLD - 0.1, t);
        const shang = actor('shang'), magneto = actor('magneto');
        if (inn > 0.01 && away < 0.99) {
            const ax = [L.axis[0], -L.axis[1]], n = [ax[1], -ax[0]], up = n[1] < 0 || (n[1] === 0 && n[0] < 0) ? 1 : -1;
            const face = side => [P[side > 0 ? 1 : 2][0] - ax[0] * side * E[1].r * 0.97, P[side > 0 ? 1 : 2][1] - ax[1] * side * E[1].r * 0.97];
            for (const [f, k] of [[shang, 1], [magneto, -1]]) {
                const d = (0.20 * L.hero / 1.25 + (1 - inn) * 0.9 + away * 1.5) * k * up;
                f.x = n[0] * d + Math.sin(t * 31 + k) * 0.006 * grip;
                f.y = n[1] * d + Math.cos(t * 37 + k) * 0.006 * grip;
                f.s = L.hero * inn * (1 - away);
                f.vx = away;
            }
            shang.dir = Math.sign(P[1][0] - shang.x) || 1;
            magneto.dir = Math.sign(P[2][0] - magneto.x) || 1;
            c.globalCompositeOperation = 'lighter';
            if (grip > 0.01) {
                // Đường sức từ ôm hai hành tinh
                c.setLineDash([0.10, 0.05]);
                for (let i = -4; i <= 4; i++) {
                    if (!i) continue;
                    const a = face(1), b = face(-1), w = i * 0.13;
                    c.lineDashOffset = -t * 0.9 * Math.sign(i);
                    for (const [lw, al] of [[0.022, 0.20], [0.006, 0.85]]) {
                        c.strokeStyle = `rgba(${VIOLET}, ${al * grip})`;
                        c.lineWidth = lw;
                        c.beginPath();
                        c.moveTo(a[0] + ax[0] * 0.16 * Math.abs(i) / 4 + n[0] * w, a[1] + ax[1] * 0.16 * Math.abs(i) / 4 + n[1] * w);
                        c.quadraticCurveTo(n[0] * w * 2.1, n[1] * w * 2.1, b[0] - ax[0] * 0.16 * Math.abs(i) / 4 + n[0] * w, b[1] - ax[1] * 0.16 * Math.abs(i) / 4 + n[1] * w);
                        c.stroke();
                    }
                }
                c.setLineDash([]);
                // Thập Luân: năm chiếc chống mỗi bên
                for (const side of [1, -1]) {
                    const to = face(side), from = [shang.x, shang.y - 0.03];
                    glowLine(c, bolt(from, to, 0.03), GOLD, 0.007, grip * 0.8);
                    orb(c, ...to, 0.16, GOLD, grip * 0.6);
                    for (let i = 0; i < 5; i++) {
                        const k = 0.35 + i * 0.14 + Math.sin(t * 9 + i) * 0.015;
                        for (const [lw, al, col] of [[0.024, 0.35, GOLD], [0.009, 1, [255, 236, 180]]]) {
                            c.strokeStyle = `rgba(${col}, ${al * grip})`;
                            c.lineWidth = lw;
                            c.beginPath();
                            c.ellipse(mix(from[0], to[0], k), mix(from[1], to[1], k), 0.018, 0.05 + i * 0.012, Math.atan2(to[1] - from[1], to[0] - from[0]), 0, Math.PI * 2);
                            c.stroke();
                        }
                    }
                }
                orb(c, magneto.x, magneto.y, 0.30, VIOLET, grip * 0.35);
            }
            drawFigure(c, shang, 1, 0);
            drawFigure(c, magneto, 1, 0);
        }
        c.restore();

        // Bảng tên
        const intro = smooth(4.4, 5.0, t) * (1 - smooth(9.4, 10.2, t));
        [[T('TRÁI ĐẤT-10005 · X-MEN', 'EARTH-10005 · X-MEN'), [255, 140, 110]], [T('TRÁI ĐẤT-616 · AVENGERS', 'EARTH-616 · AVENGERS'), [200, 160, 255]], [T('TRÁI ĐẤT-828 · FANTASTIC FOUR', 'EARTH-828 · FANTASTIC FOUR'), CYAN]]
            .forEach(([name, col], i) => tag(name, col, P[i][0], P[i][1] + E[i].r + 0.32, intro));
        if (ship) tag(t < BETRAY ? 'FANTASTIC FOUR + CAPTAIN AMERICA' : T('ĐÓN X-MEN THOÁT RA', 'RESCUING THE X-MEN'), CYAN, ship[0], ship[1] + 0.03, ship[2]);
        tag('DOCTOR DOOM', GREEN, doom.x, doom.y + (first > last ? 0.50 : -0.10), Math.max(first, last * 0.9));
        for (const [id, i] of SABOTEURS) { const f = actor(id); tag(f.name, f.rgb, f.x, f.y - 0.05, f.s ? smooth(WRECKED[i] - 1.3, WRECKED[i] - 0.9, t) * (1 - smooth(WRECKED[i] + 0.4, WRECKED[i] + 0.8, t)) : 0); }
        const names = inn * (1 - smooth(FAIL - 0.4, FAIL, t));
        tag('SHANG-CHI', GOLD, shang.x, shang.y - 0.10, names);
        tag('MAGNETO', VIOLET, magneto.x, magneto.y + 0.48, names);
    }

    return {
        init, start, startReversed, stop, step, render, shake,
        get active() { return active; },
        get stage() {
            if (dir < 0) return 'back';
            return t < SHIP - 0.6 ? 'rift' : t < PUSH ? 'ship' : t < BETRAY ? 'push' : t < STRIKE - 0.2 ? 'betray' : t < WRECKED[2] + 0.1 ? 'strike' : t < FALL ? 'fire' : t < HOLD - 0.6 ? 'fall' : t < FAIL + 0.3 ? 'hold' : 'doom';
        },
        seek(v) { t = v; }
    };
})();
