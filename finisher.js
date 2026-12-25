/* Tuyệt chiêu khi thanh năng lượng đầy. Có tám kiểu, mỗi nhân vật dùng một kiểu với màu và số lượng riêng (bảng MOVES).
   Muốn đổi thì sửa MOVES; muốn thêm kiểu mới thì thêm một hàm vào KINDS.
   Trong hàm vẽ: a là người đánh, b là người trúng, k chạy 0..1 từ lúc tung chiêu, chạm đích ở k = HIT.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Finisher = (() => {
    const HIT = 0.45;
    const MOVES = {
        thor: ['storm', 7], cap: ['rings', 3], cyclops: ['beam', 1], gambit: ['stars', 14], shang: ['rings', 6],
        torch: ['sun', 9], strange: ['lotus', 12], magneto: ['shatter', 11], namor: ['spiral', 4], sue: ['shatter', 7],
        reed: ['spiral', 2], thing: ['quake', 6], sentry: ['sun', 16], panther: ['stars', 9], kurt: ['spiral', 6],
        antman: ['quake', 3], yelena: ['storm', 4], loki: ['lotus', 7], doom: ['beam', 3]
    };
    const NAMES = {
        storm: ['BÃO GIÔNG', 'TEMPEST'], sun: ['NẮNG THIÊU', 'SCORCHING SUN'], rings: ['VÀNH KHOÁ', 'LOCKED RINGS'], lotus: ['HOA SEN NỔ', 'LOTUS BURST'],
        stars: ['MƯA SAO', 'STARFALL'], spiral: ['LỐC XOÁY', 'WHIRLWIND'], beam: ['CỘT SÁNG', 'PILLAR OF LIGHT'], shatter: ['VỠ GƯƠNG', 'BROKEN MIRROR'], quake: ['ĐỊA CHẤN', 'EARTHQUAKE']
    };

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;
    const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
    const pale = c => c.map(v => Math.round(mix(v, 255, 0.55)));
    const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };   // ngẫu nhiên nhưng không nhấp nháy

    function line(c, pts, rgb, w, alpha) {
        if (alpha < 0.01) return;
        for (const [m, a, col] of [[4, 0.22, rgb], [1, 1, pale(rgb)]]) {
            c.strokeStyle = rgba(col, a * alpha);
            c.lineWidth = w * m;
            c.beginPath();
            pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
            c.stroke();
        }
    }
    const circle = (c, x, y, r, rgb, w, alpha, squash = 1) => {
        if (alpha < 0.01 || r <= 0) return;
        for (const [m, a, col] of [[4, 0.2, rgb], [1, 0.95, pale(rgb)]]) {
            c.strokeStyle = rgba(col, a * alpha);
            c.lineWidth = w * m;
            c.beginPath(); c.ellipse(x, y, r, r * squash, 0, 0, Math.PI * 2); c.stroke();
        }
    };

    const after = k => clamp01((k - HIT) / (1 - HIT));      // 0..1 kể từ lúc chạm đích
    const KINDS = {
        storm(c, a, b, k, n, pen) {
            const fade = 1 - smooth(0.55, 1, k);
            for (let i = 0; i < n; i++) {
                const from = 0.1 + i / n * 0.45;
                if (k < from || fade < 0.02) continue;
                const wide = (i - (n - 1) / 2) / n * 0.7, live = Math.random() < 0.75 ? 1 : 0.3;
                line(c, pen.bolt([b.x + wide * 2.4, b.y - 2.2], [b.x + wide * 0.25, b.y], 0.34), a.rgb, 0.012, fade * live);
            }
            pen.orb(c, b.x, b.y - 2.0, 1.1, a.rgb, 0.3 * smooth(0, 0.2, k) * fade);
        },
        sun(c, a, b, k, n, pen) {
            const go = smooth(0.12, HIT, k), e = after(k), x = mix(a.x, b.x, go), y = mix(a.y - 0.35 * (1 - go), b.y, go) - Math.sin(go * Math.PI) * 0.25;
            const r = 0.12 + 0.24 * smooth(0, 0.3, k) + e * 0.9, al = 1 - e;
            pen.orb(c, x, y, r * 1.5, a.rgb, al);
            for (let i = 0; i < n; i++) {
                const q = i / n * Math.PI * 2 + k * 3, l = r * (1.1 + 0.5 * rnd(i));
                line(c, [[x + Math.cos(q) * r * 0.6, y + Math.sin(q) * r * 0.6], [x + Math.cos(q) * l, y + Math.sin(q) * l]], a.rgb, 0.012, al * 0.8);
            }
        },
        rings(c, a, b, k, n) {
            const e = after(k);
            for (let i = 0; i < n; i++) {
                const close = smooth(i / n * 0.2, HIT, k), r = mix(1.5 + i * 0.22, 0.16 + i * 0.03, close) + e * (0.5 + i * 0.22);
                circle(c, b.x, b.y, r, a.rgb, 0.012, smooth(0, 0.12, k) * (1 - e), 0.35 + 0.65 * Math.abs(Math.cos(k * 5 + i * 1.1)));
            }
        },
        lotus(c, a, b, k, n, pen) {
            const open = smooth(0.08, HIT + 0.08, k), e = after(k), al = 1 - smooth(0.35, 1, e);
            for (const [lay, len] of [[0, 0.75], [1, 0.5]]) for (let i = 0; i < n; i++) {
                const q = (i + lay * 0.5) / n * Math.PI * 2 + k * (lay ? -0.7 : 0.7), L = len * open * (1 + e * 0.7), w = L * 1.7 / n + 0.02;
                c.save();
                c.translate(b.x, b.y);
                c.rotate(q);
                const g = c.createLinearGradient(0, 0, L || 0.01, 0);
                g.addColorStop(0, rgba(pale(a.rgb), 0.75 * al));
                g.addColorStop(1, rgba(a.rgb, 0.08 * al));
                c.fillStyle = g;
                c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.55, w, L, 0); c.quadraticCurveTo(L * 0.55, -w, 0, 0); c.fill();
                c.restore();
            }
            pen.orb(c, b.x, b.y, 0.3 * open + e * 0.5, a.rgb, al);
        },
        stars(c, a, b, k, n, pen) {
            for (let i = 0; i < n; i++) {
                const from = 0.04 + rnd(i) * 0.36, q = clamp01((k - from) / 0.2);
                if (q <= 0) continue;
                const tx = b.x + (rnd(i + 40) - 0.5) * 0.34, ty = b.y + (rnd(i + 80) - 0.5) * 0.3, sx = tx - 0.9 - rnd(i + 9) * 0.6, sy = ty - 1.9;
                if (q < 1) {
                    const x = mix(sx, tx, q), y = mix(sy, ty, q);
                    line(c, [[x - 0.17, y - 0.33], [x, y]], a.rgb, 0.013, 0.9);
                    pen.orb(c, x, y, 0.09, a.rgb, 1);
                } else {
                    const s = clamp01((k - from - 0.2) / 0.3);
                    pen.orb(c, tx, ty, 0.1 + s * 0.24, a.rgb, 1 - s);
                }
            }
        },
        spiral(c, a, b, k, n, pen) {
            const e = after(k), al = smooth(0, 0.15, k) * (1 - smooth(0.4, 1, e)), R = mix(1.0, 0.42, smooth(0, HIT, k)) + e * 0.8;
            for (let i = 0; i < n; i++) {
                const pts = [];
                for (let j = 0; j <= 26; j++) { const q = j / 26, w = i / n * Math.PI * 2 + q * 5 - k * 16; pts.push([b.x + Math.cos(w) * R * q, b.y + Math.sin(w) * R * q * 0.75]); }
                line(c, pts, a.rgb, 0.011, al);
            }
            pen.orb(c, b.x, b.y, 0.2 + e * 0.4, a.rgb, al);
        },
        beam(c, a, b, k, n, pen) {
            const go = smooth(0.18, HIT, k), al = 1 - smooth(0.7, 1, k), w = 0.05 + 0.10 * smooth(HIT, HIT + 0.1, k);
            const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, far = d + 3 * smooth(HIT, HIT + 0.12, k);
            pen.orb(c, a.x, a.y, 0.34 * smooth(0, 0.2, k), a.rgb, al);
            if (go <= 0) return;
            for (let i = 0; i < n; i++) {
                const off = (i - (n - 1) / 2) * 0.13, ox = -dy / d * off, oy = dx / d * off, L = k < HIT ? d * go : far;
                line(c, [[a.x + ox, a.y + oy], [a.x + ox + dx / d * L, a.y + oy + dy / d * L]], a.rgb, w * (0.8 + 0.2 * Math.sin(k * 90)) / Math.sqrt(n), al);
            }
            if (k > HIT) pen.orb(c, b.x, b.y, 0.5, a.rgb, al);
        },
        shatter(c, a, b, k, n) {
            const go = smooth(0.1, HIT, k), e = after(k), al = 1 - smooth(0.2, 1, e);
            for (let i = 0; i < n; i++) {
                const q = i / n * Math.PI * 2 + rnd(i) * 0.4, pts = [[b.x, b.y]];
                for (let j = 1; j <= 4; j++) { const r = j / 4 * (0.8 + rnd(i + 5) * 0.7) * go; pts.push([b.x + Math.cos(q + (rnd(i * 7 + j) - 0.5) * 0.35) * r, b.y + Math.sin(q + (rnd(i * 7 + j) - 0.5) * 0.35) * r]); }
                line(c, pts, a.rgb, 0.007, al);
                if (e > 0) {
                    const r = 0.25 + e * (0.9 + rnd(i + 3)), s = 0.10 + rnd(i + 11) * 0.09, x = b.x + Math.cos(q + 0.2) * r, y = b.y + Math.sin(q + 0.2) * r;
                    c.save();
                    c.translate(x, y);
                    c.rotate(q + e * 4);
                    c.fillStyle = rgba(pale(a.rgb), 0.4 * al);
                    c.beginPath(); c.moveTo(-s, -s * 0.4); c.lineTo(s, 0); c.lineTo(-s * 0.3, s * 0.8); c.fill();
                    c.restore();
                }
            }
        },
        quake(c, a, b, k, n, pen) {
            const e = after(k), al = 1 - smooth(0.3, 1, e);
            const go = smooth(0.1, HIT, k);
            pen.orb(c, b.x, mix(b.y - 2, b.y, go * go), 0.26, a.rgb, go > 0 && e === 0 ? 1 : 0);
            for (let i = 0; i < n; i++) circle(c, b.x, b.y + 0.1, Math.max(0, e * 1.7 - i * 0.16), a.rgb, 0.02, al, 0.34);
            for (let i = 0; i < 12 && e > 0; i++) {
                const q = i / 12 * Math.PI * 2, r = e * (0.4 + rnd(i) * 0.8), s = 0.03 + rnd(i + 4) * 0.04;
                c.save();
                c.translate(b.x + Math.cos(q) * r, b.y + 0.1 + Math.sin(q) * r * 0.4 - Math.sin(Math.min(1, e * 1.4) * Math.PI) * 0.4 * rnd(i + 8));
                c.rotate(e * 6 + i);
                c.fillStyle = rgba(pale(a.rgb), 0.8 * al);
                c.fillRect(-s, -s, s * 2, s * 1.6);
                c.restore();
            }
        }
    };

    const move = f => MOVES[f.id] || ['stars', 10];
    return {
        HIT,
        name: f => T(...NAMES[move(f)[0]]),
        draw(c, a, b, k, pen) { const [kind, n] = move(a); KINDS[kind](c, a, b, clamp01(k), n, pen); },
        isBeam: f => move(f)[0] === 'beam',
        MOVES, KINDS
    };
})();
