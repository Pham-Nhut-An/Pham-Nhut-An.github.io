/* Mô hình 3D các thành phố tiêu biểu trên Trái Đất (globe.js gọi, chỉ tải khi mở Trái Đất).
   Mỗi thành phố là một đế tròn bán kính 1, x hướng đông, y hướng bắc, z hướng lên. Hình khối tự dựng bằng mã, không dùng mô hình có sẵn.
   Chiều cao các công trình không cùng một tỉ lệ. Thêm thành phố: thêm một mục vào LIST và một hàm cùng tên vào BUILD.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Cities = (() => {
    // id, tên thành phố, tên nước, công trình, vĩ độ, kinh độ, múi giờ, kiểu nhà xung quanh, bán kính chừa trống ở giữa
    const LIST = [
        ['hanoi', ['HÀ NỘI', 'HANOI'], ['Việt Nam', 'Vietnam'], ['Khuê Văn Các', 'Khue Van Cac'], 21.03, 105.84, 'Asia/Ho_Chi_Minh', 'park', 0.5],
        ['saigon', ['TP. HỒ CHÍ MINH', 'HO CHI MINH CITY'], ['Việt Nam', 'Vietnam'], ['Landmark 81, cao 461 m', 'Landmark 81, 461 m tall'], 10.79, 106.72, 'Asia/Ho_Chi_Minh', 'modern', 0.34],
        ['bangkok', ['BANGKOK', 'BANGKOK'], ['Thái Lan', 'Thailand'], ['Chùa Wat Arun', 'Wat Arun'], 13.74, 100.49, 'Asia/Bangkok', 'low', 0.5],
        ['kl', ['KUALA LUMPUR', 'KUALA LUMPUR'], ['Malaysia', 'Malaysia'], ['Tháp đôi Petronas, cao 452 m', 'Petronas Towers, 452 m tall'], 3.16, 101.71, 'Asia/Kuala_Lumpur', 'modern', 0.46],
        ['singapore', ['SINGAPORE', 'SINGAPORE'], ['Singapore', 'Singapore'], ['Marina Bay Sands', 'Marina Bay Sands'], 1.28, 103.86, 'Asia/Singapore', 'modern', 0.6],
        ['beijing', ['BẮC KINH', 'BEIJING'], ['Trung Quốc', 'China'], ['Thiên Đàn', 'Temple of Heaven'], 39.88, 116.41, 'Asia/Shanghai', 'park', 0.62],
        ['seoul', ['SEOUL', 'SEOUL'], ['Hàn Quốc', 'South Korea'], ['Tháp Namsan', 'N Seoul Tower'], 37.55, 126.99, 'Asia/Seoul', 'modern', 0.56],
        ['tokyo', ['TOKYO', 'TOKYO'], ['Nhật Bản', 'Japan'], ['Tháp Tokyo, cao 333 m', 'Tokyo Tower, 333 m tall'], 35.66, 139.75, 'Asia/Tokyo', 'modern', 0.46],
        ['agra', ['AGRA', 'AGRA'], ['Ấn Độ', 'India'], ['Đền Taj Mahal', 'Taj Mahal'], 27.17, 78.04, 'Asia/Kolkata', 'park', 0.66],
        ['dubai', ['DUBAI', 'DUBAI'], ['UAE', 'UAE'], ['Burj Khalifa, cao 828 m', 'Burj Khalifa, 828 m tall'], 25.2, 55.27, 'Asia/Dubai', 'desert', 0.4],
        ['istanbul', ['ISTANBUL', 'ISTANBUL'], ['Thổ Nhĩ Kỳ', 'Türkiye'], ['Hagia Sophia', 'Hagia Sophia'], 41.01, 28.98, 'Europe/Istanbul', 'low', 0.66],
        ['cairo', ['CAIRO', 'CAIRO'], ['Ai Cập', 'Egypt'], ['Kim tự tháp Giza', 'Pyramids of Giza'], 29.98, 31.13, 'Africa/Cairo', 'sand', 0.8],
        ['moscow', ['MOSCOW', 'MOSCOW'], ['Nga', 'Russia'], ['Nhà thờ Thánh Basil', "Saint Basil's Cathedral"], 55.75, 37.62, 'Europe/Moscow', 'low', 0.58],
        ['athens', ['ATHENS', 'ATHENS'], ['Hy Lạp', 'Greece'], ['Đền Parthenon', 'Parthenon'], 37.97, 23.73, 'Europe/Athens', 'low', 0.72],
        ['rome', ['ROMA', 'ROME'], ['Ý', 'Italy'], ['Đấu trường Colosseum', 'Colosseum'], 41.89, 12.49, 'Europe/Rome', 'low', 0.7],
        ['paris', ['PARIS', 'PARIS'], ['Pháp', 'France'], ['Tháp Eiffel, cao 330 m', 'Eiffel Tower, 330 m tall'], 48.86, 2.29, 'Europe/Paris', 'low', 0.54],
        ['london', ['LONDON', 'LONDON'], ['Anh', 'United Kingdom'], ['Tháp Big Ben', 'Big Ben'], 51.5, -0.12, 'Europe/London', 'low', 0.62],
        ['berlin', ['BERLIN', 'BERLIN'], ['Đức', 'Germany'], ['Cổng Brandenburg', 'Brandenburg Gate'], 52.52, 13.38, 'Europe/Berlin', 'low', 0.62],
        ['barcelona', ['BARCELONA', 'BARCELONA'], ['Tây Ban Nha', 'Spain'], ['Sagrada Família', 'Sagrada Família'], 41.4, 2.17, 'Europe/Madrid', 'low', 0.54],
        ['newyork', ['NEW YORK', 'NEW YORK'], ['Mỹ', 'United States'], ['Tòa nhà Empire State', 'Empire State Building'], 40.75, -73.99, 'America/New_York', 'modern', 0.32],
        ['toronto', ['TORONTO', 'TORONTO'], ['Canada', 'Canada'], ['Tháp CN, cao 553 m', 'CN Tower, 553 m tall'], 43.64, -79.39, 'America/Toronto', 'modern', 0.34],
        ['mexico', ['MEXICO CITY', 'MEXICO CITY'], ['Mexico', 'Mexico'], ['Thiên thần Độc lập', 'Angel of Independence'], 19.43, -99.17, 'America/Mexico_City', 'low', 0.4],
        ['rio', ['RIO DE JANEIRO', 'RIO DE JANEIRO'], ['Brazil', 'Brazil'], ['Tượng Chúa Cứu Thế', 'Christ the Redeemer'], -22.95, -43.21, 'America/Sao_Paulo', 'low', 0.7],
        ['buenos', ['BUENOS AIRES', 'BUENOS AIRES'], ['Argentina', 'Argentina'], ['Tháp Obelisco', 'Obelisco'], -34.6, -58.38, 'America/Argentina/Buenos_Aires', 'low', 0.36],
        ['capetown', ['CAPE TOWN', 'CAPE TOWN'], ['Nam Phi', 'South Africa'], ['Núi Bàn', 'Table Mountain'], -33.93, 18.42, 'Africa/Johannesburg', 'low', 0.74],
        ['sydney', ['SYDNEY', 'SYDNEY'], ['Úc', 'Australia'], ['Nhà hát Con Sò', 'Sydney Opera House'], -33.86, 151.21, 'Australia/Sydney', 'modern', 0.66]
    ].map(([id, name, land, sight, lat, lon, zone, style, clear]) => ({ id, name, land, sight, lat, lon, zone, style, clear }));

    const STONE = [214, 200, 170], WHITE = [238, 236, 230], GLASS = [120, 150, 180], STEEL = [170, 180, 192], RED = [198, 62, 44], GOLD = [232, 184, 74], GREEN = [70, 118, 66], ROOF = [168, 84, 56], DARK = [70, 78, 90];
    const TAU = Math.PI * 2;

    // Bộ khối hình. Mỗi khối là một nhóm mặt phẳng lồi; tier là lớp vẽ (lớp cao vẽ sau)
    function kit(parts) {
        const part = (faces, x, y, z, o) => parts.push({ faces, x: o.gx ?? x, y: o.gy ?? y, z, tier: o.tier || 0 });
        const face = (pts, color, o = {}) => {
            const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
            return { pts, n: n.map(q => q / l), color, rows: o.rows || 0, cols: o.cols || 0, both: o.both, glow: o.glow, seed: (parts.length * 7 + pts[0][0] * 31 + pts[0][1] * 17) % 97 };
        };
        const K = {
            face,
            add: (faces, x, y, z, o = {}) => part(faces, x, y, z, o),
            // Khối n cạnh thon dần; sx, sy bóp dẹt theo hai chiều
            cone(n, x, y, r0, r1, z0, z1, color, o = {}) {
                const turn = o.rot ?? (n === 4 ? Math.PI / 4 : 0), sx = o.sx || 1, sy = o.sy || 1, dx = o.dx || 0, dy = o.dy || 0, faces = [];
                const ring = (r, z, i, mx, my) => { const a = turn + i / n * TAU; return [x + mx + Math.cos(a) * r * sx, y + my + Math.sin(a) * r * sy, z]; };
                for (let i = 0; i < n; i++) {
                    const p = [ring(r0, z0, i, 0, 0), ring(r0, z0, i + 1, 0, 0)];
                    if (r1 > 0.001) p.push(ring(r1, z1, i + 1, dx, dy));
                    p.push(ring(Math.max(0, r1), z1, i, dx, dy));
                    faces.push(face(p, color, o));
                }
                if (r1 > 0.001) faces.push(face(Array.from({ length: n }, (_, i) => ring(r1, z1, i, dx, dy)), o.top || color));
                part(faces, x, y, z0, o);
            },
            // Hộp chữ nhật w (đông tây) x d (bắc nam); taper là tỉ lệ mặt trên
            box(x, y, w, d, z0, z1, color, o = {}) { K.cone(4, x, y, Math.SQRT1_2, Math.SQRT1_2 * (o.taper ?? 1), z0, z1, color, { ...o, sx: w, sy: d, rot: Math.PI / 4 }); },
            // Vòm: chồng nhiều khối thon theo đường viền [bán kính, độ cao]
            dome(x, y, r, z, h, color, o = {}) {
                const line = o.line || [[1, 0], [0.95, 0.3], [0.8, 0.6], [0.5, 0.87], [0, 1]], n = o.n || 12;
                for (let i = 0; i < line.length - 1; i++) K.cone(n, x, y, r * line[i][0], r * line[i + 1][0], z + h * line[i][1], z + h * line[i + 1][1], o.stripe && i % 2 ? o.stripe : color, o);
            },
            // Mái dốc hai bên, sống mái chạy theo hướng đông tây
            gable(x, y, w, d, z0, z1, color, o = {}) {
                const a = [x - w / 2, y - d / 2, z0], b = [x + w / 2, y - d / 2, z0], c = [x + w / 2, y + d / 2, z0], e = [x - w / 2, y + d / 2, z0], p = [x - w / 2, y, z1], q = [x + w / 2, y, z1];
                part([face([a, b, q, p], color), face([c, e, p, q], color), face([b, c, q], o.end || color), face([e, a, p], o.end || color)], x, y, z0, o);
            },
            tree(x, y, s = 1) { K.cone(6, x, y, 0.05 * s, 0, 0.03, 0.2 * s, GREEN); }
        };
        return K;
    }
    const ONION = [[0.62, 0], [0.98, 0.18], [1, 0.36], [0.72, 0.58], [0.3, 0.76], [0.08, 0.9], [0, 1]];

    const BUILD = {
        hanoi(K) {
            K.box(0, 0, 0.74, 0.74, 0, 0.08, [150, 130, 108]);
            for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) K.box(i * 0.22, j * 0.22, 0.12, 0.12, 0.08, 0.62, WHITE, { tier: 1 });
            K.box(0, 0, 0.66, 0.66, 0.62, 0.68, RED, { tier: 2 });
            K.box(0, 0, 0.46, 0.46, 0.68, 0.96, [178, 48, 36], { tier: 2, rows: 1, cols: 3 });
            K.box(0, 0, 0.84, 0.84, 0.96, 1.1, [150, 74, 48], { tier: 3, taper: 0.56 });
            K.box(0, 0, 0.4, 0.4, 1.1, 1.18, RED, { tier: 3 });
            K.box(0, 0, 0.6, 0.6, 1.18, 1.38, [150, 74, 48], { tier: 3, taper: 0.16 });
            K.dome(0, 0, 0.05, 1.38, 0.1, GOLD, { tier: 4, n: 6 });
        },
        saigon(K) {
            const h = [[0, 0, 1.78], [1, 0, 1.5], [-1, 0, 1.42], [0, 1, 1.32], [0, -1, 1.22], [1, 1, 1.05], [-1, -1, 0.94], [1, -1, 0.82], [-1, 1, 1.14]];
            for (const [i, j, z] of h) K.box(i * 0.115, j * 0.115, 0.112, 0.112, 0, z, i && j ? [112, 142, 170] : [134, 166, 194], { rows: Math.round(z * 14), cols: 2, glow: 1 });
            K.cone(4, 0, 0, 0.035, 0, 1.78, 2.08, STEEL, { tier: 1 });
        },
        bangkok(K) {
            K.box(0, 0, 0.8, 0.8, 0, 0.12, STONE); K.box(0, 0, 0.62, 0.62, 0.12, 0.3, [222, 212, 190], { taper: 0.84, rows: 2 }); K.box(0, 0, 0.46, 0.46, 0.3, 0.55, [206, 196, 176], { taper: 0.76, rows: 3, tier: 1 });
            K.box(0, 0, 0.31, 0.31, 0.55, 0.86, [222, 212, 190], { taper: 0.6, rows: 4, tier: 2 });
            K.dome(0, 0, 0.12, 0.86, 0.66, [206, 190, 156], { tier: 3, n: 8, line: [[0.8, 0], [1, 0.12], [0.85, 0.45], [0.5, 0.75], [0.14, 0.88], [0, 1]] });
            for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { K.box(i * 0.44, j * 0.44, 0.17, 0.17, 0, 0.26, STONE, { taper: 0.7, rows: 2 }); K.dome(i * 0.44, j * 0.44, 0.06, 0.26, 0.36, [222, 212, 190], { n: 6, line: [[1, 0], [0.85, 0.5], [0.3, 0.8], [0, 1]] }); }
        },
        kl(K) {
            for (const s of [-1, 1]) {
                const x = s * 0.24, o = { cols: 1, glow: 1 };
                K.cone(10, x, 0, 0.17, 0.17, 0, 0.92, [168, 184, 198], { ...o, rows: 14 }); K.cone(10, x, 0, 0.145, 0.14, 0.92, 1.2, [178, 194, 208], { ...o, rows: 4 }); K.cone(10, x, 0, 0.115, 0.1, 1.2, 1.4, [168, 184, 198], { ...o, rows: 3 });
                K.cone(10, x, 0, 0.08, 0.03, 1.4, 1.56, STEEL); K.cone(6, x, 0, 0.018, 0, 1.56, 1.86, STEEL);
            }
            K.box(0, 0, 0.18, 0.05, 0.72, 0.79, [206, 214, 222], { tier: 0 });
        },
        singapore(K) {
            for (const x of [-0.36, 0, 0.36]) K.box(x, 0, 0.17, 0.26, 0, 0.98, [196, 208, 218], { taper: 0.86, rows: 12, cols: 3, glow: 1 });
            const top = [], low = [];
            for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; top.push([Math.cos(a) * 0.68, -0.05 - Math.sin(a) * 0.13]); }
            for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; top.push([-Math.cos(a) * 0.68, -0.05 + Math.sin(a) * 0.13]); }
            top.reverse();
            const faces = top.map((p, i) => { const q = top[(i + 1) % top.length]; return K.face([[p[0] * 0.92, p[1], 0.98], [q[0] * 0.92, q[1], 0.98], [q[0], q[1], 1.08], [p[0], p[1], 1.08]], [226, 230, 232]); });
            K.add([...faces, K.face(top.map(p => [p[0], p[1], 1.08]), [86, 148, 108])], 0, 0, 0.98, { tier: 1 });
            K.box(0.05, -0.05, 0.5, 0.05, 1.08, 1.09, [70, 170, 214], { tier: 2 });
        },
        beijing(K) {
            [[0.6, 0, 0.09], [0.5, 0.09, 0.18], [0.41, 0.18, 0.27]].forEach(([r, a, b]) => K.cone(20, 0, 0, r, r * 0.97, a, b, WHITE));
            K.cone(16, 0, 0, 0.25, 0.25, 0.27, 0.55, RED, { rows: 1, cols: 1 }); K.cone(16, 0, 0, 0.37, 0.24, 0.55, 0.68, [40, 74, 138]);
            K.cone(16, 0, 0, 0.21, 0.21, 0.68, 0.78, RED); K.cone(16, 0, 0, 0.31, 0.19, 0.78, 0.9, [44, 80, 148]); K.cone(16, 0, 0, 0.17, 0.17, 0.9, 1, RED);
            K.cone(16, 0, 0, 0.26, 0.11, 1, 1.16, [48, 86, 156]); K.cone(16, 0, 0, 0.11, 0.03, 1.16, 1.3, [48, 86, 156]); K.dome(0, 0, 0.045, 1.3, 0.12, GOLD, { n: 8 });
        },
        seoul(K) {
            K.cone(14, 0, 0, 0.55, 0.3, 0, 0.2, [66, 108, 60]); K.cone(14, 0, 0, 0.3, 0.16, 0.2, 0.34, [78, 122, 70]);
            K.cone(8, 0, 0, 0.075, 0.055, 0.34, 1.02, [224, 224, 220]); K.cone(12, 0, 0, 0.08, 0.17, 1.02, 1.1, [200, 204, 208]); K.cone(12, 0, 0, 0.17, 0.17, 1.1, 1.24, [96, 128, 158], { rows: 2, cols: 1, glow: 1 }); K.cone(12, 0, 0, 0.18, 0.08, 1.24, 1.31, [224, 224, 220]);
            K.cone(6, 0, 0, 0.035, 0.03, 1.31, 1.55, WHITE); K.cone(6, 0, 0, 0.026, 0.006, 1.55, 1.95, RED);
        },
        tokyo(K) { tower(K, [214, 70, 38], WHITE); },
        paris(K) { tower(K, [146, 108, 74], [160, 120, 84]); },
        agra(K) {
            K.box(0, 0, 1.12, 1.12, 0, 0.09, [228, 222, 210]);
            K.cone(8, 0, 0, 0.36, 0.36, 0.09, 0.5, WHITE, { rot: Math.PI / 8, rows: 2, cols: 1, tier: 1 });
            K.cone(12, 0, 0, 0.17, 0.17, 0.5, 0.62, WHITE, { tier: 2 }); K.dome(0, 0, 0.215, 0.62, 0.42, [246, 244, 238], { tier: 3, line: [[0.86, 0], [1, 0.2], [0.95, 0.42], [0.68, 0.68], [0.24, 0.88], [0, 1]] }); K.cone(6, 0, 0, 0.014, 0, 1.03, 1.16, GOLD, { tier: 4 });
            for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
                K.dome(i * 0.21, j * 0.21, 0.07, 0.5, 0.17, WHITE, { tier: 2, n: 8 });
                K.cone(8, i * 0.5, j * 0.5, 0.045, 0.034, 0.09, 0.74, WHITE, { rows: 3, tier: 1 }); K.dome(i * 0.5, j * 0.5, 0.045, 0.74, 0.1, WHITE, { n: 8, tier: 1 });
            }
        },
        dubai(K) {
            const steps = [[0.3, 0.34], [0.27, 0.6], [0.22, 0.86], [0.17, 1.08], [0.12, 1.28]];
            steps.forEach(([l, z], s) => {
                for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, z1 = Math.max(0.2, z - i * 0.085); K.cone(8, Math.cos(a) * l * 0.62, Math.sin(a) * l * 0.62, 0.085, 0.085, 0, z1, [150 + s * 8, 172 + s * 6, 192 + s * 4], { rows: Math.round(z1 * 13), glow: 1 }); }
            });
            K.cone(8, 0, 0, 0.09, 0.075, 0, 1.5, [178, 198, 214], { rows: 20, glow: 1 }); K.cone(8, 0, 0, 0.05, 0.03, 1.5, 1.78, STEEL, { tier: 1 }); K.cone(6, 0, 0, 0.02, 0, 1.78, 2.2, STEEL, { tier: 1 });
        },
        istanbul(K) {
            K.box(0, 0, 0.8, 0.68, 0, 0.3, [204, 140, 110], { rows: 2, cols: 5 }); K.box(0, 0, 0.5, 0.5, 0.3, 0.5, [204, 140, 110], { rows: 1, cols: 4, tier: 1 });
            for (const s of [-1, 1]) K.dome(s * 0.27, 0, 0.17, 0.3, 0.15, [128, 142, 150], { tier: 1 });
            K.cone(16, 0, 0, 0.235, 0.235, 0.5, 0.57, [214, 160, 130], { tier: 2 }); K.dome(0, 0, 0.24, 0.57, 0.22, [128, 142, 150], { tier: 3, n: 16 }); K.cone(4, 0, 0, 0.012, 0, 0.79, 0.9, GOLD, { tier: 4 });
            for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { K.cone(8, i * 0.5, j * 0.42, 0.04, 0.03, 0, 0.92, [226, 214, 198], { rows: 3 }); K.cone(8, i * 0.5, j * 0.42, 0.04, 0, 0.92, 1.16, DARK); }
        },
        cairo(K) {
            const big = (x, y, s) => K.box(x, y, s, s, 0, s * 0.64, [222, 188, 128], { taper: 0.002, rows: Math.round(s * 12) });
            big(-0.26, 0.24, 0.78); big(0.36, -0.12, 0.7); big(0.02, -0.56, 0.36);
            for (const x of [-0.42, -0.62, -0.8]) K.box(x + 0.02, -0.42 - (x + 0.8) * 0.3, 0.12, 0.12, 0, 0.08, [212, 176, 118], { taper: 0.002 });
        },
        moscow(K) {
            K.box(0, 0, 0.78, 0.78, 0, 0.16, [206, 196, 180], { rows: 1, cols: 6 });
            K.cone(8, 0, 0, 0.17, 0.15, 0.16, 0.86, [180, 66, 48], { rows: 5, tier: 1 }); K.cone(8, 0, 0, 0.17, 0.03, 0.86, 1.34, [196, 84, 56], { rows: 3, tier: 1 }); K.dome(0, 0, 0.055, 1.34, 0.2, GOLD, { n: 8, line: ONION, tier: 1 });
            const paint = [[[46, 124, 92], [232, 196, 80]], [[196, 52, 46], [240, 236, 226]], [[42, 92, 164], [240, 236, 226]], [[212, 132, 44], [54, 130, 84]], [[190, 56, 60], [58, 134, 96]], [[52, 108, 178], [230, 190, 72]], [[44, 128, 100], [204, 62, 50]], [[218, 172, 60], [46, 96, 160]]];
            for (let i = 0; i < 8; i++) {
                const a = i / 8 * TAU, d = i % 2 ? 0.34 : 0.3, h = i % 2 ? 0.46 : 0.64, x = Math.cos(a) * d, y = Math.sin(a) * d, r = i % 2 ? 0.09 : 0.1;
                K.cone(8, x, y, r * 0.86, r * 0.8, 0.16, h, i % 2 ? [220, 210, 196] : [186, 74, 54], { rows: 2, tier: 1 }); K.dome(x, y, r * 1.18, h, 0.28, paint[i][0], { n: 10, line: ONION, stripe: paint[i][1], tier: 1 });
            }
        },
        athens(K) {
            K.cone(12, 0, 0, 0.7, 0.62, 0, 0.16, [176, 158, 126]); K.box(0, 0, 0.98, 0.56, 0.16, 0.22, STONE); K.box(0, 0, 0.7, 0.28, 0.22, 0.52, [196, 180, 150], { tier: 1 });
            for (let i = 0; i < 9; i++) for (const s of [-1, 1]) K.cone(8, -0.44 + i * 0.11, s * 0.23, 0.032, 0.027, 0.22, 0.54, [232, 220, 194], { tier: 1 });
            for (let j = 1; j < 5; j++) for (const s of [-1, 1]) K.cone(8, s * 0.44, -0.23 + j * 0.092, 0.032, 0.027, 0.22, 0.54, [232, 220, 194], { tier: 1 });
            K.box(0, 0, 0.98, 0.56, 0.54, 0.62, [226, 212, 184], { tier: 2 }); K.gable(0, 0, 0.98, 0.56, 0.62, 0.76, [206, 190, 158], { end: [230, 218, 190], tier: 3 });
        },
        rome(K) {
            const n = 28, ring = (a, r) => [Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.54];
            K.cone(28, 0, 0, 0.42, 0.42, 0, 0.05, [206, 180, 134], { sx: 1, sy: 0.82 });
            for (let i = 0; i < n; i++) {
                const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, h = Math.sin(m) > -0.35 ? 0.56 : 0.38 + 0.08 * (i % 2), o1 = ring(a, 1), o2 = ring(b, 1), i1 = ring(a, 0.72), i2 = ring(b, 0.72), q = (p, z) => [p[0], p[1], z];
                K.add([K.face([q(o1, 0), q(o2, 0), q(o2, h), q(o1, h)], [214, 186, 142], { rows: 4, cols: 1, glow: 1 }), K.face([q(i2, 0), q(i1, 0), q(i1, h * 0.6), q(i2, h * 0.6)], [182, 150, 108]), K.face([q(o1, h), q(o2, h), q(i2, h * 0.6), q(i1, h * 0.6)], [226, 202, 160])], ...ring(m, 0.86), 0.05);
            }
        },
        london(K) {
            K.box(0.32, 0.08, 0.6, 0.24, 0, 0.3, [204, 178, 124], { rows: 3, cols: 9, glow: 1 }); K.gable(0.32, 0.08, 0.6, 0.24, 0.3, 0.4, DARK, { gx: 0.32, gy: 0.08 });
            for (let i = 0; i < 5; i++) K.cone(4, 0.1 + i * 0.125, -0.05, 0.025, 0, 0.3, 0.44, [204, 178, 124]);
            const x = -0.24;
            K.box(x, 0, 0.22, 0.22, 0, 1.12, [212, 188, 134], { rows: 10, cols: 3 }); K.box(x, 0, 0.27, 0.27, 1.12, 1.4, [220, 198, 148], { tier: 0 });
            const dial = (nx, ny) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, u = Math.cos(a) * 0.1, z = 1.26 + Math.sin(a) * 0.1; return nx ? [x + nx * 0.137, nx * u, z] : [x - ny * u, ny * 0.137, z]; });
            K.add([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => K.face(dial(a, b), [252, 248, 230], { glow: 2 })), x, 0, 1.2, {});
            K.box(x, 0, 0.27, 0.27, 1.4, 1.58, [78, 92, 96], { taper: 0.55 }); K.box(x, 0, 0.13, 0.13, 1.58, 1.66, GOLD); K.box(x, 0, 0.15, 0.15, 1.66, 1.96, [78, 92, 96], { taper: 0.01 });
        },
        berlin(K) {
            K.box(0, 0, 1.06, 0.34, 0, 0.05, STONE);
            for (let i = 0; i < 6; i++) { const x = -0.44 + i * 0.176; K.box(x, 0, 0.035, 0.24, 0.05, 0.58, [196, 178, 142], { tier: 1 }); for (const s of [-1, 1]) K.cone(8, x, s * 0.135, 0.036, 0.031, 0.05, 0.58, [224, 208, 172], { tier: 1 }); }
            K.box(0, 0, 1.0, 0.32, 0.58, 0.7, [222, 206, 170], { tier: 2 }); K.box(0, 0, 0.6, 0.26, 0.7, 0.82, [214, 196, 158], { tier: 2 }); K.box(0, 0, 0.2, 0.12, 0.82, 0.88, [92, 140, 118], { tier: 3 });
            for (let i = 0; i < 4; i++) { K.box(-0.075 + i * 0.05, -0.05, 0.026, 0.11, 0.88, 0.99, [92, 146, 122], { tier: 3 }); } K.cone(6, 0, 0.05, 0.03, 0.018, 0.88, 1.12, [92, 146, 122], { tier: 3 });
            for (const s of [-1, 1]) K.box(s * 0.42, 0.2, 0.18, 0.16, 0, 0.3, [214, 196, 158], { gx: s * 0.42, gy: 0.2 });
        },
        barcelona(K) {
            K.box(0, 0, 0.5, 0.72, 0, 0.44, [204, 178, 140], { rows: 4, cols: 5, glow: 1 }); K.box(0, 0, 0.72, 0.34, 0, 0.4, [212, 188, 150], { rows: 3, cols: 5, glow: 1, tier: 1 });
            const spire = (x, y, r, h, t) => { K.cone(8, x, y, r, r * 0.72, 0.38, h * 0.72, [198, 168, 128], { rows: 6, tier: 2 }); K.cone(8, x, y, r * 0.72, r * 0.12, h * 0.72, h, [212, 184, 144], { rows: 2, tier: 2 }); K.dome(x, y, r * 0.3, h, 0.07, t, { n: 6, tier: 2 }); };
            for (const s of [-1, 1]) for (const i of [-1.5, -0.5, 0.5, 1.5]) spire(s * 0.3, i * 0.12, 0.05, 1.02 + (Math.abs(i) < 1 ? 0.14 : 0), GOLD);
            for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) spire(i * 0.12, j * 0.12, 0.055, 1.3, [230, 226, 214]);
            spire(0, 0, 0.1, 1.72, WHITE);
        },
        newyork(K) {
            const c = [200, 194, 180], o = { glow: 1 };
            K.box(0, 0, 0.5, 0.36, 0, 0.18, c, { ...o, rows: 3, cols: 8 }); K.box(0, 0, 0.38, 0.28, 0.18, 0.44, c, { ...o, rows: 5, cols: 7 }); K.box(0, 0, 0.29, 0.22, 0.44, 1.22, [210, 204, 190], { ...o, rows: 15, cols: 6 });
            K.box(0, 0, 0.23, 0.17, 1.22, 1.34, c, { ...o, rows: 2, cols: 5 }); K.box(0, 0, 0.14, 0.12, 1.34, 1.42, c); K.cone(8, 0, 0, 0.05, 0.035, 1.42, 1.6, STEEL); K.cone(6, 0, 0, 0.02, 0, 1.6, 1.98, STEEL);
        },
        toronto(K) {
            for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; K.cone(4, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.085, 0.03, 0, 1.12, [206, 204, 198], { dx: -Math.cos(a) * 0.07, dy: -Math.sin(a) * 0.07, rot: a }); }
            K.cone(6, 0, 0, 0.07, 0.05, 0, 1.14, [216, 214, 208]); K.cone(16, 0, 0, 0.07, 0.17, 1.12, 1.18, WHITE, { tier: 1 }); K.cone(16, 0, 0, 0.175, 0.175, 1.18, 1.27, [88, 116, 142], { rows: 1, cols: 1, glow: 1, tier: 1 }); K.cone(16, 0, 0, 0.17, 0.07, 1.27, 1.33, WHITE, { tier: 1 });
            K.cone(6, 0, 0, 0.045, 0.035, 1.33, 1.6, [216, 214, 208], { tier: 1 }); K.cone(10, 0, 0, 0.06, 0.06, 1.6, 1.65, WHITE, { tier: 1 }); K.cone(6, 0, 0, 0.022, 0, 1.65, 2.16, RED, { tier: 1 });
        },
        mexico(K) {
            K.cone(16, 0, 0, 0.4, 0.38, 0, 0.06, STONE); K.cone(16, 0, 0, 0.3, 0.28, 0.06, 0.13, WHITE); K.box(0, 0, 0.26, 0.26, 0.13, 0.36, [222, 212, 192]);
            K.cone(12, 0, 0, 0.075, 0.062, 0.36, 1.3, [230, 220, 200], { rows: 5 }); K.box(0, 0, 0.2, 0.2, 1.3, 1.37, [222, 212, 192]); K.cone(8, 0, 0, 0.05, 0.02, 1.37, 1.62, GOLD); K.dome(0, 0, 0.026, 1.62, 0.06, GOLD, { n: 6 });
            for (const s of [-1, 1]) K.add([K.face([[s * 0.02, 0.01, 1.48], [s * 0.2, 0.05, 1.7], [s * 0.15, 0.05, 1.46]], GOLD, { both: true })], 0, 0, 1.4, {});
        },
        rio(K) {
            K.cone(12, 0.02, 0.02, 0.68, 0.34, 0, 0.36, [62, 104, 56]); K.cone(12, 0, 0, 0.34, 0.12, 0.36, 0.66, [82, 118, 70]); K.box(0, 0, 0.17, 0.17, 0.64, 0.82, [186, 180, 168]);
            K.cone(8, 0, 0, 0.085, 0.062, 0.82, 1.36, WHITE, { sy: 0.8, tier: 1 }); K.box(0, 0, 0.8, 0.075, 1.24, 1.34, WHITE, { tier: 2 }); K.cone(8, 0, 0, 0.07, 0.03, 1.34, 1.42, WHITE, { tier: 2 }); K.dome(0, 0, 0.05, 1.41, 0.12, WHITE, { n: 8, tier: 2, line: [[0.7, 0], [1, 0.35], [0.8, 0.75], [0, 1]] });
        },
        buenos(K) {
            K.cone(16, 0, 0, 0.32, 0.32, 0, 0.04, [92, 140, 84]); K.box(0, 0, 0.24, 0.24, 0.04, 0.1, STONE); K.box(0, 0, 0.17, 0.17, 0.1, 1.42, WHITE, { taper: 0.62, rows: 1 }); K.box(0, 0, 0.106, 0.106, 1.42, 1.6, WHITE, { taper: 0.02, tier: 1 });
        },
        capetown(K) {
            K.cone(16, 0, 0.12, 0.62, 0.52, 0, 0.26, [86, 116, 70], { sy: 0.62 }); K.cone(16, 0, 0.12, 0.5, 0.45, 0.26, 0.7, [134, 122, 104], { sy: 0.6, rows: 3, top: [122, 134, 92] });
            K.cone(9, -0.62, 0.16, 0.17, 0.03, 0, 0.5, [112, 112, 88]); K.cone(9, 0.62, 0.12, 0.17, 0.05, 0, 0.46, [116, 114, 92]);
            for (let i = 0; i < 6; i++) K.dome(-0.3 + i * 0.12, 0.05 + (i % 2) * 0.06, 0.1, 0.69, 0.05, [240, 244, 248], { n: 8, tier: 1 });
        },
        sydney(K) {
            K.box(0, 0, 1.16, 0.62, 0, 0.12, [196, 170, 142], { rows: 1, cols: 10, glow: 1 });
            const shell = (x, y, s, dir) => {       // vỏ sò: hai cánh cong gặp nhau ở sống
                const N = 6, faces = [], rib = i => { const q = i / N; return [x - dir * s * 0.55 * q * q * 0.6 + dir * s * 0.5 * q, y, 0.12 + s * Math.sin(q * 1.35) / Math.sin(1.35)]; };
                for (const side of [-1, 1]) for (let i = 0; i < N; i++) { const a = rib(i), b = rib(i + 1), foot = [x - dir * s * 0.12, y + side * s * 0.4, 0.12]; faces.push(K.face([foot, a, b], i % 2 ? [242, 240, 234] : [237, 235, 229], { both: true })); }
                K.add(faces, x, y, 0.12, { tier: 1 });
            };
            for (const [y, s] of [[0.15, 1], [-0.16, 0.82]]) { shell(-0.3, y, 0.5 * s, 1); shell(-0.06, y, 0.66 * s, 1); shell(0.2, y, 0.52 * s, 1); shell(-0.34, y, 0.34 * s, -1); }
        }
    };
    // Tháp sắt bốn chân: Eiffel và Tokyo
    function tower(K, a, b) {
        for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
            K.cone(4, i * 0.32, j * 0.32, 0.12, 0.085, 0, 0.42, a, { dx: -i * 0.15, dy: -j * 0.15, rows: 4 });
            K.cone(4, i * 0.155, j * 0.155, 0.085, 0.055, 0.47, 0.86, b, { dx: -i * 0.085, dy: -j * 0.085, rows: 4, tier: 2 });
        }
        K.box(0, 0, 0.5, 0.5, 0.42, 0.47, a, { tier: 1 }); K.box(0, 0, 0.25, 0.25, 0.86, 0.91, a, { tier: 3 });
        K.box(0, 0, 0.17, 0.17, 0.91, 1.3, a, { taper: 0.6, rows: 5, tier: 4 }); K.box(0, 0, 0.1, 0.1, 1.3, 1.68, b, { taper: 0.5, rows: 5, tier: 4 }); K.box(0, 0, 0.09, 0.09, 1.68, 1.75, a, { tier: 4 }); K.cone(6, 0, 0, 0.022, 0, 1.75, 2.05, b, { tier: 4 });
    }

    const GROUND = { modern: [92, 104, 100], low: [118, 124, 98], park: [84, 122, 76], desert: [196, 170, 126], sand: [214, 180, 126] };
    const made = {};
    // Dựng một lần: vật thứ nhất là công trình chính, sau đó là nhà và cây xung quanh
    function model(city) {
        if (made[city.id]) return made[city.id];
        let seed = city.id.length * 97 + city.id.charCodeAt(0) * 13 + city.id.charCodeAt(1);
        const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
        const things = [], thing = (x, y, make) => { const parts = []; make(kit(parts)); things.push({ x, y, parts }); };
        thing(0, 0, BUILD[city.id]);
        const spots = [], many = { modern: 26, low: 24, park: 22, desert: 14, sand: 5 }[city.style];
        for (let i = 0; i < 400 && spots.length < many; i++) {
            const a = rnd() * TAU, d = city.clear + 0.1 + (0.86 - city.clear - 0.1) * Math.sqrt(rnd()), x = Math.cos(a) * d, y = Math.sin(a) * d;
            if (d > 0.9 || spots.some(s => Math.hypot(s[0] - x, s[1] - y) < 0.15)) continue;
            spots.push([x, y]);
            const green = city.style === 'park' ? 0.8 : city.style === 'low' ? 0.28 : city.style === 'modern' ? 0.16 : 0;
            thing(x, y, K => {
                if (rnd() < green) { K.tree(x, y, 0.8 + rnd() * 0.7); return; }
                const w = 0.08 + rnd() * 0.05, d2 = 0.08 + rnd() * 0.05;
                if (city.style === 'modern' || city.style === 'desert') { const h = 0.14 + rnd() ** 2 * 0.5, tone = 0.8 + rnd() * 0.35; K.box(x, y, w, d2, 0, h, (rnd() < 0.5 ? GLASS : [176, 172, 164]).map(v => v * tone), { rows: Math.round(h * 14) + 1, cols: 2, glow: 1 }); }
                else { const h = 0.07 + rnd() * 0.08; K.box(x, y, w, d2, 0, h, city.style === 'sand' ? [206, 178, 132] : [222, 208, 184], { rows: 1, cols: 2, glow: 1 }); if (city.style === 'low') K.gable(x, y, w * 1.12, d2 * 1.12, h, h + 0.05, ROOF, { tier: 1 }); }
            });
        }
        return made[city.id] = { things, count: things.reduce((s, t) => s + t.parts.reduce((q, p) => q + p.faces.length, 0), 0) };
    }

    const mix = (a, b, k) => a + (b - a) * k, clamp01 = v => Math.max(0, Math.min(1, v));

    // Vẽ một thành phố. px, py: chỗ đặt trên màn hình; u: số điểm ảnh của một đơn vị; E, N, Z: ba trục đông, bắc, lên theo khung nhìn;
    // sun: hướng Mặt Trời trong hệ đông, bắc, lên; full: vẽ cả nhà xung quanh và cửa sổ
    function draw(c, city, px, py, u, E, N, Z, sun, full) {
        const day = clamp01((sun[2] + 0.12) / 0.34), dusk = clamp01(1 - Math.abs(sun[2]) / 0.25), deep = p => p.x * E[2] + p.y * N[2];
        const at = p => [px + (p[0] * E[0] + p[1] * N[0] + p[2] * Z[0]) * u, py - (p[0] * E[1] + p[1] * N[1] + p[2] * Z[1]) * u];
        const shade = (color, n, glow, high) => {
            const lit = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) * day, base = 0.42 * day + 0.16 + 0.1 * (1 - day);
            if ((!glow || !full) && high !== undefined) {      // công trình chính được rọi đèn từ dưới lên khi trời tối
                const lamp = (1 - day) * Math.max(0.42, 0.8 - high * 0.18) * (0.75 + 0.25 * Math.abs(n[0]));
                return [1, 0.86, 0.66].map((t, i) => Math.min(255, color[i] * (base + lit * [0.92, 0.84, 0.72][i] + lamp * t)));
            }
            return [1 + dusk * 0.12, 1, 1 + (1 - day) * 0.55].map((t, i) => glow === 2 ? color[i] * mix(1, 0.92, day) : Math.min(255, color[i] * (base + lit * [0.92, 0.84, 0.72][i]) * t));
        };
        const rgb = v => `rgb(${v[0] | 0}, ${v[1] | 0}, ${v[2] | 0})`;
        const path = q => { c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
        const { things } = model(city);
        if (full) {         // đế tròn
            const ring = z => Array.from({ length: 40 }, (_, i) => at([Math.cos(i / 40 * TAU), Math.sin(i / 40 * TAU), z]));
            c.fillStyle = rgb(shade([84, 74, 66], [0, 0, 0.3])); path(ring(-0.07)); c.fill();
            c.fillStyle = rgb(shade(GROUND[city.style], [0, 0, 1]).map((v, i) => v + (1 - day) * [20, 14, 4][i])); path(ring(0)); c.fill();       // ánh đèn hắt xuống nền
            c.strokeStyle = 'rgba(255, 214, 150, 0.35)'; c.lineWidth = 1; c.stroke();
        }
        const list = full ? [...things].sort((a, b) => deep(a) - deep(b)) : [things[0]];
        c.lineJoin = 'round';
        for (const t of list) {
            t.parts.sort((a, b) => a.tier - b.tier || deep(a) - deep(b) || a.z - b.z);
            for (const p of t.parts) for (const f of p.faces) {
                const facing = f.n[0] * E[2] + f.n[1] * N[2] + f.n[2] * Z[2];
                if (facing <= 0.001 && !f.both) continue;
                const n = f.both && facing < 0 ? f.n.map(v => -v) : f.n, q = f.pts.map(at), color = rgb(shade(f.color, n, f.glow, t === things[0] ? p.z : undefined));
                path(q);
                c.fillStyle = c.strokeStyle = color;
                c.lineWidth = 0.6;
                c.fill();
                c.stroke();         // viền cùng màu để hai mặt kề nhau không hở
                if (full && f.rows && q.length === 4) detail(c, f, q, day, u);
            }
        }
    }

    // Cửa sổ hoặc đường ngang trên một mặt bốn cạnh
    function detail(c, f, q, day, u) {
        const spot = (s, t) => { const a = [mix(q[0][0], q[1][0], s), mix(q[0][1], q[1][1], s)], b = [mix(q[3][0], q[2][0], s), mix(q[3][1], q[2][1], s)]; return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; };
        const tall = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) / f.rows, wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / Math.max(1, f.cols);
        if (tall < 2.2) return;
        if (!f.glow || !f.cols && wide < 3) {
            c.strokeStyle = 'rgba(20, 16, 14, 0.26)';
            c.lineWidth = Math.max(0.5, u * 0.004);
            c.beginPath();
            for (let i = 1; i <= f.rows; i++) { const t = i / (f.rows + 1); c.moveTo(...spot(0, t)); c.lineTo(...spot(1, t)); }
            c.stroke();
            return;
        }
        const cols = Math.max(1, f.cols);
        if (wide < 1.6) return;
        for (const on of [false, true]) {
            c.beginPath();
            for (let i = 0; i < f.rows; i++) for (let j = 0; j < cols; j++) {
                const h = Math.sin((f.seed + 1) * 12.9 + i * 78.2 + j * 37.7) * 43758.5, lit = h - Math.floor(h) < 0.62 * (1 - day);
                if (lit !== on) continue;
                const s0 = (j + 0.2) / cols, s1 = (j + 0.8) / cols, t0 = (i + 0.28) / f.rows, t1 = (i + 0.8) / f.rows;
                c.moveTo(...spot(s0, t0)); c.lineTo(...spot(s1, t0)); c.lineTo(...spot(s1, t1)); c.lineTo(...spot(s0, t1)); c.closePath();
            }
            c.fillStyle = on ? 'rgba(255, 206, 120, 0.95)' : `rgba(24, 40, 62, ${0.2 + day * 0.22})`;
            c.fill();
        }
    }

    return { LIST, draw, model };
})();
