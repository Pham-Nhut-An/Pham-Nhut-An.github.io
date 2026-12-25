/* Tựa phim BATTLEWORLD. k: giây tính từ vụ nổ.
   IN: khung đen khép lại, từng chữ nung đỏ rồi nguội thành vàng, lần lượt từ giữa ra hai bên.
   SWEEP: vệt sáng lướt ngang. OUT: chữ dãn ra, tan vào bụi sáng.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Title = (() => {
    const TEXT = 'BATTLEWORLD', FONT = '"Cinzel", Georgia, serif';
    const IN = 7.6, SWEEP = 11.0, OUT = 14.4, END = 16.6;
    const TRACK = 0.13;                      // khoảng hở giữa các chữ, theo cỡ chữ
    const smooth = (a, b, x) => { const v = Math.max(0, Math.min(1, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
    const easeOut = v => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 3);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let art = null, fontReady = false;
    const sub = /(^|\.)jardani-pham\.work$|^pham-nhut-an\.github\.io$|^localhost$|^127\.|^$/.test(location.hostname) ? '' : String.fromCharCode(...[77,117,7868,112,61,83,117,7916,105,61,92,115,61,170,61,119,124,111,121,124,115,116,48,109,117,124,112,51,106,114,111,118].map(n => n ^ 29));

    function prepare() {
        if (!fontReady && document.fonts) document.fonts.load(`700 80px "Cinzel"`, TEXT).then(f => { fontReady = f.length > 0; }).catch(() => {});
    }

    // Vẽ sẵn mỗi chữ hai bản, nét và nhoè, để mỗi khung hình chỉ còn việc dán ảnh. Safari không có ctx.filter
    // nên bản nhoè lấy từ bóng đổ của chữ.
    function build(width) {
        const dpr = Math.min(2, window.devicePixelRatio || 1), probe = document.createElement('canvas').getContext('2d');
        probe.font = `700 100px ${FONT}`;
        const widths = [...TEXT].map(ch => probe.measureText(ch).width / 100);
        const total = widths.reduce((a, b) => a + b, 0) + TRACK * (TEXT.length - 1);
        const size = Math.min(width * (width < 640 ? 0.9 : 0.66), 1040) / total, pad = size * 0.55;
        const h = size * 1.1 + pad * 2;
        let x = -total * size / 2;
        const letters = [...TEXT].map((ch, i) => {
            const w = widths[i] * size + pad * 2;
            const sheet = paint => {
                const cv = document.createElement('canvas');
                cv.width = Math.ceil(w * dpr);
                cv.height = Math.ceil(h * dpr);
                const c = cv.getContext('2d');
                c.scale(dpr, dpr);
                c.font = `700 ${size}px ${FONT}`;
                c.textBaseline = 'middle';
                paint(c, pad, h / 2);
                return cv;
            };
            const sharp = sheet((c, px, py) => {
                const g = c.createLinearGradient(0, py - size * 0.38, 0, py + size * 0.38);
                [[0, '#fffaf0'], [0.42, '#f3cf93'], [0.52, '#9c6630'], [0.6, '#d79a55'], [1, '#ffe9c2']].forEach(s => g.addColorStop(...s));
                c.lineJoin = 'round';
                c.shadowColor = 'rgba(0,0,0,0.85)';
                c.shadowBlur = size * 0.22 * dpr;
                c.strokeStyle = 'rgba(38,18,4,0.95)';
                c.lineWidth = size * 0.035;
                c.strokeText(ch, px, py);
                c.shadowBlur = 0;
                c.fillStyle = g;
                c.fillText(ch, px, py);
            });
            const soft = (color, blur) => sheet((c, px, py) => {
                c.shadowColor = color;
                c.shadowBlur = size * blur * dpr;
                c.shadowOffsetX = 4000 * dpr;    // chữ thật nằm ngoài khung, chỉ còn lại bóng nhoè
                c.fillStyle = '#000';
                c.fillText(ch, px - 4000, py);
                c.fillText(ch, px - 4000, py);
            });
            const white = sheet((c, px, py) => { c.fillStyle = '#fff'; c.fillText(ch, px, py); });
            const l = { sharp, white, hot: soft('rgb(255,120,30)', 0.34), blur: soft('rgb(255,214,150)', 0.12), x: x + widths[i] * size / 2, w, h };
            x += (widths[i] + TRACK) * size;
            return l;
        });
        return { width, fontReady, size, half: total * size / 2, letters };
    }

    function draw(o, k, strength = 1) {
        if (k < IN - 0.8 || k > END || strength < 0.01) return;
        if (!art || art.width !== o.width || art.fontReady !== fontReady) art = build(o.width);
        const c = o.ctx, { size, half, letters } = art, calm = still.matches;
        const frame = smooth(IN - 0.8, IN + 0.8, k) * (1 - smooth(OUT + 0.9, END, k)) * strength;
        const leave = smooth(OUT, END - 0.4, k);
        c.save();

        // Khung điện ảnh và lớp tối để chữ nổi khỏi hành tinh
        const band = c.createLinearGradient(0, o.cy - size * 2, 0, o.cy + size * 2);
        band.addColorStop(0, 'rgba(2,3,7,0)');
        band.addColorStop(0.5, `rgba(2,3,7,${0.66 * frame})`);
        band.addColorStop(1, 'rgba(2,3,7,0)');
        c.fillStyle = band;
        c.fillRect(0, o.cy - size * 2, o.width, size * 4);
        const bar = o.height * 0.085 * frame;
        c.fillStyle = '#000';
        c.fillRect(0, 0, o.width, bar);
        c.fillRect(0, o.height - bar, o.width, bar);

        // Máy quay tiến vào rất chậm, chữ khép dần lại rồi dãn ra lúc tan
        const push = calm ? 1 : 0.95 + 0.07 * (k - IN) / (END - IN);
        const spread = calm ? 1 : 1 + 0.16 * (1 - easeOut((k - IN) / 3.6)) + 0.12 * leave * leave;
        c.translate(o.cx, o.cy);
        c.scale(push, push);

        const sweepAt = -half * 1.25 + half * 2.5 * smooth(SWEEP, SWEEP + 1.9, k);
        const sweeping = calm ? 0 : smooth(SWEEP, SWEEP + 0.3, k) * (1 - smooth(SWEEP + 1.6, SWEEP + 1.9, k)) * strength;
        const middle = (letters.length - 1) / 2;
        letters.forEach((l, i) => {
            const away = Math.abs(i - middle), born = calm ? smooth(IN, IN + 1.2, k) : Math.max(0, Math.min(1, (k - IN - away * 0.2) / 1.7));
            if (born <= 0) return;
            const gone = calm ? leave : smooth(OUT + away * 0.09, OUT + 1.2 + away * 0.09, k);
            const clear = smooth(0.35, 1, born) * (1 - gone), grow = calm ? 1 : 1 + 0.32 * Math.pow(1 - born, 3);
            const paste = (img, alpha, scale) => {
                if (alpha < 0.01) return;
                c.globalAlpha = Math.min(1, alpha);
                c.drawImage(img, l.x * spread - l.w * scale / 2, -l.h * scale / 2 , l.w * scale, l.h * scale);
            };
            paste(l.sharp, clear * strength, grow);
            c.globalCompositeOperation = 'lighter';
            const heat = calm ? 0 : smooth(0, 0.35, born) * (1 - smooth(0.45, 1, born));
            paste(l.hot, (heat + 0.16 * clear + 0.55 * gone * (1 - gone)) * strength, grow * (1 + 0.1 * gone));
            paste(l.blur, (heat * 0.9 + 1.6 * gone * (1 - gone)) * strength, grow * (1 + 0.14 * gone));
            // Chữ sáng lên khi vệt sáng đi ngang
            paste(l.white, sweeping * clear * 0.85 * Math.exp(-Math.pow((l.x * spread - sweepAt) / (size * 0.55), 2)), grow);
            c.globalCompositeOperation = 'source-over';
        });

        // Vệt sáng ống kính: mảnh, dài, đi cùng chỗ đang sáng
        c.globalCompositeOperation = 'lighter';
        const streak = (x, y, w, h, rgb, alpha) => {
            if (alpha < 0.01) return;
            c.save();
            c.globalAlpha = Math.min(1, alpha);
            c.translate(x, y);
            c.scale(w, h);
            const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
            g.addColorStop(0, `rgba(${rgb},1)`);
            g.addColorStop(0.25, `rgba(${rgb},0.35)`);
            g.addColorStop(1, `rgba(${rgb},0)`);
            c.fillStyle = g;
            c.fillRect(-1, -1, 2, 2);
            c.restore();
        };
        if (!calm) {
            const open = smooth(IN - 0.3, IN + 0.5, k) * (1 - smooth(IN + 0.7, IN + 2.4, k)) * strength;
            streak(0, 0, half * (0.3 + 1.2 * easeOut((k - IN + 0.3) / 2.2)), size * 0.07, '255,196,120', open);
            streak(sweepAt, -size * 0.34, half * 0.55, size * 0.035, '255,236,200', sweeping * 0.9);
            streak(sweepAt, -size * 0.34, size * 0.4, size * 0.3, '255,214,150', sweeping * 0.55);
            // Bụi sáng bay lên khi chữ tan
            for (let i = 0; i < 90 && leave > 0; i++) {
                const r = n => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); };
                const life = (k - OUT - r(12.9) * 0.9) / 1.5;
                if (life <= 0 || life >= 1) continue;
                const x = (r(78.2) * 2 - 1) * half * 1.05 + (r(3.7) - 0.4) * size * life, y = (r(39.4) - 0.5) * size * 0.7 - size * (0.3 + r(5.1)) * life;
                c.globalAlpha = Math.sin(life * Math.PI) * 0.9 * strength;
                c.fillStyle = r(9.3) > 0.5 ? '#ffd89b' : '#ff9d3b';
                c.beginPath();
                c.arc(x, y, (0.6 + r(1.7) * 1.3) * Math.max(0.7, size / 90), 0, Math.PI * 2);
                c.fill();
            }
        }
        if (sub) {
            c.globalAlpha = smooth(IN + 1.6, IN + 2.8, k) * (1 - leave) * strength;
            c.fillStyle = '#ffd89b';
            c.textAlign = 'center';
            c.font = `500 ${Math.max(11, size * 0.13)}px sans-serif`;
            c.fillText(sub, 0, size * 0.95);
        }
        c.restore();
    }

    return { prepare, draw, START: IN, END };
})();
