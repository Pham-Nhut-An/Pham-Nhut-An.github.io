/* Hành tinh lạ có thật ngoài hệ Mặt Trời. Mỗi hệ có một hành tinh trong danh sách EXOS, hệ sau đổi sang cái khác.
   Số liệu lấy từ các bài của NASA (link ở từng mục). Hình là vẽ lại theo mô tả, vì chỉ GJ 504 b từng được chụp trực tiếp.
   Thêm hành tinh: thêm một mục vào EXOS và cách tô bề mặt vào paint. main.js gọi next, paint, outline, draw, labels.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Exo = (() => {
    const EXOS = [
        {   // science.nasa.gov/missions/hubble/nasa-hubble-finds-a-true-blue-planet
            type: 'glassrain', name: 'HD 189733 b', fact: ['Có thể có mưa thủy tinh bay ngang • 63 năm ánh sáng', 'May rain glass, sideways • 63 light-years away'],
            radius: 19, spinSpeed: 0.62, atmoColor: [70, 130, 255], debrisA: [84, 146, 255], debrisB: [214, 236, 255]
        },
        {   // science.nasa.gov/missions/hubble/hubble-finds-star-eating-a-planet
            type: 'devoured', name: 'WASP-12 b', fact: ['Bị sao mẹ kéo méo và nuốt dần từng chút', 'Stretched and slowly eaten by its own star'], shape: 1.24,
            radius: 21, spinSpeed: 0.12, atmoColor: [255, 140, 70], debrisA: [255, 150, 70], debrisB: [120, 84, 70]
        },
        {   // science.nasa.gov/svs/astronomers-directly-image-jovian-planet-around-gj-504
            type: 'magenta', name: 'GJ 504 b', fact: ['Khí khổng lồ màu hồng sẫm, đã chụp được ảnh', 'A dark pink gas giant, seen in real images'],
            radius: 22, spinSpeed: 0.42, atmoColor: [255, 96, 190], debrisA: [255, 104, 190], debrisB: [150, 50, 130]
        },
        {   // jpl.nasa.gov/news/nasas-webb-hints-at-possible-atmosphere-surrounding-rocky-exoplanet
            type: 'magma', name: '55 CANCRI e', fact: ['Có thể phủ kín biển dung nham • 41 năm ánh sáng', 'Likely a magma ocean world • 41 light-years away'],
            radius: 17, spinSpeed: 0.16, atmoColor: [255, 120, 40], debrisA: [255, 150, 50], debrisB: [160, 40, 16]
        },
        {   // science.nasa.gov/missions/webb/nasas-webb-observes-exoplanet-whose-composition-defies-explanation
            type: 'lemon', name: 'PSR J2322-2650 b', fact: ['Hình quả chanh, một năm chỉ dài 7,8 giờ', 'Lemon-shaped, with a year of just 7.8 hours'], shape: 1.36,
            radius: 20, spinSpeed: 0.20, atmoColor: [255, 90, 110], debrisA: [255, 96, 104], debrisB: [255, 176, 200]
        }
    ].map(p => ({ ...p, name: [p.name, p.name] }));

    const SHOW = 6.5;       // giây hiện tên lúc hành tinh vừa xuất hiện
    let bag = [], last = null, clock = 0;

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const rgba = (v, a) => `rgba(${v[0]}, ${v[1]}, ${v[2]}, ${a})`;

    // Rút lần lượt cho hết danh sách rồi mới xáo lại, không ra một hành tinh hai lần liền
    function next() {
        if (!bag.length) {
            bag = [...EXOS].sort(() => Math.random() - 0.5);
            if (bag[bag.length - 1] === last) bag.reverse();
        }
        return last = bag.pop();
    }

    // Nhiễu mượt nhiều tầng, mép trái nối liền mép phải
    function noise(W) {
        const grid = Array.from({ length: 4096 }, Math.random), at = (x, y, n) => grid[((y & 63) * 64 + ((x % n) + n) % n) & 4095];
        const layer = (x, y, n) => {
            const u = x / W * n, v = y / W * n, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, a = s * s * (3 - 2 * s), b = t * t * (3 - 2 * t);
            return (at(i, j, n) * (1 - a) + at(i + 1, j, n) * a) * (1 - b) + (at(i, j + 1, n) * (1 - a) + at(i + 1, j + 1, n) * a) * b;
        };
        return (x, y, n) => layer(x, y, n) * 0.55 + layer(x, y + 91, n * 2) * 0.3 + layer(x, y + 37, n * 4) * 0.15;
    }

    const SKIN = {
        glassrain: (x, y, H, f) => {        // xanh thẳm, mây silicat trắng bị gió kéo thành dải
            const band = f(x, y * 5, 6), haze = clamp01((f(x + 60, y * 7, 8) - 0.56) * 5);
            return mix(mix([12, 34, 120], [44, 104, 226], band), [206, 228, 255], haze * 0.75);
        },
        devoured: (x, y, H, f) => {         // gần như đen, vài mạch nóng đỏ
            const hot = Math.pow(1 - Math.abs(f(x, y * 1.6, 7) - 0.5) * 2, 9);
            return mix(mix([20, 15, 18], [54, 40, 40], f(x + 30, y * 3, 5)), [255, 120, 44], hot * 0.85);
        },
        magenta: (x, y, H, f) => {          // dải khí hồng sẫm như hoa anh đào
            const warp = f(x, y * 2, 5) * 26, band = 0.5 + 0.5 * Math.sin((y + warp) * 0.24);
            return mix(mix([104, 22, 84], [214, 62, 146], band), [255, 168, 206], clamp01((f(x + 90, y * 4, 9) - 0.6) * 3));
        },
        magma: (x, y, H, f) => {            // biển dung nham, mảng vỏ nguội trôi bên trên
            const crust = clamp01((f(x, y, 9) - 0.47) * 9), flow = f(x + 40, y + 20, 14);
            return mix(mix([255, 96, 16], [255, 214, 92], flow), [58, 18, 14], crust * 0.92);
        },
        lemon: (x, y, H, f) => {            // đỏ hồng loang lổ, mây muội than
            const spot = f(x, y * 1.3, 8), soot = clamp01((f(x + 50, y * 2.4, 7) - 0.56) * 6);
            return mix(mix([176, 30, 46], [255, 132, 150], spot * spot * 1.6), [44, 16, 26], soot * 0.8);
        }
    };

    function paint(type, ctx, W, H) {
        const skin = SKIN[type];
        if (!skin) return false;
        const img = ctx.createImageData(W, H), f = noise(W);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const rgb = skin(x, y, H, f), i = (y * W + x) * 4;
            img.data[i] = rgb[0]; img.data[i + 1] = rgb[1]; img.data[i + 2] = rgb[2]; img.data[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
        return true;
    }

    // Viền hành tinh: quả chanh nhọn hai đầu, còn lại là hình tròn. toHole là hướng về hố đen
    function outline(ctx, p, r, toHole) {
        if (p.type !== 'lemon') { ctx.arc(0, 0, r, 0, Math.PI * 2); return; }
        for (let i = 0; i <= 72; i++) {
            const a = i / 72 * Math.PI * 2, d = r * (0.86 + 0.14 * Math.pow(Math.abs(Math.cos(a - toHole)), 14));
            ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        }
    }

    // Phần chuyển động riêng của từng hành tinh
    function draw(ctx, p, cx, cy) {
        if (!p.fact || p.state === 'consuming') return;
        const r = p.radius * p.scale, light = 1 - p.molten, toHole = Math.atan2(cy - p.sy, cx - p.sx);
        ctx.save();
        ctx.translate(p.sx, p.sy);
        if (p.type === 'glassrain') {               // vệt thủy tinh bay ngang
            ctx.beginPath(); ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2); ctx.clip();
            ctx.globalCompositeOperation = 'lighter';
            ctx.rotate(0.16);
            for (let i = 0; i < 16; i++) {
                const y = ((i * 0.618) % 1 * 2 - 1) * r, x = (((clock * (0.9 + i % 5 * 0.22) + i * 0.37) % 1) * 2.8 - 1.4) * r, l = r * (0.22 + i % 4 * 0.1);
                ctx.strokeStyle = `rgba(226, 242, 255, ${(0.35 + i % 3 * 0.2) * light})`;
                ctx.lineWidth = Math.max(0.6, r * 0.035);
                ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x, y); ctx.stroke();
            }
        } else if (p.type === 'devoured') {         // khí bị rút ra, xoắn về phía hố đen
            ctx.globalCompositeOperation = 'lighter';
            ctx.rotate(toHole);
            const far = Math.min(r * 5.2, Math.hypot(cx - p.sx, cy - p.sy) * 0.72), at = k => [r * 1.05 + (far - r) * k, -Math.sin(k * 2.1) * r * 0.85 * k];
            for (const [wide, a] of [[1, 0.28], [0.55, 0.35], [0.22, 0.6]]) {       // ba lớp dải khí thuôn dần
                const g = ctx.createLinearGradient(r * 0.8, 0, far, 0), edge = [];
                g.addColorStop(0, rgba([255, 120, 48], 0));
                g.addColorStop(0.12, rgba([255, 140, 60], a * light));
                g.addColorStop(1, rgba([255, 220, 160], 0));
                for (let i = 0; i <= 16; i++) {
                    const k = i / 16, [x, y] = at(k), w = r * wide * (0.42 * Math.pow(1 - k, 1.4) + 0.03) * (1 + 0.14 * Math.sin(clock * 5 - i * 0.8));
                    edge.push([x, y - w, y + w]);
                }
                ctx.fillStyle = g;
                ctx.beginPath();
                edge.forEach(([x, top]) => ctx.lineTo(x, top));
                edge.reverse().forEach(([x, , low]) => ctx.lineTo(x, low));
                ctx.fill();
            }
            for (let i = 0; i < 9; i++) {
                const k = (clock * 0.45 + i / 9) % 1, [x, y] = at(k);
                ctx.fillStyle = `rgba(255, 220, 160, ${(1 - k) * light})`;
                ctx.beginPath(); ctx.arc(x, y + Math.sin(i * 5) * r * 0.2 * (1 - k), r * 0.06, 0, Math.PI * 2); ctx.fill();
            }
        } else if (p.type === 'lemon') {            // kim cương lóe lên trong mây muội than
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
                const k = Math.pow(Math.max(0, Math.sin(clock * 1.9 + i * 1.7)), 10) * light, a = i * 2.2 + 0.8, x = Math.cos(a) * r * 0.5, y = Math.sin(a) * r * 0.5, l = r * 0.42 * k;
                if (k < 0.04) continue;
                ctx.strokeStyle = `rgba(255, 255, 255, ${k})`;
                ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); ctx.moveTo(x, y - l); ctx.lineTo(x, y + l); ctx.stroke();
            }
        } else {                                    // hơi nóng tỏa ra, dung nham thì phập phồng
            const hot = p.type === 'magma', far = r * (hot ? 1.75 + 0.12 * Math.sin(clock * 2.6) : 1.6);
            ctx.globalCompositeOperation = 'lighter';
            const g = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, far);
            g.addColorStop(0, rgba(p.atmoColor, (hot ? 0.42 : 0.2) * light));
            g.addColorStop(1, rgba(p.atmoColor, 0));
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(0, 0, far, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    // Tên và một điều lạ về hành tinh: hiện lúc vừa xuất hiện, khi trỏ vào và khi đang kéo
    function labels(ctx, dt) {
        clock += dt;
        for (const p of planets) {
            if (!p.fact || p.formAt || p.state === 'consuming' || p.state === 'consumed') continue;
            p.seen = (p.seen || 0) + dt;
            const near = p.state === 'dragging' || p === hoveredPlanet, a = (near ? 1 : clamp01(p.seen * 1.5) * clamp01(SHOW - p.seen)) * Twin.dim;
            if (a < 0.01 || (!near && (p.sx < 0 || p.sx > width))) continue;
            const y = Math.max(140, p.sy - p.radius * p.scale * 1.3 - 16), text = T(...p.fact);
            ctx.save();
            ctx.globalAlpha = a;
            ctx.textAlign = 'center';
            ctx.font = '500 10px "JetBrains Mono", monospace';
            const half = ctx.measureText(text).width / 2 + 10, x = Math.max(half, Math.min(width - half, p.sx));
            ctx.fillStyle = 'rgba(4, 6, 12, 0.72)';
            ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - half + 2, y - 28, half * 2 - 4, 35, 9) : ctx.rect(x - half + 2, y - 28, half * 2 - 4, 35); ctx.fill();
            ctx.fillStyle = 'rgba(226, 232, 240, 0.92)'; ctx.fillText(text, x, y);
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillStyle = rgba(mix(p.atmoColor, [255, 255, 255], 0.45).map(Math.round), 1); ctx.fillText(T(...p.name), x, y - 15);
            ctx.restore();
        }
    }

    return { next, paint, outline, draw, labels, list: EXOS };
})();
