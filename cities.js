/* Mô hình 3D các thành phố và địa danh trên Trái Đất (globe.js gọi, chỉ tải khi mở Trái Đất).
   Mỗi nơi là một đế tròn bán kính 1, x hướng đông, y hướng bắc, z hướng lên. Hình khối tự dựng bằng mã, không dùng mô hình có sẵn.
   Chiều cao các công trình không cùng một tỉ lệ. Thêm một nơi: thêm một mục vào LIST và một hàm cùng tên vào BUILD; sông, đường, bãi cỏ quanh nó ở LAND.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Cities = (() => {
    const VN = ['Việt Nam', 'Vietnam'], bang = (vi, en) => [`Bang ${vi}, Mỹ`, `${en}, USA`];
    // id, tên thành phố, tên nước, công trình, vĩ độ, kinh độ, múi giờ, kiểu nhà xung quanh, bán kính chừa trống ở giữa. Chỗ chật thì nơi đứng trước được hiện trước.
    const LIST = [
        ['hanoi', ['HÀ NỘI', 'HANOI'], VN, ['Khuê Văn Các', 'Khue Van Cac'], 21.03, 105.84, 'Asia/Ho_Chi_Minh', 'park', 0.5],
        ['saigon', ['TP. HỒ CHÍ MINH', 'HO CHI MINH CITY'], VN, ['Landmark 81, cao 461 m', 'Landmark 81, 461 m tall'], 10.79, 106.72, 'Asia/Ho_Chi_Minh', 'modern', 0.36],
        ['bangkok', ['BANGKOK', 'BANGKOK'], ['Thái Lan', 'Thailand'], ['Chùa Wat Arun', 'Wat Arun'], 13.74, 100.49, 'Asia/Bangkok', 'tropic', 0.58],
        ['kl', ['KUALA LUMPUR', 'KUALA LUMPUR'], ['Malaysia', 'Malaysia'], ['Tháp đôi Petronas, cao 452 m', 'Petronas Towers, 452 m tall'], 3.16, 101.71, 'Asia/Kuala_Lumpur', 'modern', 0.48],
        ['singapore', ['SINGAPORE', 'SINGAPORE'], ['Singapore', 'Singapore'], ['Marina Bay Sands', 'Marina Bay Sands'], 1.28, 103.86, 'Asia/Singapore', 'modern', 0.6],
        ['beijing', ['BẮC KINH', 'BEIJING'], ['Trung Quốc', 'China'], ['Thiên Đàn', 'Temple of Heaven'], 39.88, 116.41, 'Asia/Shanghai', 'park', 0.68],
        ['seoul', ['SEOUL', 'SEOUL'], ['Hàn Quốc', 'South Korea'], ['Tháp Namsan', 'N Seoul Tower'], 37.55, 126.99, 'Asia/Seoul', 'modern', 0.6],
        ['tokyo', ['TOKYO', 'TOKYO'], ['Nhật Bản', 'Japan'], ['Tháp Tokyo, cao 333 m', 'Tokyo Tower, 333 m tall'], 35.66, 139.75, 'Asia/Tokyo', 'modern', 0.48],
        ['agra', ['AGRA', 'AGRA'], ['Ấn Độ', 'India'], ['Đền Taj Mahal', 'Taj Mahal'], 27.17, 78.04, 'Asia/Kolkata', 'park', 0.7],
        ['dubai', ['DUBAI', 'DUBAI'], ['UAE', 'UAE'], ['Burj Khalifa, cao 828 m', 'Burj Khalifa, 828 m tall'], 25.2, 55.27, 'Asia/Dubai', 'desert', 0.42],
        ['istanbul', ['ISTANBUL', 'ISTANBUL'], ['Thổ Nhĩ Kỳ', 'Türkiye'], ['Hagia Sophia', 'Hagia Sophia'], 41.01, 28.98, 'Europe/Istanbul', 'low', 0.68],
        ['cairo', ['CAIRO', 'CAIRO'], ['Ai Cập', 'Egypt'], ['Kim tự tháp Giza', 'Pyramids of Giza'], 29.98, 31.13, 'Africa/Cairo', 'sand', 0.8],
        ['moscow', ['MOSCOW', 'MOSCOW'], ['Nga', 'Russia'], ['Nhà thờ Thánh Basil', "Saint Basil's Cathedral"], 55.75, 37.62, 'Europe/Moscow', 'low', 0.6],
        ['athens', ['ATHENS', 'ATHENS'], ['Hy Lạp', 'Greece'], ['Đền Parthenon', 'Parthenon'], 37.97, 23.73, 'Europe/Athens', 'low', 0.74],
        ['rome', ['ROMA', 'ROME'], ['Ý', 'Italy'], ['Đấu trường Colosseum', 'Colosseum'], 41.89, 12.49, 'Europe/Rome', 'low', 0.7],
        ['paris', ['PARIS', 'PARIS'], ['Pháp', 'France'], ['Tháp Eiffel, cao 330 m', 'Eiffel Tower, 330 m tall'], 48.86, 2.29, 'Europe/Paris', 'paris', 0.5],
        ['london', ['LONDON', 'LONDON'], ['Anh', 'United Kingdom'], ['Tháp Big Ben', 'Big Ben'], 51.5, -0.12, 'Europe/London', 'low', 0.66],
        ['berlin', ['BERLIN', 'BERLIN'], ['Đức', 'Germany'], ['Cổng Brandenburg', 'Brandenburg Gate'], 52.52, 13.38, 'Europe/Berlin', 'low', 0.64],
        ['barcelona', ['BARCELONA', 'BARCELONA'], ['Tây Ban Nha', 'Spain'], ['Sagrada Família', 'Sagrada Família'], 41.4, 2.17, 'Europe/Madrid', 'low', 0.54],
        ['newyork', ['NEW YORK', 'NEW YORK'], bang('New York', 'New York'), ['Tòa nhà Empire State', 'Empire State Building'], 40.75, -73.99, 'America/New_York', 'modern', 0.36],
        ['sanfrancisco', ['SAN FRANCISCO', 'SAN FRANCISCO'], bang('California', 'California'), ['Cầu Cổng Vàng, tháp cao 227 m', 'Golden Gate Bridge, 227 m towers'], 37.82, -122.48, 'America/Los_Angeles', 'low', 0.3],
        ['dallas', ['DALLAS', 'DALLAS'], bang('Texas', 'Texas'), ['Tháp Reunion', 'Reunion Tower'], 32.78, -96.81, 'America/Chicago', 'modern', 0.36],
        ['canaveral', ['CAPE CANAVERAL', 'CAPE CANAVERAL'], bang('Florida', 'Florida'), ['Bãi phóng tên lửa', 'Rocket launch pad'], 28.57, -80.65, 'America/New_York', 'coast', 0.62],
        ['chicago', ['CHICAGO', 'CHICAGO'], bang('Illinois', 'Illinois'), ['Tháp Willis, cao 442 m', 'Willis Tower, 442 m tall'], 41.88, -87.64, 'America/Chicago', 'modern', 0.36],
        ['seattle', ['SEATTLE', 'SEATTLE'], bang('Washington', 'Washington'), ['Tháp Space Needle, cao 184 m', 'Space Needle, 184 m tall'], 47.62, -122.35, 'America/Los_Angeles', 'modern', 0.34],
        ['lasvegas', ['LAS VEGAS', 'LAS VEGAS'], bang('Nevada', 'Nevada'), ['Đại lộ Las Vegas Strip', 'Las Vegas Strip'], 36.12, -115.17, 'America/Los_Angeles', 'desert', 0.72],
        ['grandcanyon', ['GRAND CANYON', 'GRAND CANYON'], bang('Arizona', 'Arizona'), ['Hẻm núi sông Colorado', 'Colorado River canyon'], 36.06, -112.14, 'America/Phoenix', 'none', 1],
        ['washington', ['WASHINGTON', 'WASHINGTON'], ['Thủ đô nước Mỹ', 'Capital of the USA'], ['Điện Capitol', 'US Capitol'], 38.89, -77.01, 'America/New_York', 'park', 0.72],
        ['stlouis', ['ST. LOUIS', 'ST. LOUIS'], bang('Missouri', 'Missouri'), ['Cổng vòm Gateway, cao 192 m', 'Gateway Arch, 192 m tall'], 38.62, -90.18, 'America/Chicago', 'modern', 0.6],
        ['honolulu', ['HONOLULU', 'HONOLULU'], bang('Hawaii', 'Hawaii'), ['Núi lửa Diamond Head', 'Diamond Head'], 21.27, -157.82, 'Pacific/Honolulu', 'coast', 0.6],
        ['toronto', ['TORONTO', 'TORONTO'], ['Canada', 'Canada'], ['Tháp CN, cao 553 m', 'CN Tower, 553 m tall'], 43.64, -79.39, 'America/Toronto', 'modern', 0.34],
        ['mexico', ['MEXICO CITY', 'MEXICO CITY'], ['Mexico', 'Mexico'], ['Thiên thần Độc lập', 'Angel of Independence'], 19.43, -99.17, 'America/Mexico_City', 'low', 0.48],
        ['rio', ['RIO DE JANEIRO', 'RIO DE JANEIRO'], ['Brazil', 'Brazil'], ['Tượng Chúa Cứu Thế', 'Christ the Redeemer'], -22.95, -43.21, 'America/Sao_Paulo', 'tropic', 0.66],
        ['buenos', ['BUENOS AIRES', 'BUENOS AIRES'], ['Argentina', 'Argentina'], ['Tháp Obelisco', 'Obelisco'], -34.6, -58.38, 'America/Argentina/Buenos_Aires', 'paris', 0.4],
        ['capetown', ['CAPE TOWN', 'CAPE TOWN'], ['Nam Phi', 'South Africa'], ['Núi Bàn', 'Table Mountain'], -33.93, 18.42, 'Africa/Johannesburg', 'low', 0.7],
        ['sydney', ['SYDNEY', 'SYDNEY'], ['Úc', 'Australia'], ['Nhà hát Con Sò', 'Sydney Opera House'], -33.86, 151.21, 'Australia/Sydney', 'modern', 0.62],
        ['siemreap', ['SIEM REAP', 'SIEM REAP'], ['Campuchia', 'Cambodia'], ['Đền Angkor Wat', 'Angkor Wat'], 13.41, 103.87, 'Asia/Phnom_Penh', 'tropic', 0.9],
        ['vientiane', ['VIÊNG CHĂN', 'VIENTIANE'], ['Lào', 'Laos'], ['Tháp Thạt Luổng', 'Pha That Luang'], 17.98, 102.63, 'Asia/Vientiane', 'tropic', 0.66],
        ['yangon', ['YANGON', 'YANGON'], ['Myanmar', 'Myanmar'], ['Chùa Vàng Shwedagon', 'Shwedagon Pagoda'], 16.8, 96.15, 'Asia/Yangon', 'tropic', 0.7],
        ['borobudur', ['BOROBUDUR', 'BOROBUDUR'], ['Đảo Java, Indonesia', 'Java, Indonesia'], ['Đền Borobudur', 'Borobudur Temple'], -7.61, 110.2, 'Asia/Jakarta', 'tropic', 0.76],
        ['mayon', ['LEGAZPI', 'LEGAZPI'], ['Philippines', 'Philippines'], ['Núi lửa Mayon', 'Mayon Volcano'], 13.25, 123.69, 'Asia/Manila', 'tropic', 0.72],
        ['everest', ['ĐỈNH EVEREST', 'MOUNT EVEREST'], ['Nepal', 'Nepal'], ['Cao 8.849 m, cao nhất thế giới', 'The highest on Earth, 8,849 m'], 27.99, 86.93, 'Asia/Kathmandu', 'snow', 1],
        ['sigiriya', ['SIGIRIYA', 'SIGIRIYA'], ['Sri Lanka', 'Sri Lanka'], ['Pháo đài trên tảng đá Sư Tử', 'Lion Rock fortress'], 7.96, 80.76, 'Asia/Colombo', 'tropic', 0.56],
        ['samarkand', ['SAMARKAND', 'SAMARKAND'], ['Uzbekistan', 'Uzbekistan'], ['Quảng trường Registan', 'Registan Square'], 39.65, 66.98, 'Asia/Tashkent', 'low', 0.8],
        ['astana', ['ASTANA', 'ASTANA'], ['Kazakhstan', 'Kazakhstan'], ['Tháp Bayterek', 'Bayterek Tower'], 51.13, 71.43, 'Asia/Almaty', 'modern', 0.5],
        ['riyadh', ['RIYADH', 'RIYADH'], ['Ả Rập Xê Út', 'Saudi Arabia'], ['Tháp Kingdom Centre, cao 302 m', 'Kingdom Centre, 302 m tall'], 24.71, 46.67, 'Asia/Riyadh', 'desert', 0.42],
        ['petra', ['PETRA', 'PETRA'], ['Jordan', 'Jordan'], ['Đền tạc vào vách đá Al-Khazneh', 'Al-Khazneh, carved into the cliff'], 30.32, 35.45, 'Asia/Amman', 'sand', 0.86],
        ['reykjavik', ['REYKJAVÍK', 'REYKJAVÍK'], ['Iceland', 'Iceland'], ['Nhà thờ Hallgrímskirkja', 'Hallgrímskirkja'], 64.14, -21.93, 'Atlantic/Reykjavik', 'nordic', 0.56],
        ['borgund', ['BORGUND', 'BORGUND'], ['Na Uy', 'Norway'], ['Nhà thờ gỗ hơn 800 năm tuổi', 'Stave church over 800 years old'], 61.05, 7.81, 'Europe/Oslo', 'park', 0.42],
        ['kinderdijk', ['KINDERDIJK', 'KINDERDIJK'], ['Hà Lan', 'Netherlands'], ['Làng cối xay gió', 'Windmill village'], 51.88, 4.64, 'Europe/Amsterdam', 'polder', 0.3],
        ['lisbon', ['LISBOA', 'LISBON'], ['Bồ Đào Nha', 'Portugal'], ['Tháp Belém', 'Belém Tower'], 38.69, -9.22, 'Europe/Lisbon', 'low', 0.46],
        ['budapest', ['BUDAPEST', 'BUDAPEST'], ['Hungary', 'Hungary'], ['Tòa nhà Quốc hội', 'Hungarian Parliament'], 47.51, 19.05, 'Europe/Budapest', 'paris', 0.7],
        ['kyiv', ['KYIV', 'KYIV'], ['Ukraina', 'Ukraine'], ['Tu viện Thánh Micae mái vàng', "St. Michael's Golden-Domed Monastery"], 50.46, 30.52, 'Europe/Kyiv', 'low', 0.6],
        ['casablanca', ['CASABLANCA', 'CASABLANCA'], ['Maroc', 'Morocco'], ['Thánh đường Hassan II', 'Hassan II Mosque'], 33.61, -7.63, 'Africa/Casablanca', 'medina', 0.66],
        ['djenne', ['DJENNÉ', 'DJENNÉ'], ['Mali', 'Mali'], ['Thánh đường bằng đất bùn', 'Great Mosque, built of mud'], 13.91, -4.56, 'Africa/Bamako', 'sand', 0.66],
        ['kilimanjaro', ['KILIMANJARO', 'KILIMANJARO'], ['Tanzania', 'Tanzania'], ['Núi cao nhất châu Phi, 5.895 m', 'Highest in Africa, 5,895 m'], -3.07, 37.35, 'Africa/Dar_es_Salaam', 'savanna', 1],
        ['morondava', ['MORONDAVA', 'MORONDAVA'], ['Madagascar', 'Madagascar'], ['Đại lộ cây bao báp', 'Avenue of the Baobabs'], -20.25, 44.42, 'Indian/Antananarivo', 'savanna', 1],
        ['machupicchu', ['MACHU PICCHU', 'MACHU PICCHU'], ['Peru', 'Peru'], ['Thành cổ của người Inca', 'Lost city of the Incas'], -13.16, -72.54, 'America/Lima', 'park', 1],
        ['easter', ['ĐẢO PHỤC SINH', 'EASTER ISLAND'], ['Chile', 'Chile'], ['Tượng đá Moai', 'Moai statues'], -27.13, -109.28, 'Pacific/Easter', 'coast', 1],
        ['havana', ['LA HABANA', 'HAVANA'], ['Cuba', 'Cuba'], ['Hải đăng và pháo đài El Morro', 'El Morro lighthouse and castle'], 23.15, -82.36, 'America/Havana', 'colonial', 0.3],
        ['auckland', ['AUCKLAND', 'AUCKLAND'], ['New Zealand', 'New Zealand'], ['Tháp Sky Tower, cao 328 m', 'Sky Tower, 328 m tall'], -36.85, 174.76, 'Pacific/Auckland', 'modern', 0.34]
    ].map(([id, name, land, sight, lat, lon, zone, style, clear]) => ({ id, name, land, sight, lat, lon, zone, style, clear }));

    const STONE = [214, 200, 170], WHITE = [238, 236, 230], GLASS = [120, 150, 180], STEEL = [170, 180, 192], RED = [198, 62, 44], GOLD = [232, 184, 74], GREEN = [70, 118, 66], ROOF = [168, 84, 56], DARK = [70, 78, 90];
    const SLATE = [92, 104, 122], TILE = [178, 92, 58], WATER = [46, 108, 150], LAWN = [96, 146, 78], PAVE = [176, 168, 152];
    const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CORNERS = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
    const mix = (a, b, k) => a + (b - a) * k, clamp01 = v => Math.max(0, Math.min(1, v));
    const around = (n, r, make, turn = 0) => { for (let i = 0; i < n; i++) { const a = turn + i / n * TAU; make(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
    const disc = (x, y, r, n = 22) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);
    const rect = (x, y, w, d) => [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]];

    /* Bộ khối hình. Mỗi khối là một nhóm mặt phẳng lồi; tier là lớp vẽ (lớp cao vẽ sau).
       Mặt có rows, cols thì vẽ thêm chi tiết theo kind: win (cửa sổ, mặc định khi có glow), line (đường ngang), arch (cửa vòm), x (khung sắt chéo),
       tile (mái ngói), pier (gờ dọc), brick (gạch), rail (lan can), clock (mặt đồng hồ), sun (cửa tròn có tia). glow: sáng đèn ban đêm. trim: màu của chi tiết. */
    function kit(parts) {
        const part = (faces, x, y, z, o) => {
            let lo = [9, 9, 9], hi = [-9, -9, -9];
            for (const f of faces) for (const p of f.pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
            parts.push({ faces, x: o.gx ?? x, y: o.gy ?? y, z, tier: o.tier || 0, size: Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), ghost: o.ghost });
        };
        const face = (pts, color, o = {}) => {
            const [a, b] = pts, c = pts[2] || b, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
            return { pts, n: n.map(q => q / l), color, rows: o.rows || 0, cols: o.cols || 0, both: o.both, glow: o.glow, kind: o.kind || (o.glow ? 'win' : 'line'), trim: o.trim, seed: (parts.length * 7 + pts[0][0] * 31 + pts[0][1] * 17) % 97 };
        };
        const K = {
            face,
            add: (faces, x, y, z, o = {}) => part(faces, x, y, z, o),
            // Khối n cạnh thon dần. sx, sy bóp dẹt; yaw xoay cả khối; star thụt các góc lẻ vào; alt là màu xen kẽ
            cone(n, x, y, r0, r1, z0, z1, color, o = {}) {
                const turn = o.rot ?? (n === 4 ? Math.PI / 4 : 0), sx = o.sx || 1, sy = o.sy || 1, dx = o.dx || 0, dy = o.dy || 0, cw = Math.cos(o.yaw || 0), sw = Math.sin(o.yaw || 0), faces = [];
                const ring = (r, z, i, mx, my) => { const a = turn + i / n * TAU, q = r * (o.star && i % 2 ? 1 - o.star : 1), u = Math.cos(a) * q * sx, v = Math.sin(a) * q * sy; return [x + mx + u * cw - v * sw, y + my + u * sw + v * cw, z]; };
                for (let i = 0; i < n; i++) {
                    const p = [ring(r0, z0, i, 0, 0), ring(r0, z0, i + 1, 0, 0)];
                    if (r1 > 0.001) p.push(ring(r1, z1, i + 1, dx, dy));
                    p.push(ring(Math.max(0, r1), z1, i, dx, dy));
                    faces.push(face(p, o.alt && (i + (o.shift || 0)) % 2 ? o.alt : color, o));
                }
                if (r1 > 0.001 && !o.open) { const top = face(Array.from({ length: n }, (_, i) => ring(r1, z1, i, dx, dy)), o.top || color); top.n = [0, 0, 1]; faces.push(top); }
                part(faces, x, y, z0, o);
            },
            // Hộp chữ nhật w (đông tây) x d (bắc nam); taper là tỉ lệ mặt trên
            box(x, y, w, d, z0, z1, color, o = {}) { K.cone(4, x, y, S2, S2 * (o.taper ?? 1), z0, z1, color, { ...o, sx: w, sy: d, rot: Math.PI / 4 }); },
            // Vòm: chồng nhiều khối thon theo đường viền [bán kính, độ cao]
            dome(x, y, r, z, h, color, o = {}) {
                const line = o.line || [[1, 0], [0.95, 0.3], [0.8, 0.6], [0.5, 0.87], [0, 1]], n = o.n || 12;
                for (let i = 0; i < line.length - 1; i++) K.cone(n, x, y, r * line[i][0], r * line[i + 1][0], z + h * line[i][1], z + h * line[i + 1][1], o.stripe && i % 2 ? o.stripe : color, { ...o, shift: o.twist ? i : 0 });
            },
            // Mái dốc hai bên, sống mái chạy theo hướng đông tây (ns: bắc nam)
            gable(x, y, w, d, z0, z1, color, o = {}) {
                const at = (u, v, z) => o.ns ? [x - v, y + u, z] : [x + u, y + v, z], a = at(-w / 2, -d / 2, z0), b = at(w / 2, -d / 2, z0), c = at(w / 2, d / 2, z0), e = at(-w / 2, d / 2, z0), p = at(-w / 2, 0, z1), q = at(w / 2, 0, z1);
                part([face([a, b, q, p], color, o), face([c, e, p, q], color, o), face([b, c, q], o.end || color), face([e, a, p], o.end || color)], x, y, z0, o);
            },
            // Mái đình chùa: bốn mái dốc, góc cong vút lên (lift)
            eave(x, y, w, d, z0, z1, w1, d1, color, o = {}) {
                const faces = [], lift = o.lift ?? 0.05, tile = { kind: 'tile', rows: 1, cols: 7, ...o };
                for (const [ax, ay, L, D, l, k] of [[1, 0, w, d, w1, d1], [0, 1, d, w, d1, w1], [-1, 0, w, d, w1, d1], [0, -1, d, w, d1, w1]]) {
                    const at = (u, v, z) => [x + ax * u + ay * v, y + ay * u - ax * v, z];       // u dọc theo mép mái, v ra ngoài
                    const c1 = at(-L / 2, D / 2, z0 + lift), m = at(0, D / 2 * 0.95, z0), c2 = at(L / 2, D / 2, z0 + lift), t1 = at(-l / 2, k / 2, z1), tm = at(0, k / 2, z1), t2 = at(l / 2, k / 2, z1);
                    faces.push(face([c1, m, tm, t1], color, tile), face([m, c2, t2, tm], color, tile));
                }
                part(faces, x, y, z0, o);
            },
            wire: (pts, color, w = 0.008, o = {}) => part([{ pts, color, wire: w, n: [0, 0, 1], glow: o.glow }], o.gx ?? (pts[0][0] + pts[pts.length - 1][0]) / 2, o.gy ?? (pts[0][1] + pts[pts.length - 1][1]) / 2, pts[0][2], o),
            // Vòng đu quay đứng, mặt quay về hướng bắc nam
            wheel(x, y, r, z, color, cabin) {
                const n = 24, p = (i, q) => [x + Math.cos(i / n * TAU) * r * q, y, z + Math.sin(i / n * TAU) * r * q];
                for (let i = 0; i < 12; i++) K.wire([p(i * 2, 0), p(i * 2, 0.95)], color, 0.004, { gx: x, gy: y });
                K.add(Array.from({ length: n }, (_, i) => face([p(i, 0.93), p(i + 1, 0.93), p(i + 1, 1), p(i, 1)], color, { both: true, glow: 2 })), x, y, z, { tier: 1 });
                around(12, 1, (a, b) => K.box(x + a * r * 1.04, y, 0.03, 0.03, z + b * r * 1.04 - 0.015, z + b * r * 1.04 + 0.015, cabin, { gx: x, gy: y, tier: 1, glow: 2 }));
                for (const s of [-1, 1]) for (const q of [-1, 1]) K.wire([[x, y, z], [x + s * r * 0.55, y + q * 0.09, 0]], color, 0.016, { gx: x, gy: y + q * 0.05, tier: q > 0 ? 0 : 1 });
            },
            pine(x, y, s = 1) { K.cone(5, x, y, 0.012 * s, 0.012 * s, 0, 0.05 * s, [96, 74, 52]); K.cone(7, x, y, 0.055 * s, 0.012, 0.04 * s, 0.15 * s, GREEN, { tier: 1 }); K.cone(7, x, y, 0.038 * s, 0, 0.11 * s, 0.23 * s, [82, 132, 76], { tier: 1, rot: 0.4 }); },
            round(x, y, s = 1, color = [92, 136, 70]) { K.cone(5, x, y, 0.012 * s, 0.01 * s, 0, 0.07 * s, [104, 80, 56]); K.dome(x, y, 0.055 * s, 0.05 * s, 0.11 * s, color, { n: 7, tier: 1, line: [[0.55, 0], [1, 0.35], [0.8, 0.75], [0, 1]] }); },
            palm(x, y, s = 1) {
                const h = 0.2 * s, bend = 0.02 * s;
                K.cone(5, x, y, 0.012 * s, 0.007 * s, 0, h, [142, 116, 84], { dx: bend });
                K.add(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, r = 0.085 * s, q = [Math.cos(a), Math.sin(a)], o = [x + bend, y, h]; return face([o, [o[0] + q[0] * r * 0.55 - q[1] * 0.016 * s, o[1] + q[1] * r * 0.55 + q[0] * 0.016 * s, h + 0.018 * s], [o[0] + q[0] * r, o[1] + q[1] * r, h - 0.028 * s], [o[0] + q[0] * r * 0.55 + q[1] * 0.016 * s, o[1] + q[1] * r * 0.55 - q[0] * 0.016 * s, h + 0.012 * s]], i % 2 ? [82, 138, 64] : [98, 152, 74], { both: true }); }), x, y, h, { tier: 1 });
            },
            boat(x, y, yaw = 0, s = 1) { K.cone(6, x, y, 0.05 * s, 0.062 * s, 0.002, 0.022 * s, [236, 236, 232], { sx: 1.3, sy: 0.42, yaw }); K.box(x, y, 0.045 * s, 0.026 * s, 0.022 * s, 0.045 * s, [206, 214, 222], { yaw, tier: 1 }); },
            // Hàng cột tròn có đế và đầu cột
            pillar(x, y, r, z0, z1, color, o = {}) { K.cone(8, x, y, r, r * 0.84, z0, z1 - 0.02, color, { ...o, kind: 'pier', rows: 1, cols: 1 }); K.box(x, y, r * 2.5, r * 2.5, z1 - 0.022, z1, color, { ...o, gx: o.gx ?? x, gy: o.gy ?? y }); }
        };
        return K;
    }
    const ONION = [[0.62, 0], [0.98, 0.18], [1, 0.36], [0.72, 0.58], [0.3, 0.76], [0.08, 0.9], [0, 1]], BUD = [[0.86, 0], [1, 0.2], [0.95, 0.42], [0.68, 0.68], [0.24, 0.88], [0, 1]];

    // K: công trình chính. add(x, y, hàm, bán kính): thêm một khối riêng đứng ở chỗ khác. Khối nào ở gần mắt hơn thì vẽ sau
    const BUILD = {
        hanoi(K, add) {
            const W = [240, 234, 222], wood = [176, 44, 34];
            K.box(0, 0, 0.82, 0.82, 0, 0.05, [164, 150, 130], { kind: 'brick', rows: 1, cols: 10 }); K.box(0, 0, 0.72, 0.72, 0.05, 0.1, [178, 112, 84], { kind: 'brick', rows: 2, cols: 12, tier: 1 });
            for (const [i, j] of CORNERS) { K.box(i * 0.22, j * 0.22, 0.13, 0.13, 0.1, 0.14, W, { tier: 2 }); K.box(i * 0.22, j * 0.22, 0.105, 0.105, 0.14, 0.6, W, { tier: 2, kind: 'pier', rows: 1, cols: 3 }); K.box(i * 0.22, j * 0.22, 0.14, 0.14, 0.6, 0.63, W, { tier: 2 }); }
            K.box(0, 0, 0.62, 0.62, 0.63, 0.67, [146, 38, 30], { tier: 3 }); K.box(0, 0, 0.66, 0.66, 0.67, 0.69, GOLD, { tier: 3 });
            K.box(0, 0, 0.46, 0.46, 0.69, 1.02, wood, { tier: 4, kind: 'sun', rows: 1, cols: 1, glow: 1, trim: GOLD });
            for (const [w, d, x, y] of [[0.62, 0.015, 0, -0.3], [0.62, 0.015, 0, 0.3], [0.015, 0.62, -0.3, 0], [0.015, 0.62, 0.3, 0]]) K.box(x, y, w, d, 0.69, 0.76, [196, 58, 42], { tier: y > 0 || x > 0 ? 5 : 5, kind: 'rail', rows: 1, cols: 12 });
            K.eave(0, 0, 0.82, 0.82, 0.985, 1.14, 0.42, 0.42, TILE, { tier: 6, lift: 0.07 }); K.box(0, 0, 0.36, 0.36, 1.13, 1.21, wood, { tier: 7, kind: 'pier', rows: 1, cols: 5, trim: GOLD });
            K.eave(0, 0, 0.64, 0.64, 1.19, 1.38, 0.26, 0.05, TILE, { tier: 8, lift: 0.06 }); K.box(0, 0, 0.28, 0.035, 1.37, 1.41, [190, 116, 78], { tier: 9 });
            for (const s of [-1, 1]) K.cone(5, s * 0.13, 0, 0.024, 0, 1.41, 1.49, GOLD, { tier: 9, dx: -s * 0.03 }); K.dome(0, 0, 0.03, 1.41, 0.07, GOLD, { tier: 9, n: 7 });
            for (let i = 0; i < 3; i++) add(0, -0.44 - i * 0.03, K => K.box(0, -0.43 - i * 0.03, 0.26, 0.04, 0, 0.07 - i * 0.022, [186, 176, 158]), 0.05);
            for (const s of [-1, 1]) { add(s * 0.26, -0.72, K => K.box(s * 0.26, -0.72, 0.03, 0.34, 0, 0.05, [190, 128, 96], { kind: 'brick', rows: 1, cols: 8 }), 0.12); add(s * 0.62, 0, K => { K.box(s * 0.62, 0, 0.16, 0.3, 0, 0.12, [222, 196, 150], { kind: 'pier', rows: 1, cols: 5 }); K.eave(s * 0.62, 0, 0.24, 0.38, 0.12, 0.2, 0.03, 0.28, TILE, { tier: 1, lift: 0.025, cols: 5 }); }, 0.2); }
        },
        saigon(K, add) {
            const bars = [[0, 0, 1.8], [1, 0, 1.52], [-1, 0, 1.44], [0, 1, 1.34], [0, -1, 1.24], [1, 1, 1.07], [-1, -1, 0.96], [1, -1, 0.84], [-1, 1, 1.16], [2, 0, 0.6], [-2, 0, 0.5], [0, 2, 0.66], [0, -2, 0.44]];
            for (const [i, j, z] of bars) {
                const x = i * 0.098, y = j * 0.098, tone = i && j ? [104, 136, 168] : Math.abs(i) + Math.abs(j) > 1 ? [118, 148, 176] : [136, 170, 200];
                K.box(x, y, 0.094, 0.094, 0.06, z, tone, { rows: Math.round(z * 20), cols: 3, glow: 1, top: [92, 104, 118] }); K.box(x, y, 0.07, 0.07, z, z + 0.025, [198, 208, 216], { tier: 1, gx: x, gy: y });
            }
            K.box(0, 0, 0.62, 0.62, 0, 0.06, [206, 200, 188], { rows: 1, cols: 12, glow: 1, tier: -1 });
            K.cone(6, 0, 0, 0.03, 0.016, 1.825, 1.98, STEEL, { tier: 2 }); K.cone(5, 0, 0, 0.012, 0, 1.98, 2.18, [226, 232, 238], { tier: 2 });
            add(-0.52, 0.42, K => {         // tháp Bitexco có sân đỗ trực thăng
                const x = -0.52, y = 0.42; [[0.075, 0.09, 0, 0.3], [0.09, 0.08, 0.3, 0.6], [0.08, 0.035, 0.6, 0.86]].forEach(([a, b, p, q], i) => K.cone(10, x, y, a, b, p, q, [96, 138, 172], { rows: 5, cols: 1, glow: 1, sy: 0.75, tier: i })); K.cone(12, x + 0.09, y, 0.05, 0.055, 0.58, 0.6, WHITE, { tier: 3 }); K.cone(5, x, y, 0.01, 0, 0.86, 0.98, STEEL, { tier: 3 });
            }, 0.14);
            add(0.62, -0.5, K => K.boat(0.62, -0.5, 0.9), 0.06); add(0.36, -0.72, K => K.boat(0.36, -0.72, 0.7, 0.8), 0.06);
        },
        bangkok(K, add) {
            const cream = [226, 218, 200], band = [150, 168, 158], rose = [206, 150, 130];
            const prang = (K, x, y, s, top) => {
                let z = 0; const n = 9;
                for (let i = 0; i < n; i++) { const w = s * (1 - i * 0.083), h = s * (0.09 + i * 0.012), c = i % 3 === 1 ? band : i % 3 === 2 ? rose : cream; K.box(x, y, w, w * 0.66, z, z + h, c, { tier: i, kind: 'pier', rows: 1, cols: 9, taper: 0.95 }); K.box(x, y, w * 0.66, w, z, z + h, c, { tier: i, kind: 'pier', rows: 1, cols: 9, taper: 0.95 }); z += h; }
                K.cone(12, x, y, s * 0.19, s * 0.17, z, z + s * 0.16, cream, { tier: n, star: 0.14, kind: 'arch', rows: 1, cols: 1 });
                K.dome(x, y, s * 0.17, z + s * 0.16, top, [208, 196, 164], { tier: n + 1, n: 12, star: 0.16, alt: band, line: [[0.9, 0], [1, 0.12], [0.94, 0.4], [0.7, 0.68], [0.34, 0.86], [0, 1]] });
                K.cone(5, x, y, s * 0.02, 0, z + s * 0.16 + top, z + s * 0.28 + top, GOLD, { tier: n + 2 });
            };
            prang(K, 0, 0, 0.78, 0.44);
            for (const [i, j] of CORNERS) add(i * 0.47, j * 0.47, K => prang(K, i * 0.47, j * 0.47, 0.2, 0.16), 0.12, 2);
            for (const [x, y] of [[0.56, 0], [-0.56, 0], [0, 0.56]]) add(x, y, K => { K.box(x, y, 0.15, 0.15, 0, 0.12, WHITE, { kind: 'arch', rows: 1, cols: 2 }); K.eave(x, y, 0.22, 0.22, 0.12, 0.22, 0.03, 0.03, [198, 96, 52], { tier: 1, lift: 0.03, cols: 4, trim: [80, 130, 84] }); K.cone(5, x, y, 0.01, 0, 0.22, 0.34, GOLD, { tier: 2 }); }, 0.12, 2);
            add(0.28, -0.86, K => K.boat(0.28, -0.86, 0, 1.1), 0.06); add(-0.4, -0.84, K => K.boat(-0.4, -0.84, 0.1, 0.8), 0.06);
        },
        kl(K, add) {
            const tower = s => K => {
                const x = s * 0.25, c = [172, 188, 202], o = { cols: 1, glow: 1, star: 0.11 };
                K.box(x, 0, 0.42, 0.44, 0, 0.09, [196, 190, 180], { rows: 1, cols: 8, glow: 1 });
                [[0.17, 0.17, 0.09, 0.84, 15], [0.152, 0.148, 0.84, 1.08, 5], [0.128, 0.122, 1.08, 1.26, 4], [0.1, 0.092, 1.26, 1.4, 3], [0.07, 0.05, 1.4, 1.5, 2]].forEach(([a, b, z0, z1, rows], i) => { K.cone(16, x, 0, a, b, z0, z1, i % 2 ? [186, 202, 214] : c, { ...o, rows, tier: i + 1 }); K.cone(16, x, 0, a * 1.05, a * 1.05, z1 - 0.012, z1 + 0.004, [222, 230, 236], { tier: i + 1, star: 0.11 }); });
                K.cone(8, x, 0, 0.034, 0.014, 1.5, 1.62, STEEL, { tier: 7 }); K.dome(x, 0, 0.024, 1.62, 0.05, [226, 232, 238], { tier: 7, n: 8, line: [[0.5, 0], [1, 0.5], [0, 1]] }); K.cone(5, x, 0, 0.011, 0, 1.66, 1.9, STEEL, { tier: 7 });
                K.cone(12, x + s * 0.2, 0.05, 0.07, 0.066, 0.09, 0.78, [160, 178, 194], { rows: 13, cols: 1, glow: 1, tier: 1 });
            };
            tower(-1)(K); add(0.25, 0, tower(1), 0.2, true);
            add(0, 0.0, K => { K.box(0, 0, 0.2, 0.05, 0.7, 0.735, [216, 224, 230]); K.box(0, 0, 0.2, 0.05, 0.745, 0.78, [216, 224, 230], { rows: 1, cols: 6, glow: 1 }); for (const s of [-1, 1]) K.wire([[0, 0, 0.7], [s * 0.1, 0, 0.5]], STEEL, 0.014); }, 0.05, true);
            for (let i = 0; i < 6; i++) add(-0.2 + i * 0.08, -0.5, K => K.cone(5, -0.2 + i * 0.08, -0.5, 0.008, 0.002, 0, 0.1 + 0.05 * Math.sin(i * 1.3), [206, 232, 246], { ghost: true }), 0.03);
        },
        singapore(K, add) {
            const block = i => K => {
                const x = i * 0.36, c = [204, 214, 222];
                K.box(x, 0.075, 0.18, 0.1, 0, 0.98, c, { rows: 14, cols: 4, glow: 1 }); K.box(x, -0.14, 0.18, 0.09, 0, 0.98, [188, 202, 214], { rows: 14, cols: 4, glow: 1, dy: 0.13, tier: 1, gy: -0.06 });
                K.box(x, -0.02, 0.17, 0.12, 0, 0.14, [120, 156, 182], { tier: 0, rows: 2, cols: 4, glow: 1 });
            };
            block(0)(K); for (const s of [-1, 1]) add(s * 0.36, 0, block(s), 0.12, true);
            add(0, 0.001, K => {          // công viên hình con tàu trên nóc
                const hull = (w, d, z) => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; return [Math.cos(a) * w + 0.03, Math.sin(a) * d + 0.02 - 0.04 * Math.cos(a) ** 2, z]; });
                const lo = hull(0.6, 0.09, 0.98), hi = hull(0.71, 0.135, 1.06), red = [232, 234, 236];
                K.add([...lo.map((p, i) => K.face([p, lo[(i + 1) % 24], hi[(i + 1) % 24], hi[i]], red)), K.face(hi, [198, 186, 160])], 0, 0, 0.98, { tier: 5 });
                K.box(-0.02, -0.06, 0.62, 0.045, 1.06, 1.068, [64, 176, 220], { tier: 6, glow: 2 }); K.box(0.52, 0, 0.1, 0.12, 1.06, 1.1, WHITE, { tier: 6 });
                for (let i = 0; i < 9; i++) K.dome(-0.5 + i * 0.12, 0.06, 0.03, 1.06, 0.06, [84, 142, 78], { n: 6, tier: 6 });
            }, 0.1, true);
            add(-0.5, -0.42, K => { around(10, 1, (a, b, t, i) => { const x = -0.5, y = -0.42, r = 0.06, R = 0.16, h = 0.1 + 0.07 * Math.abs(Math.sin(i * 1.1 + 0.4)), w = 0.2; K.add([K.face([[x + a * r - b * r * w, y + b * r + a * r * w, 0], [x + a * r + b * r * w, y + b * r - a * r * w, 0], [x + a * R + b * R * w * 0.7, y + b * R - a * R * w * 0.7, h], [x + a * R - b * R * w * 0.7, y + b * R + a * R * w * 0.7, h]], WHITE, { both: true })], x + a * 0.08, y + b * 0.08, 0); }); }, 0.17);
            for (const [x, y] of [[0.44, 0.46], [0.6, 0.36], [0.28, 0.54]]) add(x, y, K => { K.cone(8, x, y, 0.022, 0.03, 0, 0.24, [132, 92, 128], { kind: 'x', rows: 5, cols: 1, trim: [212, 170, 206] }); K.cone(12, x, y, 0.03, 0.1, 0.24, 0.31, [150, 104, 146], { kind: 'pier', rows: 1, cols: 2, trim: [226, 190, 222], top: [116, 160, 100], glow: 2, tier: 1 }); }, 0.1);
            add(0.1, -0.7, K => K.boat(0.1, -0.7, 0.3), 0.06); add(0.45, -0.62, K => K.boat(0.45, -0.62, -0.5, 0.8), 0.06);
        },
        beijing(K) {
            const blue = [38, 72, 140], rim = [222, 178, 84];
            [[0.64, 0, 0.08], [0.54, 0.08, 0.16], [0.44, 0.16, 0.24]].forEach(([r, a, b], i) => { K.cone(28, 0, 0, r, r * 0.985, a, b, WHITE, { tier: i, kind: 'pier', rows: 1, cols: 2 }); K.cone(28, 0, 0, r * 0.985, r * 0.985, b, b + 0.035, [248, 246, 240], { tier: i, kind: 'rail', rows: 1, cols: 3, top: [214, 208, 196] }); });
            for (const [x, y] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) for (let i = 0; i < 6; i++) K.box(x * (0.68 - i * 0.045), y * (0.68 - i * 0.045), x ? 0.05 : 0.15, x ? 0.15 : 0.05, 0, 0.04 + i * 0.044, [226, 222, 212], { tier: 3, gx: x * 0.6, gy: y * 0.6 });
            K.cone(20, 0, 0, 0.23, 0.23, 0.27, 0.56, [150, 44, 34], { tier: 4, kind: 'x', rows: 2, cols: 1, trim: [226, 170, 84] });
            around(12, 0.265, (x, y) => K.cone(7, x, y, 0.018, 0.017, 0.27, 0.56, RED, { tier: 5 }), 0.13);
            const roof = (r0, r1, z0, z1, t) => { K.cone(24, 0, 0, r0 * 1.01, r0 * 1.01, z0 - 0.022, z0, [44, 118, 96], { tier: t, kind: 'pier', rows: 1, cols: 1, trim: rim }); K.cone(24, 0, 0, r0 * 1.03, r0 * 0.72, z0, mix(z0, z1, 0.38), blue, { tier: t, kind: 'tile', rows: 1, cols: 3, trim: [92, 132, 200] }); K.cone(24, 0, 0, r0 * 0.72, r1, mix(z0, z1, 0.38), z1, [44, 82, 154], { tier: t, kind: 'tile', rows: 1, cols: 2, trim: [92, 132, 200] }); };
            roof(0.39, 0.22, 0.56, 0.72, 6); K.cone(20, 0, 0, 0.21, 0.21, 0.72, 0.81, [158, 46, 36], { tier: 7, kind: 'pier', rows: 1, cols: 2, trim: rim }); roof(0.32, 0.175, 0.81, 0.96, 8); K.cone(20, 0, 0, 0.165, 0.165, 0.96, 1.04, [158, 46, 36], { tier: 9, kind: 'pier', rows: 1, cols: 2, trim: rim }); roof(0.265, 0.03, 1.04, 1.32, 10);
            K.cone(10, 0, 0, 0.045, 0.03, 1.32, 1.36, GOLD, { tier: 11 }); K.dome(0, 0, 0.045, 1.36, 0.1, GOLD, { n: 10, tier: 11, line: [[0.6, 0], [1, 0.4], [0.7, 0.75], [0, 1]] });
        },
        seoul(K, add) {
            K.cone(18, 0, 0, 0.54, 0.4, 0, 0.13, [70, 112, 60], { star: 0.08 }); K.cone(18, 0, 0, 0.4, 0.26, 0.13, 0.25, [80, 124, 68], { star: 0.08, tier: 1 }); K.cone(16, 0, 0, 0.26, 0.17, 0.25, 0.33, [92, 134, 76], { tier: 2, star: 0.06 });
            around(34, 1, (a, b, t, i) => { const r = 0.24 + (i * 0.618 % 1) * 0.25, z = r > 0.4 ? 0.13 * (0.54 - r) / 0.14 : 0.13 + 0.12 * (0.4 - r) / 0.14; K.cone(6, a * r, b * r, 0.034, 0, z, z + 0.11, i % 3 ? [58, 104, 58] : [112, 142, 66], { tier: 3 }); }, 0.2);
            K.cone(14, 0, 0, 0.13, 0.13, 0.33, 0.41, [206, 212, 216], { tier: 4, rows: 1, cols: 1, glow: 1 }); K.cone(14, 0, 0, 0.15, 0.15, 0.41, 0.425, WHITE, { tier: 4 });
            K.cone(12, 0, 0, 0.062, 0.048, 0.425, 1.0, [232, 232, 228], { tier: 5, kind: 'pier', rows: 1, cols: 1 });
            [[0.05, 0.12, 1, 1.05], [0.15, 0.15, 1.05, 1.1], [0.165, 0.165, 1.115, 1.17], [0.15, 0.15, 1.185, 1.235], [0.12, 0.05, 1.24, 1.3]].forEach(([a, b, p, q], i) => K.cone(20, 0, 0, a, b, p, q, i % 4 ? [84, 118, 150] : [228, 230, 230], { tier: 6 + i, ...(i % 4 ? { rows: 1, cols: 2, glow: 1, top: WHITE } : {}) }));
            for (let i = 0; i < 7; i++) K.cone(6, 0, 0, 0.032 - i * 0.0038, 0.029 - i * 0.0038, 1.3 + i * 0.095, 1.395 + i * 0.095, i % 2 ? RED : WHITE, { tier: 12 + i });
            add(0, -0.74, K => {          // cổng thành cổ dưới chân núi
                K.box(0, -0.74, 0.34, 0.12, 0, 0.1, [196, 188, 170], { kind: 'arch', rows: 1, cols: 3 }); K.box(0, -0.74, 0.26, 0.09, 0.1, 0.16, [160, 60, 48], { tier: 1, kind: 'pier', rows: 1, cols: 7, trim: [64, 132, 108] }); K.eave(0, -0.74, 0.36, 0.18, 0.16, 0.21, 0.24, 0.08, SLATE, { tier: 2, lift: 0.025, cols: 9 }); K.box(0, -0.74, 0.2, 0.07, 0.2, 0.24, [160, 60, 48], { tier: 3 }); K.eave(0, -0.74, 0.3, 0.15, 0.235, 0.3, 0.2, 0.01, SLATE, { tier: 4, lift: 0.025, cols: 8 });
            }, 0.2, 2);
        },
        tokyo(K, add) { tower(K, [218, 74, 40], [236, 232, 224], true); K.box(0, 0, 0.44, 0.44, 0, 0.12, [214, 208, 198], { rows: 2, cols: 8, glow: 1, tier: -1 }); add(-0.58, 0.44, K => { const x = -0.58, y = 0.44; K.box(x, y, 0.2, 0.16, 0, 0.05, STONE); K.box(x, y, 0.15, 0.11, 0.05, 0.14, [176, 54, 42], { tier: 1, kind: 'pier', rows: 1, cols: 6 }); K.eave(x, y, 0.26, 0.21, 0.14, 0.26, 0.14, 0.02, [84, 96, 104], { tier: 2, lift: 0.03, cols: 7 }); }, 0.17); },
        paris(K, add) { tower(K, [150, 110, 74], [168, 126, 86], false); for (const [x, y] of [[-0.14, 0.62], [0.14, 0.62]]) add(x, y, K => K.cone(6, x, y, 0.01, 0.003, 0, 0.12, [212, 234, 246], { ghost: true }), 0.05); add(0.34, 0.8, K => K.boat(0.34, 0.8, 0, 1.2), 0.06); add(-0.3, 0.83, K => K.boat(-0.3, 0.83, 0), 0.06); },
        agra(K, add) {
            const M = [244, 241, 234], inlay = [120, 128, 130];
            K.box(0, 0, 1.12, 1.12, 0, 0.09, [232, 226, 214], { kind: 'arch', rows: 1, cols: 16, tier: -1 });
            const body = Array.from({ length: 8 }, (_, i) => { const a = 0.37, b = 0.235; return [[b, -a], [a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b], [-b, -a]][i]; });
            K.add([...body.map((p, i) => { const q = body[(i + 1) % 8], wide = i % 2 === 1 || Math.abs(p[0] + q[0]) < 0.01 || Math.abs(p[1] + q[1]) < 0.01; return K.face([[...p, 0.09], [...q, 0.09], [...q, 0.47], [...p, 0.47]], M, { kind: 'arch', rows: wide ? 1 : 2, cols: 1, trim: inlay, glow: 1 }); }), K.face(body.map(p => [...p, 0.47]), M)], 0, 0, 0.09, { tier: 1 });
            for (const [w, d, x, y] of [[0.27, 0.03, 0, -0.372], [0.27, 0.03, 0, 0.372], [0.03, 0.27, -0.372, 0], [0.03, 0.27, 0.372, 0]]) { K.box(x, y, w, d, 0.09, 0.54, M, { tier: 1, kind: 'arch', rows: 1, cols: 1, glow: 1, gx: x * 1.3, gy: y * 1.3 }); for (const s of [-1, 1]) { const px = x + (w > d ? s * w / 2 : 0), py = y + (d > w ? s * d / 2 : 0); K.cone(6, px, py, 0.014, 0.012, 0.09, 0.6, M, { tier: 1, gx: x * 1.32, gy: y * 1.32 }); K.dome(px, py, 0.018, 0.6, 0.04, GOLD, { tier: 1, n: 6, gx: x * 1.32, gy: y * 1.32 }); } }
            K.cone(20, 0, 0, 0.18, 0.18, 0.47, 0.6, M, { tier: 3, kind: 'pier', rows: 1, cols: 1, trim: inlay }); K.dome(0, 0, 0.225, 0.6, 0.42, [248, 246, 240], { tier: 4, n: 20, line: BUD }); K.dome(0, 0, 0.05, 0.98, 0.05, [212, 190, 140], { tier: 5, n: 10 }); K.cone(6, 0, 0, 0.013, 0, 1.02, 1.17, GOLD, { tier: 5 });
            for (const [i, j] of CORNERS) {
                const x = i * 0.225, y = j * 0.225; around(6, 0.06, (a, b) => K.cone(5, x + a, y + b, 0.008, 0.008, 0.47, 0.57, M, { tier: 2 + (0), gx: x + a, gy: y + b })); K.cone(10, x, y, 0.085, 0.08, 0.57, 0.585, M, { tier: 3 }); K.dome(x, y, 0.072, 0.585, 0.12, M, { tier: 3, n: 10, line: BUD }); K.cone(5, x, y, 0.006, 0, 0.7, 0.75, GOLD, { tier: 3 });
                add(i * 0.5, j * 0.5, K => { const x = i * 0.5, y = j * 0.5; [0.09, 0.29, 0.5].forEach((z, k) => { const r = 0.044 - k * 0.004; K.cone(10, x, y, r, r - 0.003, z, z + 0.2, M, { tier: k * 2, rows: 3 }); K.cone(10, x, y, r + 0.016, r + 0.02, z + 0.185, z + 0.205, M, { tier: k * 2 + 1 }); }); K.dome(x, y, 0.04, 0.71, 0.08, M, { n: 10, tier: 8, line: BUD }); K.cone(5, x, y, 0.005, 0, 0.78, 0.83, GOLD, { tier: 8 }); }, 0.06, true);
            }
            for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(s * 0.13, -0.64 - i * 0.08, K => K.cone(7, s * 0.13, -0.64 - i * 0.08, 0.022, 0, 0, 0.13, [56, 104, 62]), 0.04);
        },
        dubai(K, add) {
            const c = [168, 190, 208];
            K.cone(3, 0, 0, 0.36, 0.34, 0, 0.06, [206, 196, 180], { rot: 0.5, rows: 1, cols: 10, glow: 1, tier: -1 });
            for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; for (let s = 0; s < 6; s++) { const l = 0.27 - s * 0.042, z = [0.34, 0.56, 0.78, 0.98, 1.16, 1.32][s] - i * 0.07, r = 0.062 - s * 0.002, x = Math.cos(a) * l, y = Math.sin(a) * l; K.cone(8, x, y, r, r, 0.05, z, c.map(v => v - 14 + s * 5), { rows: Math.round(z * 17), cols: 1, glow: 1, kind: 'win' }); K.cone(8, x, y, r * 0.7, r * 0.7, z, z + 0.02, [214, 222, 228], { gx: x, gy: y, tier: 0 }); } }
            K.cone(9, 0, 0, 0.078, 0.07, 0.05, 1.46, [184, 204, 218], { rows: 26, cols: 1, glow: 1 });
            [[0.056, 0.05, 1.46, 1.6], [0.04, 0.034, 1.6, 1.74], [0.025, 0.02, 1.74, 1.88], [0.011, 0, 1.88, 2.22]].forEach(([a, b, p, q], i) => K.cone(8, 0, 0, a, b, p, q, i % 2 ? [206, 216, 224] : STEEL, { tier: 1 + i, rows: 3 }));
            for (let i = 0; i < 9; i++) { const x = 0.28 + 0.2 * Math.cos(i * 0.5 - 2.4), y = -0.56 + 0.13 * Math.sin(i * 0.5 - 2.4); add(x, y, K => K.cone(5, x, y, 0.008, 0.002, 0, 0.12 + 0.06 * Math.sin(i), [214, 236, 248], { ghost: true }), 0.03); }
        },
        istanbul(K, add) {
            const P = [206, 142, 112], L = [132, 146, 154], o = { kind: 'arch', glow: 1 };
            K.box(0, 0, 0.78, 0.66, 0, 0.26, P, { ...o, rows: 2, cols: 7 }); K.box(-0.46, 0, 0.14, 0.62, 0, 0.2, [214, 156, 128], { ...o, rows: 1, cols: 6 });
            for (const [w, d, x, y] of [[0.54, 0.1, 0, -0.27], [0.54, 0.1, 0, 0.27]]) K.box(x, y, w, d, 0.26, 0.47, P, { ...o, rows: 2, cols: 7, tier: 1 });
            for (const s of [-1, 1]) for (const j of [-1, 1]) K.box(s * 0.25, j * 0.31, 0.09, 0.1, 0.1, 0.56, [196, 130, 102], { tier: 2, taper: 0.9 });
            for (const s of [-1, 1]) { K.cone(14, s * 0.25, 0, 0.21, 0.21, 0.26, 0.34, P, { ...o, tier: 1, rows: 1, cols: 1 }); K.dome(s * 0.25, 0, 0.215, 0.34, 0.16, L, { tier: 2, n: 14, kind: 'pier', rows: 1, cols: 1 }); for (const j of [-1, 1]) K.dome(s * 0.34, j * 0.2, 0.09, 0.26, 0.09, L, { tier: 2, n: 10 }); }
            K.box(0, 0, 0.48, 0.48, 0.42, 0.54, P, { tier: 3 }); K.cone(24, 0, 0, 0.235, 0.232, 0.54, 0.61, [220, 168, 138], { ...o, rows: 1, cols: 1, tier: 4 }); K.dome(0, 0, 0.24, 0.61, 0.21, L, { tier: 5, n: 24, alt: [122, 136, 145] }); K.cone(5, 0, 0, 0.012, 0, 0.82, 0.93, GOLD, { tier: 6 });
            for (const [i, j] of CORNERS) add(i * 0.52, j * 0.43, K => { const x = i * 0.52, y = j * 0.43, c = i < 0 ? [226, 214, 198] : [206, 152, 126]; K.box(x, y, 0.1, 0.1, 0, 0.18, c); K.cone(10, x, y, 0.038, 0.033, 0.18, 0.66, c, { tier: 1, kind: 'pier', rows: 1, cols: 1 }); K.cone(10, x, y, 0.036, 0.056, 0.63, 0.67, c, { tier: 2 }); K.cone(10, x, y, 0.056, 0.056, 0.67, 0.69, WHITE, { tier: 2, kind: 'rail', rows: 1, cols: 2 }); K.cone(10, x, y, 0.028, 0.026, 0.69, 0.88, c, { tier: 3 }); K.cone(10, x, y, 0.036, 0, 0.88, 1.12, SLATE, { tier: 4 }); K.cone(4, x, y, 0.005, 0, 1.1, 1.18, GOLD, { tier: 5 }); }, 0.08, true);
            for (const [x, y] of [[-0.1, -0.52], [0.14, -0.54]]) add(x, y, K => { K.cone(8, x, y, 0.08, 0.08, 0, 0.1, STONE, { ...o, rows: 1, cols: 1 }); K.dome(x, y, 0.082, 0.1, 0.07, L, { n: 10, tier: 1 }); }, 0.1);
            add(0.66, 0.5, K => K.boat(0.66, 0.5, 1.9, 1.2), 0.07); add(0.84, 0.1, K => K.boat(0.84, 0.1, 1.5), 0.06);
        },
        cairo(K, add) {
            const c = [226, 192, 132], pyramid = (x, y, s, cap) => K => {
                const n = Math.round(s * 16), h = s * 0.64;
                for (let i = 0; i < n; i++) { const w = s * (1 - i / n), w1 = s * (1 - (i + 1) / n); K.box(x, y, w, w, h * i / n, h * (i + 1) / n, cap && i >= n * 0.74 ? [244, 232, 204] : c.map((v, k) => v - (i % 2) * [8, 9, 9][k]), { tier: i, taper: Math.max(0.002, (w1 * 0.86 + w * 0.14) / w), kind: 'brick', rows: 1, cols: Math.max(3, Math.round(w * 26)) }); }
                K.box(x, y - s * 0.46, 0.04, 0.03, h * 0.08, h * 0.15, [92, 70, 48], { tier: 99, gx: x, gy: y - 0.4 });
            };
            pyramid(-0.3, 0.3, 0.68, false)(K); add(0.38, -0.02, pyramid(0.38, -0.02, 0.62, true), 0.38, true); add(0.5, -0.58, pyramid(0.5, -0.58, 0.32, false), 0.2, true);
            [0.16, 0.32, 0.48].forEach((x, i) => add(x, 0.6 - i * 0.04, pyramid(x, 0.6 - i * 0.04, 0.12, false), 0.08));
            add(-0.42, -0.36, K => {         // tượng Nhân Sư
                const x = -0.42, y = -0.36, s = [214, 176, 116];
                K.box(x + 0.06, y, 0.34, 0.13, 0, 0.1, s, { rows: 4 }); K.box(x + 0.17, y, 0.13, 0.16, 0, 0.13, s, { rows: 3, gx: x + 0.17 }); for (const j of [-1, 1]) K.box(x - 0.2, y + j * 0.05, 0.22, 0.045, 0, 0.045, s, { rows: 1, gx: x - 0.2, gy: y + j * 0.05 });
                K.box(x - 0.09, y, 0.1, 0.12, 0.05, 0.2, s, { rows: 4, tier: 1, taper: 0.8 }); K.box(x - 0.1, y, 0.12, 0.15, 0.17, 0.27, [226, 190, 118], { tier: 2, taper: 0.62, kind: 'line', rows: 5 }); K.box(x - 0.155, y, 0.03, 0.07, 0.18, 0.26, [206, 166, 108], { tier: 3 });
            }, 0.3, 2);
            for (const [x, y] of [[-0.8, 0.1], [-0.74, 0.24], [-0.82, -0.12]]) add(x, y, K => K.palm(x, y, 0.9), 0.05);
        },
        moscow(K, add) {
            const brick = [186, 72, 52], cream = [236, 226, 208];
            K.box(0, 0, 0.86, 0.86, 0, 0.07, [206, 196, 180], { kind: 'arch', rows: 1, cols: 10, tier: -2 }); K.box(0, 0, 0.74, 0.74, 0.07, 0.17, brick, { kind: 'arch', rows: 1, cols: 9, trim: cream, glow: 1, tier: -1 });
            K.cone(8, 0, 0, 0.17, 0.15, 0.17, 0.66, brick, { kind: 'arch', rows: 3, cols: 1, trim: cream, tier: 0 }); around(8, 0.155, (x, y, a) => K.cone(3, x, y, 0.06, 0, 0.64, 0.76, cream, { tier: 1, yaw: a, gx: x, gy: y }), Math.PI / 8); K.cone(8, 0, 0, 0.13, 0.12, 0.66, 0.86, brick, { tier: 2, kind: 'arch', rows: 1, cols: 1, trim: cream }); K.cone(8, 0, 0, 0.145, 0.03, 0.86, 1.36, [202, 88, 58], { rows: 7, cols: 1, kind: 'pier', trim: GOLD, tier: 3 }); K.cone(8, 0, 0, 0.036, 0.036, 1.36, 1.42, cream, { tier: 4 }); K.dome(0, 0, 0.062, 1.42, 0.17, GOLD, { n: 10, line: ONION, tier: 5 });
            const cross = (K, x, y, z) => { K.wire([[x, y, z], [x, y, z + 0.09]], GOLD, 0.01, { tier: 9, gx: x, gy: y }); K.wire([[x - 0.022, y, z + 0.06], [x + 0.022, y, z + 0.06]], GOLD, 0.01, { tier: 9, gx: x, gy: y }); };
            cross(K, 0, 0, 1.58);
            const paint = [[[44, 130, 92], [240, 204, 82]], [[202, 54, 46], [242, 238, 228]], [[40, 92, 170], [242, 238, 228]], [[222, 138, 44], [48, 132, 84]], [[196, 56, 60], [56, 140, 98]], [[50, 108, 184], [238, 196, 74]], [[42, 132, 102], [212, 62, 50]], [[226, 178, 60], [44, 96, 166]]];
            around(8, 1, (a, b, t, i) => {
                const d = i % 2 ? 0.37 : 0.34, h = i % 2 ? 0.44 : 0.62, x = a * d, y = b * d, r = i % 2 ? 0.085 : 0.1;
                add(x, y, K => { K.cone(8, x, y, r, r * 0.95, 0.1, h - 0.12, i % 2 ? cream : brick, { kind: 'arch', rows: i % 2 ? 1 : 2, cols: 1, trim: i % 2 ? brick : cream }); K.cone(8, x, y, r * 1.12, r * 0.8, h - 0.12, h - 0.06, i % 2 ? brick : cream, { tier: 1, star: 0.1 }); K.cone(10, x, y, r * 0.7, r * 0.72, h - 0.06, h + 0.03, i % 2 ? cream : brick, { tier: 2, kind: 'pier', rows: 1, cols: 1 }); K.dome(x, y, r * 1.2, h + 0.03, 0.27, paint[i][0], { n: 16, line: ONION, alt: paint[i][1], twist: i % 3 === 0, tier: 3 }); cross(K, x, y, h + 0.29); }, 0.1, true);
            });
            add(0.72, 0.42, K => { const x = 0.72, y = 0.42; K.box(x, y, 0.17, 0.17, 0, 0.42, [176, 62, 48], { kind: 'pier', rows: 1, cols: 4 }); K.box(x, y, 0.13, 0.13, 0.42, 0.6, [188, 72, 54], { tier: 1, kind: 'clock', rows: 1, cols: 1, glow: 2 }); K.cone(8, x, y, 0.07, 0.01, 0.6, 0.86, [48, 104, 82], { tier: 2, kind: 'tile', rows: 1, cols: 2 }); K.dome(x, y, 0.025, 0.86, 0.05, RED, { tier: 3, n: 5, glow: 2 }); }, 0.14);
            for (let i = 0; i < 4; i++) { const x = 0.8 - i * 0.02, y = 0.22 - i * 0.18; add(x, y, K => { K.box(x, y, 0.06, 0.17, 0, 0.15, [178, 64, 50], { kind: 'brick', rows: 3, cols: 5 }); for (let j = 0; j < 3; j++) K.box(x, y - 0.055 + j * 0.055, 0.05, 0.025, 0.15, 0.19, [188, 74, 58], { tier: 1 }); }, 0.09); }
        },
        athens(K) {
            const c = [236, 224, 198], z0 = 0.24, z1 = 0.58;
            K.cone(16, 0, 0, 0.72, 0.66, 0, 0.08, [168, 150, 118], { star: 0.09, tier: -3, sy: 0.82 }); K.cone(16, 0, 0, 0.66, 0.6, 0.08, 0.16, [184, 166, 134], { star: 0.07, tier: -2, sy: 0.82, rows: 2 });
            [[1.02, 0.6], [0.99, 0.57], [0.96, 0.54]].forEach(([w, d], i) => K.box(0, 0, w, d, 0.16 + i * 0.027, 0.187 + i * 0.027, STONE, { tier: -1 }));
            K.box(0, 0.1, 0.62, 0.03, z0, 0.5, [204, 188, 156], { tier: 0, kind: 'brick', rows: 6, cols: 14 }); K.box(-0.18, -0.1, 0.26, 0.03, z0, 0.42, [204, 188, 156], { tier: 0, kind: 'brick', rows: 5, cols: 7 }); K.box(0.26, 0, 0.03, 0.2, z0, 0.46, [204, 188, 156], { tier: 0, kind: 'brick', rows: 5, cols: 5 });
            const beam = [[0, -0.24, 0.94, 0.055], [0, 0.24, 0.94, 0.055], [-0.44, 0, 0.055, 0.44], [0.44, 0, 0.055, 0.44]];
            const row = (x, y, t) => K.pillar(x, y, 0.029, z0, z1, c, { tier: t });
            for (let i = 0; i < 13; i++) for (const s of [-1, 1]) if (!(s < 0 && (i === 5 || i === 6))) row(-0.44 + i * 0.0733, s * 0.24, 0);
            for (let j = 1; j < 6; j++) for (const s of [-1, 1]) row(s * 0.44, -0.24 + j * 0.08, 0);
            for (const [x, y, w, d] of beam) if (y === -0.24) { K.box(-0.26, y, 0.42, d, z1, z1 + 0.09, c, { tier: 1, kind: 'pier', rows: 1, cols: 12 }); K.box(0.3, y, 0.34, d, z1, z1 + 0.09, c, { tier: 1, kind: 'pier', rows: 1, cols: 10 }); } else K.box(x, y, w, d, z1, z1 + 0.09, c, { tier: 1, kind: 'pier', rows: 1, cols: 12 });
            for (const s of [-1, 1]) { const x = s * 0.44, f = q => [[x + q, -0.27, z1 + 0.09], [x + q, 0.27, z1 + 0.09], [x + q, 0, z1 + 0.21]], a = f(0.03), b = f(-0.03); K.add([K.face(a, c), K.face([b[1], b[0], b[2]], c), K.face([a[1], b[1], b[2], a[2]], [214, 198, 168]), K.face([b[0], a[0], a[2], b[2]], [214, 198, 168])], x, 0, z1 + 0.09, { tier: 2 }); for (let i = -2; i <= 2; i++) K.cone(6, x + s * 0.034, i * 0.055, 0.014, 0.008, z1 + 0.095, z1 + 0.155 - Math.abs(i) * 0.018, [210, 194, 164], { tier: 3, gx: x + s * 0.05 }); }
        },
        rome(K) {
            const n = 40, c = [218, 190, 146], ring = (a, r) => [Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.54], q = (p, z) => [p[0], p[1], z];
            K.cone(30, 0, 0, 0.4, 0.4, 0, 0.03, [214, 188, 140], { sx: 1, sy: 0.82, tier: -2 }); for (let i = -4; i <= 4; i++) K.box(i * 0.07, 0, 0.018, 0.5 * Math.sqrt(1 - (i / 6) ** 2), 0.03, 0.075, [168, 136, 96], { tier: -1, gx: i * 0.07 });
            for (let i = 0; i < n; i++) {
                const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, tall = Math.sin(m) > -0.3, h = tall ? 0.58 : 0.4 - 0.05 * (i % 3 === 0), step = [[1, h], [0.93, h], [0.93, tall ? 0.4 : 0.36], [0.86, 0.33], [0.79, 0.25], [0.72, 0.17], [0.66, 0.1], [0.66, 0.03]];
                const faces = [K.face([q(ring(a, 1), 0), q(ring(b, 1), 0), q(ring(b, 1), h > 0.43 ? 0.43 : h), q(ring(a, 1), h > 0.43 ? 0.43 : h)], c, { kind: 'arch', rows: 3, cols: 1, glow: 1 })];
                if (tall) faces.push(K.face([q(ring(a, 1), 0.43), q(ring(b, 1), 0.43), q(ring(b, 1), h), q(ring(a, 1), h)], [226, 200, 158], { rows: 1, cols: 1, glow: 1 }));
                for (let s = 0; s < step.length - 1; s++) { const [r0, z0] = step[s], [r1, z1] = step[s + 1]; faces.push(K.face([q(ring(a, r0), z0), q(ring(b, r0), z0), q(ring(b, r1), z1), q(ring(a, r1), z1)], s === 0 ? [230, 206, 166] : s % 2 ? [192, 160, 116] : [206, 176, 132], s === 1 ? { kind: 'arch', rows: 1, cols: 1 } : {})); }
                K.add(faces, ...ring(m, 0.86), 0.03);
            }
        },
        london(K, add) {
            const s = [212, 186, 130], o = { glow: 1, kind: 'arch' };
            K.box(-0.3, 0, 0.24, 0.24, 0, 0.12, s, { kind: 'arch', rows: 1, cols: 3 }); K.box(-0.3, 0, 0.2, 0.2, 0.12, 1.04, s, { tier: 1, kind: 'pier', rows: 9, cols: 5 }); K.box(-0.3, 0, 0.245, 0.245, 1.04, 1.09, [226, 204, 152], { tier: 2, kind: 'arch', rows: 1, cols: 6 });
            K.box(-0.3, 0, 0.235, 0.235, 1.09, 1.34, [220, 196, 142], { tier: 3, kind: 'clock', rows: 1, cols: 1, glow: 2 }); K.box(-0.3, 0, 0.26, 0.26, 1.34, 1.38, GOLD, { tier: 4 }); K.box(-0.3, 0, 0.21, 0.21, 1.38, 1.47, s, { tier: 5, kind: 'arch', rows: 1, cols: 5, glow: 1 });
            for (const [i, j] of CORNERS) K.cone(4, -0.3 + i * 0.115, j * 0.115, 0.02, 0, 1.38, 1.53, s, { tier: 6, gx: -0.3 + i * 0.115, gy: j * 0.115 });
            K.box(-0.3, 0, 0.24, 0.24, 1.47, 1.65, SLATE, { tier: 7, taper: 0.5, kind: 'tile', rows: 1, cols: 6, trim: GOLD }); K.box(-0.3, 0, 0.1, 0.1, 1.65, 1.71, GOLD, { tier: 8, kind: 'arch', rows: 1, cols: 3 }); K.box(-0.3, 0, 0.13, 0.13, 1.71, 1.96, SLATE, { tier: 9, taper: 0.03, kind: 'tile', rows: 1, cols: 3 }); K.cone(4, -0.3, 0, 0.008, 0, 1.95, 2.06, GOLD, { tier: 9 });
            add(0.16, 0.08, K => {
                K.box(0.16, 0.08, 0.66, 0.2, 0, 0.27, s, { ...o, rows: 3, cols: 15 }); K.gable(0.16, 0.08, 0.66, 0.2, 0.27, 0.37, SLATE, { kind: 'tile', rows: 1, cols: 18, tier: 1 });
                for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const x = -0.15 + i * 0.078, y = 0.08 + q * 0.105; K.box(x, y, 0.026, 0.026, 0, 0.3, [224, 200, 146], { gy: y + q * 0.1, tier: q > 0 ? 0 : 1 }); K.cone(4, x, y, 0.018, 0, 0.3, 0.38, [224, 200, 146], { gy: y + q * 0.1, tier: q > 0 ? 0 : 1 }); }
                K.cone(8, 0.14, 0.08, 0.05, 0.045, 0.3, 0.5, s, { tier: 2, kind: 'arch', rows: 1, cols: 1 }); K.cone(8, 0.14, 0.08, 0.05, 0, 0.5, 0.74, SLATE, { tier: 2 });
            }, 0.34, true);
            add(0.54, 0.08, K => { K.box(0.54, 0.08, 0.17, 0.17, 0, 0.66, s, { ...o, rows: 5, cols: 3 }); for (const [i, j] of CORNERS) { K.cone(6, 0.54 + i * 0.085, 0.08 + j * 0.085, 0.022, 0.02, 0, 0.72, [224, 200, 146], { gx: 0.54 + i * 0.1, gy: 0.08 + j * 0.1 }); K.cone(6, 0.54 + i * 0.085, 0.08 + j * 0.085, 0.026, 0, 0.72, 0.84, [224, 200, 146], { tier: 1 }); } K.cone(4, 0.54, 0.08, 0.006, 0.004, 0.66, 0.96, STEEL, { tier: 1 }); }, 0.12, true);
            add(0.42, -0.72, K => K.wheel(0.42, -0.72, 0.27, 0.33, [226, 232, 238], [150, 206, 240]), 0.2);
            add(-0.3, -0.4, K => { for (let i = 0; i < 4; i++) K.box(-0.3, -0.24 - i * 0.12, 0.12, 0.1, 0.03, 0.06, [96, 138, 116], { gy: -0.24 - i * 0.12, kind: 'arch', rows: 1, cols: 1 }); }, 0.14);
            add(0.02, -0.44, K => K.boat(0.02, -0.44, 0.1, 1.1), 0.06);
        },
        berlin(K, add) {
            const c = [226, 210, 174];
            K.box(0, 0, 1.08, 0.38, 0, 0.03, STONE, { tier: -1 }); K.box(0, 0, 1.04, 0.34, 0.03, 0.055, STONE, { tier: -1 });
            for (let i = 0; i < 6; i++) { const x = -0.44 + i * 0.176; K.box(x, 0, 0.034, 0.2, 0.055, 0.58, [200, 182, 146], { gy: 0, tier: 0, kind: 'brick', rows: 6, cols: 3 }); for (const s of [-1, 1]) K.pillar(x, s * 0.135, 0.034, 0.055, 0.58, c, { tier: 0 }); }
            K.box(0, 0, 1.02, 0.34, 0.58, 0.62, [234, 220, 188], { tier: 1 }); K.box(0, 0, 1.0, 0.32, 0.62, 0.69, c, { tier: 2, kind: 'pier', rows: 1, cols: 22 }); K.box(0, 0, 1.05, 0.37, 0.69, 0.715, [234, 220, 188], { tier: 3 }); K.box(0, 0, 0.62, 0.28, 0.715, 0.82, c, { tier: 4, kind: 'arch', rows: 1, cols: 9 }); K.box(0, 0, 0.5, 0.25, 0.82, 0.845, c, { tier: 5 }); K.box(0, 0.02, 0.26, 0.2, 0.845, 0.88, [206, 190, 156], { tier: 6 });
            const g = [98, 154, 128];
            for (let i = 0; i < 4; i++) { const x = -0.09 + i * 0.06; for (const q of [-0.075, -0.015]) K.box(x, q, 0.012, 0.012, 0.88, 0.93, g, { tier: 7, gx: x, gy: -0.05 }); K.box(x, -0.045, 0.03, 0.1, 0.92, 0.965, g, { tier: 8, gx: x }); K.box(x, -0.1, 0.022, 0.03, 0.95, 1.02, g, { tier: 9, dy: -0.02, gx: x }); K.box(x, -0.135, 0.02, 0.04, 1.0, 1.025, g, { tier: 9, gx: x, gy: -0.13 }); }
            K.box(0, 0.045, 0.1, 0.05, 0.88, 0.96, g, { tier: 7, gy: 0.04 }); for (const s of [-1, 1]) K.cone(8, s * 0.055, 0.045, 0.028, 0.028, 0.88, 0.9, g, { tier: 7 }); K.cone(7, 0, 0.045, 0.026, 0.014, 0.96, 1.09, g, { tier: 10 }); K.dome(0, 0.045, 0.014, 1.09, 0.03, g, { tier: 11, n: 6 });
            K.add([-1, 1].map(s => K.face([[0, 0.05, 1.07], [s * 0.07, 0.07, 1.14], [s * 0.05, 0.07, 1.02]], g, { both: true })), 0, 0.06, 1, { tier: 10 }); K.wire([[0.03, 0.02, 0.98], [0.035, 0.02, 1.2]], g, 0.008, { tier: 11 }); K.dome(0.035, 0.02, 0.018, 1.19, 0.035, GOLD, { tier: 11, n: 6 });
            for (const s of [-1, 1]) add(s * 0.66, 0.14, K => { const x = s * 0.66; K.box(x, 0.14, 0.2, 0.34, 0, 0.03, STONE); for (let j = 0; j < 4; j++) for (const i of [-1, 1]) K.pillar(x + i * 0.075, 0.02 + j * 0.085, 0.018, 0.03, 0.26, c, { gx: x + i * 0.075, gy: 0.02 + j * 0.085 }); K.box(x, 0.14, 0.21, 0.35, 0.26, 0.31, c, { tier: 1, kind: 'pier', rows: 1, cols: 10 }); K.gable(x, 0.14, 0.21, 0.35, 0.31, 0.38, [196, 180, 146], { tier: 2, end: c }); }, 0.2, true);
            for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(s * 0.2, -0.36 - i * 0.14, K => K.round(s * 0.2, -0.36 - i * 0.14, 0.9), 0.06);
        },
        barcelona(K, add) {
            const c = [212, 186, 148], d = [196, 166, 126];
            K.box(0, 0, 0.26, 0.76, 0, 0.44, c, { kind: 'arch', rows: 2, cols: 8, glow: 1 }); K.gable(0, 0, 0.26, 0.76, 0.44, 0.52, [178, 150, 114], { tier: 1 }); K.box(0, 0, 0.66, 0.26, 0, 0.42, c, { kind: 'arch', rows: 2, cols: 6, glow: 1 });
            for (const s of [-1, 1]) { K.box(s * 0.19, 0, 0.13, 0.7, 0, 0.27, d, { kind: 'arch', rows: 1, cols: 8, glow: 1, gx: s * 0.2 }); for (let i = 0; i < 6; i++) K.cone(5, s * 0.25, -0.3 + i * 0.12, 0.02, 0, 0.27, 0.42, i % 2 ? [222, 130, 70] : [120, 168, 90], { tier: 1, gx: s * 0.27 }); }
            K.cone(10, 0, 0.38, 0.15, 0.14, 0, 0.36, c, { kind: 'arch', rows: 2, cols: 1, glow: 1 }); around(7, 0.14, (x, y) => K.cone(5, x, 0.38 + y, 0.016, 0, 0.36, 0.52, d, { tier: 1 }), 0);
            const spire = (K, x, y, r, h, top, star) => {
                const z = [0.3, 0.56, 0.78, 0.93]; for (let i = 0; i < 3; i++) K.cone(10, x, y, r * [1, 0.92, 0.7][i], r * [0.92, 0.7, 0.34][i], h * z[i], h * z[i + 1], i % 2 ? [220, 194, 154] : [204, 176, 136], { tier: 2 + i, kind: 'arch', rows: [3, 3, 2][i], cols: 1 });
                K.cone(8, x, y, r * 0.34, r * 0.42, h * 0.93, h * 0.955, top, { tier: 5 }); K.dome(x, y, r * 0.4, h * 0.955, h * 0.045, top, { n: 8, tier: 6 }); if (star) { K.wire([[x, y, h], [x, y, h + 0.12]], WHITE, 0.016, { tier: 7, glow: 2 }); K.wire([[x - 0.035, y, h + 0.075], [x + 0.035, y, h + 0.075]], WHITE, 0.016, { tier: 7, glow: 2 }); }
            };
            spire(K, 0, 0, 0.11, 1.74, [240, 238, 232], true); for (const [i, j] of CORNERS) spire(K, i * 0.115, j * 0.115, 0.055, 1.28, [238, 236, 226]); spire(K, 0, 0.26, 0.075, 1.4, [150, 196, 226]);
            for (const s of [-1, 1]) add(s * 0.37, 0, K => { for (const i of [-1.5, -0.5, 0.5, 1.5]) spire(K, s * 0.36, i * 0.115, 0.05, 0.98 + (Math.abs(i) < 1 ? 0.14 : 0), i > 0 ? GOLD : [222, 120, 66]); for (let i = -1; i <= 1; i++) { const h = i ? 0.24 : 0.36; K.box(s * 0.42, i * 0.14, 0.06, 0.13, 0, h, d, { kind: 'arch', rows: 1, cols: 1, glow: 1, tier: 8, gx: s * 0.44 }); K.cone(4, s * 0.42, i * 0.14, 0.06, 0, h, h + 0.18, c, { tier: 9, gx: s * 0.44, sx: 0.7 }); } }, 0.12, true);
        },
        newyork(K, add) {
            const c = [208, 201, 186], o = { glow: 1, kind: 'win' };
            K.box(0, 0, 0.52, 0.38, 0, 0.13, c, { ...o, rows: 3, cols: 12 }); K.box(0, 0, 0.42, 0.31, 0.13, 0.3, c, { ...o, rows: 4, cols: 10, tier: 1 }); K.box(0, 0, 0.35, 0.26, 0.3, 0.44, c, { ...o, rows: 3, cols: 9, tier: 2 });
            K.box(0, 0, 0.27, 0.24, 0.44, 1.12, [214, 207, 192], { ...o, rows: 18, cols: 8, tier: 3 }); K.box(0, 0, 0.31, 0.16, 0.44, 1.06, [204, 197, 182], { ...o, rows: 16, cols: 5, tier: 3 }); K.box(0, 0, 0.23, 0.19, 1.12, 1.22, c, { ...o, rows: 2, cols: 7, tier: 4 }); K.box(0, 0, 0.18, 0.15, 1.22, 1.3, c, { ...o, rows: 2, cols: 5, tier: 5 });
            K.box(0, 0, 0.12, 0.11, 1.3, 1.37, [190, 194, 198], { tier: 6, kind: 'pier', rows: 1, cols: 4 }); for (const [w, d] of [[0.13, 0.025], [0.025, 0.12]]) K.box(0, 0, w, d, 1.37, 1.5, STEEL, { tier: 7, taper: 0.5 }); K.cone(10, 0, 0, 0.042, 0.036, 1.37, 1.55, [178, 190, 200], { tier: 8, rows: 3, cols: 1, glow: 1 }); K.cone(10, 0, 0, 0.036, 0.012, 1.55, 1.61, STEEL, { tier: 9 }); K.cone(5, 0, 0, 0.012, 0.005, 1.61, 1.84, STEEL, { tier: 9 }); K.cone(4, 0, 0, 0.005, 0, 1.84, 2.02, [220, 90, 70], { tier: 9 });
            add(-0.5, 0.36, K => { const x = -0.5, y = 0.36; K.box(x, y, 0.16, 0.16, 0, 0.3, [186, 188, 190], { ...o, rows: 6, cols: 5 }); K.box(x, y, 0.11, 0.11, 0.3, 0.82, [198, 200, 202], { ...o, rows: 13, cols: 4, tier: 1 }); [[0.105, 0.09, 0.82, 0.88], [0.085, 0.065, 0.88, 0.94], [0.06, 0.035, 0.94, 1.0]].forEach(([a, b, p, q], i) => K.box(x, y, a, a, p, q, [214, 222, 228], { tier: 2 + i, taper: b / a, kind: 'arch', rows: 1, cols: 3, glow: 1 })); K.cone(4, x, y, 0.02, 0, 1, 1.28, STEEL, { tier: 6 }); }, 0.13);
            add(0.5, 0.36, K => { const x = 0.5, y = 0.36; K.box(x, y, 0.17, 0.17, 0, 0.12, [160, 186, 206]); K.cone(8, x, y, 0.12, 0.085, 0.12, 1.02, [146, 182, 210], { rows: 18, cols: 1, glow: 1, rot: Math.PI / 8, tier: 1 }); K.cone(8, x, y, 0.05, 0.05, 1.02, 1.05, STEEL, { tier: 2 }); K.cone(4, x, y, 0.01, 0, 1.05, 1.34, STEEL, { tier: 2 }); }, 0.14);
            add(0.62, -0.6, K => liberty(K, 0.62, -0.6), 0.14, 2); add(0.32, -0.8, K => K.boat(0.32, -0.8, 0.5), 0.06);
        },
        toronto(K, add) {
            const c = [206, 206, 202];
            K.cone(6, 0, 0, 0.17, 0.085, 0, 0.42, c, { star: 0.42, tier: 0, rows: 5 }); K.cone(6, 0, 0, 0.085, 0.05, 0.42, 1.2, c, { star: 0.32, tier: 1, rows: 9 });
            [[0.05, 0.12, 1.18, 1.215], [0.14, 0.15, 1.215, 1.25], [0.15, 0.142, 1.25, 1.3], [0.12, 0.112, 1.3, 1.34], [0.09, 0.05, 1.34, 1.37]].forEach(([a, b, p, q], i) => K.cone(20, 0, 0, a, b, p, q, [WHITE, [226, 230, 232], [70, 96, 122], [198, 70, 56], WHITE][i], { tier: 2 + i, ...(i === 2 ? { rows: 1, cols: 2, glow: 1 } : {}) }));
            K.cone(8, 0, 0, 0.036, 0.03, 1.37, 1.6, c, { tier: 7, rows: 3 }); K.cone(14, 0, 0, 0.03, 0.056, 1.58, 1.61, WHITE, { tier: 8 }); K.cone(14, 0, 0, 0.056, 0.05, 1.61, 1.65, [70, 96, 122], { tier: 8, rows: 1, cols: 1, glow: 1, top: WHITE });
            for (let i = 0; i < 5; i++) K.cone(6, 0, 0, 0.022 - i * 0.004, 0.019 - i * 0.004, 1.65 + i * 0.1, 1.75 + i * 0.1, i % 2 ? RED : WHITE, { tier: 9 + i });
            add(-0.44, -0.1, K => { const x = -0.44, y = -0.1; K.cone(24, x, y, 0.25, 0.25, 0, 0.13, [206, 202, 194], { kind: 'arch', rows: 1, cols: 1, glow: 1 }); K.dome(x, y, 0.245, 0.13, 0.13, [240, 242, 244], { n: 24, tier: 1, kind: 'pier', rows: 1, cols: 1, line: [[1, 0], [0.86, 0.42], [0.55, 0.8], [0, 1]] }); }, 0.27, 2);
            for (const [x, y, s] of [[-0.3, -0.72, 1], [0.24, -0.66, 0.8], [0.5, -0.76, 1]]) add(x, y, K => sail(K, x, y, s), 0.06);
        },
        mexico(K, add) {
            const c = [226, 214, 190];
            for (let i = 0; i < 5; i++) K.cone(28, 0, 0, 0.42 - i * 0.035, 0.42 - i * 0.035, i * 0.022, i * 0.022 + 0.022, i % 2 ? c : [206, 194, 170], { tier: i - 6 });
            K.box(0, 0, 0.3, 0.3, 0.11, 0.17, c, { tier: 0 }); K.box(0, 0, 0.24, 0.24, 0.17, 0.36, [234, 224, 202], { tier: 1, kind: 'arch', rows: 1, cols: 1, trim: GOLD }); K.box(0, 0, 0.27, 0.27, 0.36, 0.39, c, { tier: 2 });
            for (const [i, j] of CORNERS) { K.box(i * 0.17, j * 0.17, 0.07, 0.07, 0.11, 0.2, c, { tier: 1 }); K.cone(7, i * 0.17, j * 0.17, 0.032, 0.016, 0.2, 0.3, [96, 116, 96], { tier: 1 }); K.dome(i * 0.17, j * 0.17, 0.017, 0.3, 0.035, [96, 116, 96], { n: 6, tier: 1 }); }
            K.cone(14, 0, 0, 0.066, 0.052, 0.39, 1.26, c, { tier: 3, kind: 'pier', rows: 1, cols: 1 }); for (const z of [0.52, 0.72, 0.94, 1.14]) K.cone(14, 0, 0, 0.067, 0.067, z, z + 0.026, GOLD, { tier: 4, open: 1 }); K.cone(12, 0, 0, 0.056, 0.095, 1.26, 1.33, [240, 228, 200], { tier: 5, kind: 'pier', rows: 1, cols: 1, trim: GOLD }); K.box(0, 0, 0.17, 0.17, 1.33, 1.36, c, { tier: 6, kind: 'rail', rows: 1, cols: 5 }); K.cone(10, 0, 0, 0.05, 0.04, 1.36, 1.42, GOLD, { tier: 7 });
            K.cone(8, 0, 0, 0.044, 0.02, 1.42, 1.58, GOLD, { tier: 8, star: 0.12 }); K.cone(8, 0, 0, 0.02, 0.026, 1.58, 1.66, GOLD, { tier: 9 }); K.dome(0, 0, 0.02, 1.665, 0.045, GOLD, { n: 7, tier: 10 });
            K.add([-1, 1].flatMap(s => [K.face([[s * 0.01, 0.02, 1.64], [s * 0.09, 0.05, 1.74], [s * 0.19, 0.06, 1.78], [s * 0.13, 0.05, 1.66]], GOLD, { both: true, kind: 'pier', rows: 1, cols: 5 }), K.face([[s * 0.01, 0.02, 1.64], [s * 0.13, 0.05, 1.66], [s * 0.1, 0.05, 1.58], [s * 0.01, 0.02, 1.56]], [216, 166, 62], { both: true })]), 0, 0.05, 1.6, { tier: 9 });
            K.wire([[0.02, -0.01, 1.65], [0.05, -0.04, 1.8]], GOLD, 0.014, { tier: 11 }); K.cone(8, 0.052, -0.042, 0.026, 0.026, 1.8, 1.812, GOLD, { tier: 11 });
            around(12, 0.52, (x, y, a, i) => { if (i % 3) add(x, y, K => K.round(x, y, 1, i % 2 ? [150, 110, 168] : [92, 136, 70]), 0.06); }, 0);
        },
        rio(K, add) {
            const g = [66, 116, 60], rock = [132, 122, 108], s = [232, 228, 216];
            K.cone(13, 0, 0, 0.62, 0.42, 0, 0.22, g, { star: 0.1, dx: 0.03, dy: 0.04, tier: -6 }); K.cone(12, 0.03, 0.04, 0.42, 0.24, 0.22, 0.52, [78, 128, 68], { star: 0.12, dx: -0.02, dy: -0.02, tier: -5, alt: rock }); K.cone(10, 0.01, 0.02, 0.24, 0.11, 0.52, 0.82, rock, { star: 0.1, dx: -0.01, dy: -0.02, tier: -4, alt: [96, 124, 78] });
            around(40, 1, (a, b, t, i) => { const q = i * 0.618 % 1, r = 0.26 + q * 0.32, z = r > 0.42 ? 0.22 * (0.62 - r) / 0.2 : 0.22 + 0.3 * (0.42 - r) / 0.18; K.dome(a * r * 0.93 + 0.02, b * r * 0.93 + 0.02, 0.042, z - 0.02, 0.075, i % 3 ? [58, 108, 54] : [104, 142, 66], { n: 6, tier: -3, line: [[1, 0], [0.8, 0.6], [0, 1]] }); });
            K.cone(12, 0, 0, 0.14, 0.14, 0.8, 0.835, STONE, { tier: 0 }); K.cone(12, 0, 0, 0.14, 0.14, 0.835, 0.86, WHITE, { tier: 0, kind: 'rail', rows: 1, cols: 3, top: STONE }); K.box(0, 0, 0.12, 0.12, 0.835, 0.96, [96, 92, 88], { tier: 1, taper: 0.86, kind: 'arch', rows: 1, cols: 1 });
            K.box(0, 0, 0.1, 0.088, 0.96, 1.16, s, { tier: 2, taper: 0.86, kind: 'pier', rows: 1, cols: 5 }); K.box(0, 0, 0.088, 0.076, 1.16, 1.33, s, { tier: 3, taper: 1.1, kind: 'pier', rows: 1, cols: 3 });
            for (const q of [-1, 1]) K.add([[0.03, 0.17, 0.032, 0.026, 1.3], [0.17, 0.3, 0.026, 0.018, 1.305]].flatMap(([a, b, h0, h1, z]) => { const p = (u, v, w) => [q * u, v, w], f = [[p(a, -0.028, z - h0), p(b, -0.024, z - h1 - 0.006), p(b, -0.024, z + h1), p(a, -0.028, z + h0)], [p(b, 0.024, z - h1 - 0.006), p(a, 0.028, z - h0), p(a, 0.028, z + h0), p(b, 0.024, z + h1)], [p(a, -0.028, z + h0), p(b, -0.024, z + h1), p(b, 0.024, z + h1), p(a, 0.028, z + h0)], [p(b, -0.024, z - h1), p(b, 0.024, z - h1), p(b, 0.024, z + h1), p(b, -0.024, z + h1)]]; return f.map(v => K.face(q > 0 ? v : [...v].reverse(), s)); }), q * 0.15, 0, 1.28, { tier: 4 });
            K.cone(8, 0, 0, 0.022, 0.02, 1.34, 1.37, s, { tier: 5 }); K.dome(0, -0.004, 0.032, 1.365, 0.075, s, { tier: 6, n: 9, line: [[0.6, 0], [1, 0.35], [0.94, 0.7], [0, 1]] });
            add(0.68, 0.42, K => { K.dome(0.68, 0.42, 0.17, 0, 0.44, [138, 124, 108], { n: 11, line: [[1, 0], [0.96, 0.35], [0.76, 0.7], [0.42, 0.93], [0, 1]], alt: [118, 112, 96], tier: -1 }); K.cone(9, 0.68, 0.42, 0.21, 0.15, 0, 0.07, g, { star: 0.1, tier: -1 }); }, 0.24, true);
            add(0.44, 0.6, K => { K.dome(0.44, 0.6, 0.13, 0, 0.2, [96, 124, 78], { n: 10 }); K.wire([[0.44, 0.6, 0.2], [0.56, 0.51, 0.29], [0.68, 0.42, 0.44]], [70, 70, 76], 0.006, { tier: 5 }); K.box(0.57, 0.5, 0.035, 0.024, 0.255, 0.285, [214, 72, 52], { tier: 6 }); }, 0.15);
            add(0.8, 0.02, K => sail(K, 0.8, 0.02, 0.9), 0.06);
        },
        buenos(K, add) {
            const c = [240, 238, 230];
            K.box(0, 0, 0.3, 0.3, 0, 0.03, STONE); K.box(0, 0, 0.23, 0.23, 0.03, 0.07, c, { tier: 1 }); K.box(0, 0, 0.17, 0.17, 0.07, 1.42, c, { tier: 2, taper: 0.62, kind: 'brick', rows: 26, cols: 3 }); K.box(0, 0, 0.034, 0.006, 0.07, 0.16, [70, 84, 80], { tier: 3, gy: -0.09 }); K.box(0, 0, 0.106, 0.106, 1.42, 1.62, c, { tier: 4, taper: 0.03 });
            for (const [i, j] of [[0, 1], [0, -1]]) for (const s of [-1, 1]) K.box(s * 0.02, j * 0.052, 0.018, 0.006, 1.34, 1.38, [50, 56, 66], { tier: 5, gy: j * 0.1, glow: 2 });
            add(0, -0.4, K => { K.box(0, -0.4, 0.2, 0.05, 0, 0.13, [82, 138, 74], { kind: 'tile', rows: 1, cols: 7 }); K.box(-0.05, -0.43, 0.05, 0.012, 0.02, 0.11, [126, 178, 92], { tier: 1 }); K.box(0.05, -0.43, 0.05, 0.012, 0.02, 0.11, [126, 178, 92], { tier: 1 }); }, 0.12);
            for (let i = 0; i < 5; i++) for (const s of [-1, 1]) for (const q of [-1, 1]) add(s * 0.17, q * (0.36 + i * 0.13), K => K.round(s * 0.17, q * (0.36 + i * 0.13), 0.85, i % 2 ? [158, 122, 188] : [104, 146, 78]), 0.05);
        },
        capetown(K, add) {
            const r = [146, 134, 118], g = [104, 124, 78], at = (n, w, d, h, z0, z1, c, t, x = 0, y = 0.16, o = {}) => K.cone(n, x, y, 1, h, z0, z1, c, { sx: w, sy: d, star: 0.07, tier: t, rot: 0.1, ...o });
            at(22, 0.84, 0.42, 0.84, 0, 0.14, [112, 134, 82], 0); at(22, 0.7, 0.35, 0.86, 0.14, 0.28, g, 1); at(22, 0.6, 0.3, 0.95, 0.28, 0.44, r, 2, 0, 0.16, { kind: 'pier', rows: 1, cols: 2 }); at(22, 0.57, 0.28, 0.97, 0.44, 0.58, [164, 152, 134], 3, 0, 0.16, { kind: 'pier', rows: 1, cols: 3, top: [132, 142, 96] });
            for (let i = 0; i < 14; i++) K.dome(-0.44 + i * 0.068, 0.16 + 0.12 * Math.sin(i * 2.1), 0.026, 0.575, 0.03, [98, 122, 74], { n: 5, tier: 4 }); K.box(0.3, 0.02, 0.07, 0.045, 0.575, 0.615, WHITE, { tier: 5, rows: 1, cols: 2, glow: 1 }); K.wire([[0.3, 0, 0.6], [0.36, -0.3, 0.1]], [60, 60, 66], 0.005, { tier: 6 }); K.dome(0.33, -0.15, 0.022, 0.32, 0.035, RED, { n: 7, tier: 7 });
            add(0.64, 0.2, K => { K.cone(9, 0.64, 0.2, 0.27, 0.13, 0, 0.25, g, { star: 0.12 }); K.cone(8, 0.64, 0.2, 0.13, 0, 0.25, 0.52, r, { tier: 1, star: 0.12, dx: -0.03 }); }, 0.27, true);
            add(-0.68, -0.02, K => { K.cone(10, -0.68, -0.02, 0.24, 0.1, 0, 0.24, [112, 134, 82], { star: 0.08 }); K.cone(8, -0.68, -0.02, 0.1, 0.05, 0.24, 0.4, r, { tier: 1, star: 0.1, kind: 'pier', rows: 1, cols: 1 }); K.dome(-0.68, -0.02, 0.05, 0.4, 0.04, r, { tier: 2, n: 7 }); }, 0.25, true);
            add(-0.14, -0.62, K => { const x = -0.14, y = -0.62; K.cone(24, x, y, 0.13, 0.15, 0, 0.09, [232, 234, 236], { kind: 'arch', rows: 1, cols: 1, glow: 1, sy: 0.8 }); K.cone(24, x, y, 0.15, 0.09, 0.09, 0.12, [206, 216, 226], { tier: 1, top: [92, 158, 78], sy: 0.8 }); }, 0.17);
            for (const [x, y] of [[0.3, -0.84], [-0.5, -0.76]]) add(x, y, K => sail(K, x, y, 0.8), 0.06);
        },
        sydney(K, add) {
            K.box(0, 0, 1.12, 0.6, 0, 0.06, [178, 150, 124], { kind: 'brick', rows: 1, cols: 20, tier: -2 }); K.box(0.02, 0, 1.02, 0.54, 0.06, 0.13, [198, 172, 144], { rows: 1, cols: 16, glow: 1, tier: -1 }); for (let i = 0; i < 4; i++) K.box(-0.57 - i * 0.022, 0, 0.03, 0.5, 0, 0.11 - i * 0.026, [208, 184, 156], { tier: -1 });
            // Vỏ sò: sống vỏ cong từ đuôi lên mũi, hai bên phồng ra, miệng có vách kính
            const shell = (x, y, s, dir) => {
                const n = 8, base = 0.13, ribs = side => Array.from({ length: n + 1 }, (_, i) => { const t = 0.1 + i / n * 1.05, foot = [x - dir * s * 0.02 * i / n, y + side * s * 0.34, base], top = [x + dir * s * ((0.41 - Math.cos(t)) * 1.06 + 0.14), y, base + s * (Math.sin(t) - 0.1) / 0.81]; return [foot, ...[0.36, 0.7].map(q => [mix(foot[0], top[0], q), mix(foot[1], top[1], q) + side * s * 0.1 * Math.sin(q * Math.PI), mix(foot[2], top[2], q) + s * 0.05 * Math.sin(q * Math.PI)]), top]; });
                const faces = [], L = ribs(1), R = ribs(-1), a = L[n], b = R[n], back = p => [p[0] - dir * s * 0.05, p[1], p[2]];
                for (const [side, rib] of [[1, L], [-1, R]]) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = [rib[i][k], rib[i + 1][k], rib[i + 1][k + 1], rib[i][k + 1]]; if (!k) v.splice(1, 1); const f = K.face(side * dir > 0 ? v.reverse() : v, (i + k) % 2 ? [246, 244, 238] : [234, 231, 223]); f.both = true; faces.push(f); }
                faces.push(K.face([b[0], b[1], b[2], b[3], a[2], a[1], a[0]].map(back), [116, 100, 78], { both: true, glow: 1 }));
                K.add(faces, x, y, 0.13, {});
            };
            for (const [y, s] of [[0.15, 1], [-0.16, 0.84]]) { shell(0.36, y, 0.38 * s, 1); shell(0.14, y, 0.52 * s, 1); shell(-0.12, y, 0.62 * s, 1); shell(-0.36, y, 0.34 * s, -1); } shell(-0.44, -0.27, 0.14, 1); shell(-0.5, -0.27, 0.12, -1);
            for (const q of [-1, 1]) {          // cầu Cảng
                const N = 16, Y = 0.68 + q * 0.035, c = [116, 126, 136], up = i => { const t = i / N * 2 - 1; return [t * 0.52, Y, 0.09 + 0.3 * (1 - t * t)]; }, dn = i => { const t = i / N * 2 - 1; return [t * 0.52, Y, 0.02 + 0.3 * (1 - t * t)]; };
                add(q * 0.001, Y, K => { K.add(Array.from({ length: N }, (_, i) => K.face([dn(i), dn(i + 1), up(i + 1), up(i)], c, { both: true, kind: 'x', rows: 1, cols: 1 })), 0, Y, 0, {}); for (let i = 2; i < N - 1; i++) if (dn(i)[2] > 0.15) K.wire([dn(i), [dn(i)[0], Y, 0.13]], c, 0.006, { tier: -1 }); }, 0.05, true);
                for (const s of [-1, 1]) add(s * 0.56, Y, K => K.box(s * 0.56, Y + q * 0.01, 0.06, 0.045, 0, 0.23, [206, 190, 160], { taper: 0.86, rows: 3 }), 0.06, true);
            }
            add(0, 0.68, K => K.box(0, 0.68, 1.36, 0.06, 0.115, 0.135, [104, 112, 122], { kind: 'rail', rows: 1, cols: 40 }), 0.05, true);
            for (const [x, y, s] of [[0.2, -0.68, 1], [-0.4, -0.72, 0.8], [0.74, 0.08, 0.9]]) add(x, y, K => sail(K, x, y, s), 0.06); add(-0.76, 0.1, K => K.boat(-0.76, 0.1, 1.2, 1.3), 0.06);
        },
        sanfrancisco(K, add) {
            const c = [204, 76, 48], zD = 0.27, H = 1.0, X = 0.4, hang = x => { const a = Math.abs(x); return a < X ? zD + 0.05 + (H - zD - 0.05) * (x / X) ** 2 : mix(H, zD + 0.02, (a - X) / 0.42); };
            for (let i = 0; i < 20; i++) { const x = -0.95 + i * 0.1; K.box(x, 0, 0.101, 0.11, zD - 0.035, zD, c, { kind: 'x', rows: 1, cols: 3, top: [88, 90, 96] }); }
            for (const s of [-1, 1]) {
                K.box(s * X, 0, 0.15, 0.22, 0, 0.07, [190, 184, 172], { tier: -1 });
                for (const q of [-1, 1]) { [[0.066, 0.07, 0.42], [0.056, 0.42, 0.72], [0.046, 0.72, H]].forEach(([w, a, b]) => K.box(s * X, q * 0.075, w, w * 0.8, a, b, c, { kind: 'pier', rows: 1, cols: 2 })); K.box(s * X, q * 0.075, 0.05, 0.04, H, H + 0.018, c, {}); }
                for (const z of [0.14, 0.42, 0.6, 0.77, 0.93]) K.box(s * X, 0, 0.036, 0.11, z, z + 0.055, c, { kind: 'pier', rows: 1, cols: 3 }); K.dome(s * X, 0, 0.012, H + 0.01, 0.025, [255, 80, 60], { n: 5, glow: 2, tier: 1 });
                for (const q of [-1, 1]) K.box(s * 0.82, q * 0.02, 0.08, 0.08, 0, zD - 0.03, [196, 188, 174], {});
            }
            for (const q of [-1, 1]) {
                for (let i = 0; i < 40; i++) { const a = -0.82 + i * 0.041, b = a + 0.041; K.wire([[a, q * 0.075, hang(a)], [b, q * 0.075, hang(b)]], c, 0.013); }
                for (let i = 0; i < 33; i++) { const x = -0.77 + i * 0.048; if (Math.abs(Math.abs(x) - X) > 0.03) K.wire([[x, q * 0.075, hang(x)], [x, q * 0.056, zD]], c, 0.004); }
            }
            const hill = (x, y, r, h, col) => add(x, y, K => { K.cone(11, x, y, r, r * 0.55, 0, h * 0.6, col, { star: 0.1 }); K.cone(10, x, y, r * 0.55, r * 0.12, h * 0.6, h, col.map(v => v + 12), { star: 0.12, tier: 1 }); }, r);
            hill(-0.7, 0.36, 0.2, 0.3, [150, 142, 86]); hill(-0.76, -0.28, 0.16, 0.2, [128, 138, 82]); hill(0.74, 0.34, 0.14, 0.13, [104, 134, 78]);
            add(0.72, -0.44, K => { K.cone(4, 0.72, -0.44, 0.07, 0, 0, 0.5, [226, 224, 216], { rows: 12, cols: 2, glow: 1 }); }, 0.1);
            for (const [x, y, s] of [[0.1, -0.5, 1.1], [-0.22, -0.66, 0.8], [0.12, 0.5, 0.8]]) add(x, y, K => sail(K, x, y, s), 0.06); add(-0.05, 0.72, K => { K.cone(9, -0.05, 0.72, 0.13, 0.09, 0, 0.05, [140, 132, 108], { star: 0.12, sx: 1.3 }); K.box(-0.05, 0.72, 0.13, 0.05, 0.05, 0.1, [226, 220, 204], { tier: 1, rows: 1, cols: 5, glow: 1 }); K.cone(6, 0.05, 0.72, 0.012, 0.01, 0.05, 0.16, WHITE, { tier: 1 }); }, 0.16);
        },
        dallas(K, add) {
            const c = [196, 190, 180];
            K.box(0, 0, 0.34, 0.34, 0, 0.05, [206, 198, 184], { tier: -1 }); K.cone(12, 0, 0, 0.05, 0.05, 0.05, 1.1, c, { tier: 0, kind: 'pier', rows: 1, cols: 1 }); around(3, 0.1, (x, y) => K.cone(8, x, y, 0.024, 0.024, 0.05, 1.12, [214, 208, 198], { rows: 7 }), 0.5);
            K.cone(16, 0, 0, 0.12, 0.15, 1.06, 1.1, c, { tier: 2 }); K.cone(18, 0, 0, 0.15, 0.15, 1.1, 1.17, [64, 92, 120], { tier: 3, rows: 1, cols: 1, glow: 1 });
            const n = 16, m = 7, R = 0.21, zc = 1.3, p = (i, j) => { const b = -0.62 * Math.PI / 2 + j / m * (Math.PI / 2 * 1.62), a = (i + (j % 2) / 2) / n * TAU; return [Math.cos(a) * Math.cos(b) * R, Math.sin(a) * Math.cos(b) * R, zc + Math.sin(b) * R]; };
            K.add(Array.from({ length: n * m }, (_, k) => { const i = k % n, j = k / n | 0, o = j % 2; return j === m - 1 ? K.face([p(i, j), p(i + 1, j), [0, 0, zc + R]], GLASS) : null; }).filter(Boolean), 0, 0, zc + 0.1, { tier: 4 });
            const tri = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const o = j % 2, a = p(i, j), b = p(i + 1, j), d = p(i + o, j + 1), e = p(i + o + 1, j + 1); tri.push(K.face([a, b, o ? d : e].map(v => v), [122, 156, 190]), K.face(o ? [b, e, d] : [a, e, d], [146, 178, 206])); }
            K.add(tri, 0, 0, zc, { tier: 4 }); for (let j = 1; j < m; j++) for (let i = 0; i < n; i++) K.add([K.face([p(i, j).map((v, k) => (v - (k === 2 ? zc : 0)) * 1.015 + (k === 2 ? zc : 0)), ...[[0.012, 0], [0.006, 0.02]].map(([s, h]) => { const q = p(i + s * 4, j); return [q[0] * 1.015, q[1] * 1.015, (q[2] - zc) * 1.015 + zc + h]; })], [255, 226, 160], { glow: 2 })], 0, 0, zc, { tier: 5, ghost: 2 });
            add(-0.44, 0.34, K => { const x = -0.44, y = 0.34; for (const [w, d, h] of [[0.24, 0.16, 1.02], [0.16, 0.24, 0.98], [0.19, 0.19, 1.12]]) K.box(x, y, w, d, 0, h, [74, 100, 108], { rows: Math.round(h * 17), cols: 5, glow: 1, tier: h > 1.1 ? 1 : 0 }); for (const [i, j] of CORNERS) K.wire([[x + i * 0.097, y + j * 0.097, 0.02], [x + i * 0.097, y + j * 0.097, 1.12]], [96, 236, 150], 0.01, { glow: 2, tier: 2 }); }, 0.2);
            add(0.46, 0.36, K => { const x = 0.46, y = 0.36; K.box(x, y, 0.2, 0.2, 0, 0.5, [92, 142, 152], { rows: 9, cols: 5, glow: 1 }); K.box(x, y, 0.2, 0.2, 0.5, 0.95, [112, 164, 172], { tier: 1, taper: 0.03, rows: 6, cols: 3, glow: 1 }); }, 0.17);
            add(0.55, -0.32, K => { const x = 0.55, y = -0.32; K.box(x, y, 0.2, 0.13, 0, 0.4, [176, 92, 64], { rows: 6, cols: 5, glow: 1 }); K.gable(x, y, 0.2, 0.13, 0.4, 0.5, [120, 56, 42], { tier: 1, end: [176, 92, 64] }); K.wire([[x, y, 0.5], [x, y, 0.62]], STEEL, 0.01, { tier: 2 }); }, 0.15);
            add(-0.4, -0.5, K => {          // cầu dây văng có vòm trắng
                const x = -0.4, y = -0.62, N = 12, q = i => { const t = i / N * 2 - 1; return [x, y + t * 0.2, 0.62 * (1 - t * t) + 0.01]; }; K.box(x, y, 0.72, 0.07, 0.06, 0.08, [214, 214, 210], { tier: 1 });
                for (let i = 0; i < N; i++) K.wire([q(i), q(i + 1)], WHITE, 0.026, { tier: i < N / 2 ? 2 : 0 }); for (let i = 3; i < N - 2; i++) for (const s of [-1, 1]) K.wire([q(i), [x + s * (0.08 + (i - 3) * 0.04), y, 0.08]], [232, 236, 240], 0.004, { tier: 2 });
            }, 0.24, 2);
        },
        canaveral(K, add) {
            const w = [240, 240, 236], o = [224, 124, 52], grey = [150, 154, 160];
            K.cone(8, 0, 0, 0.5, 0.36, 0, 0.09, [188, 184, 174], { rot: Math.PI / 8, tier: -3 }); K.box(0, -0.02, 0.4, 0.3, 0.09, 0.16, grey, { tier: -2, kind: 'x', rows: 1, cols: 5, top: [118, 122, 128] });
            K.cone(16, 0.05, 0, 0.066, 0.066, 0.2, 0.86, o, { tier: 1, kind: 'pier', rows: 1, cols: 1 }); K.cone(16, 0.05, 0, 0.068, 0.068, 0.86, 1.0, w, { tier: 2, rows: 1 }); K.cone(16, 0.05, 0, 0.068, 0.045, 1.0, 1.08, w, { tier: 3 }); K.cone(16, 0.05, 0, 0.045, 0.045, 1.08, 1.16, [92, 104, 120], { tier: 4, rows: 1, cols: 1, glow: 1 }); K.dome(0.05, 0, 0.045, 1.16, 0.09, w, { tier: 5, n: 14 }); K.cone(5, 0.05, 0, 0.007, 0, 1.24, 1.36, w, { tier: 6 });
            for (const s of [-1, 1]) { const x = 0.05, y = s * 0.095, t = 1; K.cone(12, x, y, 0.034, 0.034, 0.17, 0.74, w, { tier: t, rows: 4 }); K.cone(12, x, y, 0.034, 0, 0.74, 0.84, w, { tier: t }); K.cone(10, x, y, 0.032, 0.022, 0.15, 0.18, DARK, { tier: t }); } K.cone(12, 0.05, 0, 0.05, 0.035, 0.16, 0.2, DARK, { tier: 0 });
            for (let i = 0; i < 6; i++) { const z = 0.16 + i * 0.17; K.box(-0.13, 0, 0.13, 0.13, z, z + 0.155, [176, 92, 70], { gx: -0.13, tier: 1, kind: 'x', rows: 1, cols: 1 }); K.box(-0.13, 0, 0.15, 0.15, z + 0.155, z + 0.17, grey, { gx: -0.13, tier: 1 }); } K.cone(4, -0.13, 0, 0.02, 0, 1.18, 1.5, grey, { tier: 1 }); for (const z of [0.5, 0.84, 1.1]) K.box(-0.035, 0, 0.1, 0.03, z, z + 0.026, [212, 126, 62], { gx: -0.04, tier: 1 });
            for (const [x, y] of [[-0.36, 0.3], [0.4, 0.24], [0.06, -0.4]]) add(x, y, K => { K.cone(4, x, y, 0.06, 0.018, 0, 1.06, [206, 210, 214], { kind: 'x', rows: 8, cols: 1 }); K.cone(5, x, y, 0.016, 0.012, 1.06, 1.36, WHITE, { tier: 1 }); }, 0.07, true);
            add(0.001, 0.0005, K => { const p = [[-0.36, 0.3, 1.34], [0.4, 0.24, 1.34], [0.06, -0.4, 1.34]]; for (let i = 0; i < 3; i++) K.wire([p[i], p[(i + 1) % 3]], [220, 224, 228], 0.004); }, 0.01);
            add(-0.62, 0.52, K => { const x = -0.6, y = 0.52; K.box(x, y, 0.26, 0.24, 0, 0.36, [222, 222, 216], { kind: 'pier', rows: 1, cols: 6 }); K.box(x, y - 0.121, 0.05, 0.004, 0, 0.32, [86, 92, 102], { tier: 1, rows: 5, gy: y - 0.2 }); K.box(x + 0.09, y - 0.121, 0.04, 0.004, 0.1, 0.32, [62, 102, 168], { tier: 1, gy: y - 0.2 }); K.box(x + 0.2, y - 0.03, 0.14, 0.16, 0, 0.13, [206, 206, 200], { rows: 2, cols: 4, glow: 1, gx: x + 0.2 }); }, 0.24);
            add(0.62, 0.52, K => K.dome(0.62, 0.52, 0.075, 0.03, 0.13, w, { n: 12, line: [[0.5, 0], [0.95, 0.3], [0.9, 0.7], [0.5, 0.93], [0, 1]] }), 0.09);
        },
        chicago(K, add) {
            const dark = [62, 68, 78], s = 0.115, top = [[-1, 1, 0.84], [0, 1, 1.24], [1, 1, 1.02], [-1, 0, 1.5], [0, 0, 1.5], [1, 0, 1.24], [-1, -1, 1.02], [0, -1, 1.24], [1, -1, 0.84]];
            for (const [i, j, h] of top) { const x = i * s, y = j * s; let z = 0; for (const b of [0.5, 0.82, 1.04, 1.22, h]) { const e = Math.min(b, h); if (e > z + 0.02) { K.box(x, y, s * 0.99, s * 0.99, z, e - 0.022, dark, { rows: Math.round((e - z) * 22), cols: 4, glow: 1, gz: z }); K.box(x, y, s * 0.99, s * 0.99, e - 0.022, e, [34, 38, 46], {}); z = e; } } }
            for (const x of [-0.115, 0]) { K.cone(8, x, 0, 0.026, 0.02, 1.5, 1.6, [214, 216, 218], { tier: 1 }); for (let i = 0; i < 3; i++) K.cone(6, x, 0, 0.015 - i * 0.004, 0.012 - i * 0.004, 1.6 + i * 0.14, 1.74 + i * 0.14, i % 2 ? RED : WHITE, { tier: 2 }); } K.box(0, 0, 0.46, 0.46, 0, 0.045, [150, 146, 140], { tier: -1 });
            add(0.48, 0.4, K => { const x = 0.48, y = 0.4; K.box(x, y, 0.23, 0.17, 0, 0.98, [54, 56, 62], { taper: 0.64, kind: 'x', rows: 5, cols: 1, trim: [128, 132, 142] }); K.box(x, y, 0.15, 0.11, 0.98, 1.01, [224, 226, 226], { tier: 1, glow: 2 }); for (const q of [-1, 1]) K.cone(5, x + q * 0.04, y, 0.01, 0.003, 1.01, 1.28, WHITE, { tier: 2 }); }, 0.17);
            add(-0.46, 0.44, K => { const x = -0.46, y = 0.44; for (const [w, h, t] of [[0.17, 0.42, 0], [0.13, 0.62, 1], [0.09, 0.78, 2]]) K.box(x, y, w, w, t ? [0, 0.42, 0.62][t] : 0, h, [168, 190, 206], { rows: 7, cols: 4, glow: 1, tier: t }); K.cone(5, x, y, 0.014, 0, 0.78, 1.08, STEEL, { tier: 3 }); }, 0.14);
            for (const q of [-1, 1]) add(-0.5 + q * 0.09, -0.1, K => { const x = -0.5 + q * 0.09, y = -0.1; for (let i = 0; i < 9; i++) K.cone(12, x, y, 0.07, 0.07, i * 0.052, i * 0.052 + 0.03, i < 4 ? [150, 144, 132] : [212, 204, 186], { star: 0.12, tier: i, ...(i > 3 ? { rows: 1, cols: 1, glow: 1 } : {}) }); K.cone(10, x, y, 0.03, 0.03, 0.46, 0.53, [212, 204, 186], { tier: 10 }); }, 0.09);
            add(0.42, -0.42, K => {          // tác phẩm "hạt đậu" bằng thép bóng
                const x = 0.42, y = -0.42, N = 18, M = 7, p = (i, j) => { const a = i / N * TAU, b = -0.7 + j / M * (0.7 + Math.PI / 2); return [x + Math.cos(a) * Math.cos(b) * 0.13, y + Math.sin(a) * Math.cos(b) * 0.075, 0.075 + Math.sin(b) * 0.068 + 0.022 * Math.cos(a) ** 2 * Math.cos(b)]; };
                for (let j = 0; j < M; j++) K.add(Array.from({ length: N }, (_, i) => K.face(j === M - 1 ? [p(i, j), p(i + 1, j), p(i, M)] : [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], j < 2 ? [96, 104, 112] : j < 4 ? [176, 190, 204] : [214, 230, 244])), x, y, j * 0.02, { tier: j });
            }, 0.16);
        },
        seattle(K, add) {
            const w = [238, 236, 228];
            K.cone(14, 0, 0, 0.17, 0.17, 0, 0.05, [206, 204, 196], { tier: -1, rows: 1, cols: 1, glow: 1 }); K.cone(6, 0, 0, 0.042, 0.036, 0.05, 1.18, [214, 212, 204], { tier: 0, kind: 'x', rows: 13, cols: 1 });
            const prof = [[0.2, 0], [0.145, 0.22], [0.098, 0.46], [0.066, 0.7], [0.056, 0.86], [0.07, 1.02], [0.105, 1.18]];
            around(3, 1, (a, b) => { for (const q of [-0.13, 0.13]) { const ca = a * Math.cos(q) - b * Math.sin(q), sa = b * Math.cos(q) + a * Math.sin(q); for (let i = 0; i < 6; i++) { const [r0, z0] = prof[i], [r1, z1] = prof[i + 1]; K.cone(4, ca * r0, sa * r0, 0.016, 0.014, z0, z1, w, { dx: ca * (r1 - r0), dy: sa * (r1 - r0), yaw: Math.atan2(sa, ca) }); } } }, -Math.PI / 6);
            K.cone(14, 0, 0, 0.072, 0.072, 0.38, 0.41, w, { tier: 0 }); [[0.09, 0.2, 1.17, 1.21, w], [0.2, 0.2, 1.21, 1.225, w], [0.17, 0.165, 1.225, 1.275, [72, 102, 130]], [0.235, 0.228, 1.275, 1.295, w], [0.2, 0.13, 1.295, 1.335, [226, 164, 92]], [0.13, 0.03, 1.335, 1.39, w]].forEach(([a, b, p, q, c], i) => K.cone(26, 0, 0, a, b, p, q, c, { tier: 2 + i, ...(i === 2 ? { rows: 1, cols: 1, glow: 1 } : i === 1 ? { kind: 'rail', rows: 1, cols: 2 } : {}) }));
            K.cone(6, 0, 0, 0.026, 0.014, 1.39, 1.52, w, { tier: 9 }); K.cone(5, 0, 0, 0.012, 0, 1.52, 1.86, w, { tier: 9 }); K.dome(0, 0, 0.012, 1.83, 0.03, [255, 90, 70], { n: 5, tier: 10, glow: 2 });
            add(0.42, 0.68, K => { const x = 0.42, y = 0.66; K.cone(13, x, y, 0.32, 0.19, 0, 0.2, [96, 118, 98], { star: 0.12 }); K.cone(13, x, y, 0.19, 0.1, 0.2, 0.36, [156, 166, 176], { star: 0.16, tier: 1, alt: [226, 232, 240] }); K.cone(13, x, y, 0.1, 0.025, 0.36, 0.48, [246, 248, 252], { star: 0.14, tier: 2 }); }, 0.32);
            add(0.36, -0.28, K => { const x = 0.36, y = -0.28, cols = [[186, 74, 104], [92, 122, 176], [206, 178, 108], [150, 158, 170]]; cols.forEach((c, i) => K.dome(x - 0.1 + i * 0.07, y + (i % 2) * 0.05, 0.075, 0, 0.12 + (i % 3) * 0.025, c, { n: 9, line: [[1, 0], [1.06, 0.4], [0.8, 0.8], [0, 1]] })); }, 0.18);
            add(-0.42, -0.18, K => { const x = -0.42, y = -0.18; K.box(x, y, 0.13, 0.15, 0, 0.92, [70, 78, 92], { rows: 17, cols: 4, glow: 1 }); K.box(x + 0.06, y, 0.1, 0.12, 0, 0.8, [82, 92, 108], { rows: 15, cols: 3, glow: 1, gx: x + 0.06 }); }, 0.15);
            for (const [x, y, s] of [[-0.74, 0.2, 1], [-0.66, 0.44, 0.8]]) add(x, y, K => sail(K, x, y, s), 0.06); add(-0.76, -0.14, K => { K.box(-0.76, -0.14, 0.09, 0.24, 0.005, 0.045, WHITE, { rows: 1, cols: 7, glow: 1 }); K.box(-0.76, -0.14, 0.07, 0.17, 0.045, 0.075, [70, 132, 96], { tier: 1, rows: 1, cols: 5 }); }, 0.12);
        },
        lasvegas(K, add) {
            const w = [226, 222, 212], neon = [[255, 92, 160], [92, 214, 255], [255, 206, 84], [164, 120, 255]];
            around(3, 1, (a, b) => { K.cone(4, a * 0.13, b * 0.13, 0.05, 0.026, 0, 0.5, w, { dx: -a * 0.09, dy: -b * 0.09 }); }, 0.5); K.cone(10, 0, 0, 0.045, 0.038, 0.12, 1.22, w, { tier: 1, kind: 'pier', rows: 1, cols: 1 });
            [[0.04, 0.12, 1.2, 1.26, w], [0.135, 0.145, 1.26, 1.3, [66, 90, 122]], [0.15, 0.15, 1.3, 1.32, neon[0]], [0.145, 0.13, 1.32, 1.37, [66, 90, 122]], [0.12, 0.05, 1.37, 1.41, w]].forEach(([a, b, p, q, c], i) => K.cone(18, 0, 0, a, b, p, q, c, { tier: 2 + i, ...(i === 2 ? { glow: 2 } : i % 2 ? { rows: 1, cols: 2, glow: 1 } : {}) })); K.cone(6, 0, 0, 0.022, 0.012, 1.41, 1.62, w, { tier: 8, rows: 3 }); K.cone(5, 0, 0, 0.01, 0, 1.62, 1.86, RED, { tier: 8, glow: 2 });
            add(-0.44, 0.42, K => K.wheel(-0.44, 0.42, 0.34, 0.41, [214, 222, 234], [196, 120, 255]), 0.26, true);
            add(0.46, 0.28, K => { const x = 0.46, y = 0.28; K.box(x, y, 0.46, 0.46, 0, 0.4, [44, 48, 60], { taper: 0.012, kind: 'line', rows: 14, trim: [96, 108, 130] }); K.cone(5, x, y, 0.012, 0.03, 0.4, 1.3, [196, 220, 255], { tier: 2, glow: 2, ghost: 3 }); }, 0.34, true);
            add(0.5, -0.4, K => {          // quả cầu phủ đèn
                const x = 0.5, y = -0.4, R = 0.2, N = 20, M = 9, p = (i, j) => { const b = -0.75 + j / M * (0.75 + Math.PI / 2), a = i / N * TAU; return [x + Math.cos(a) * Math.cos(b) * R, y + Math.sin(a) * Math.cos(b) * R, R * 0.7 + Math.sin(b) * R]; };
                for (let j = 0; j < M; j++) K.add(Array.from({ length: N }, (_, i) => { const t = 0.5 + 0.5 * Math.sin(i * 0.63 + j * 0.9), q = 0.5 + 0.5 * Math.sin(j * 1.1 - i * 0.31); return K.face(j === M - 1 ? [p(i, j), p(i + 1, j), p(i, M)] : [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], [70 + 170 * t, 80 + 90 * q, 190 + 60 * (1 - t)], { glow: 2 }); }), x, y, j * 0.03, { tier: j });
            }, 0.22, true);
            add(-0.5, -0.3, K => { const x = -0.5, y = -0.3; K.cone(20, x, y, 0.17, 0.17, 0, 0.05, [214, 196, 164], { rows: 1, cols: 1, glow: 1 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; K.box(x + Math.cos(a) * 0.08, y + Math.sin(a) * 0.08, 0.17, 0.07, 0.05, 0.48, [222, 196, 140], { yaw: a, rows: 9, cols: 5, glow: 1, tier: 1 }); } K.cone(8, x, y, 0.06, 0.06, 0.05, 0.54, GOLD, { tier: 1, rows: 9, cols: 1, glow: 1 }); }, 0.2);
            for (let i = 0; i < 9; i++) { const x = -0.2 + i * 0.045, y = -0.62 + 0.04 * Math.sin(i * 0.8); add(x, y, K => K.cone(5, x, y, 0.009, 0.002, 0, 0.14 + 0.09 * Math.sin(i * 0.9) ** 2, [214, 236, 250], { ghost: true, glow: 2 }), 0.03); }
            for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, y = -0.72 + i * 0.27; add(s * 0.15, y, K => { K.box(s * 0.15, y, 0.02, 0.02, 0, 0.16, STEEL); K.box(s * 0.15, y, 0.09, 0.025, 0.1, 0.22, neon[i % 4], { tier: 1, glow: 2, kind: 'pier', rows: 1, cols: 4 }); }, 0.06); }
            for (const [x, y] of [[-0.17, -0.45], [0.17, -0.62], [-0.16, 0.24], [0.17, 0.62], [-0.17, 0.78], [0.2, -0.16]]) add(x, y, K => K.palm(x, y, 0.95), 0.05);
        },
        grandcanyon(K, add) {
            // Vách đá nhiều tầng hai bên sông: mỗi bậc có vách đứng và mặt bậc, càng xa sông càng cao
            const N = 26, mid = x => 0.15 * Math.sin(x * 4.4 + 0.6) + 0.05 * Math.sin(x * 11), step = [[0.05, 0.07], [0.11, 0.13], [0.2, 0.24], [0.28, 0.31], [0.4, 0.44]], tone = [[132, 74, 62], [170, 88, 62], [204, 118, 78], [190, 98, 66], [226, 182, 134]], edge = x => Math.sqrt(Math.max(0, 0.985 - x * x));
            const line = (x, k, s) => { const e = edge(x), wob = 1 + 0.42 * Math.sin(x * (15 + k * 3) + s * 2 + k * 1.7), y = mid(x) + s * (k > 4 ? 9 : step[k][0] * (k ? 1 : 0.8) + (k ? 0.055 * wob : 0)); return Math.max(-e, Math.min(e, y)); };
            const zs = [0, 0.06, 0.14, 0.22, 0.29, 0.38];
            for (let i = 0; i < N; i++) {
                const a = -0.985 + i * 1.97 / N, b = a + 1.97 / N;
                for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
                    const ya = line(a, k, s), yb = line(b, k, s), za = line(a, k + 1, s), zb = line(b, k + 1, s), z0 = zs[k], z1 = zs[k + 1], c = tone[k], flip = v => s > 0 ? v : [...v].reverse();
                    const cliff = [[a, ya, z0], [b, yb, z0], [b, yb, z1], [a, ya, z1]], shelf = [[a, ya, z1], [b, yb, z1], [b, zb, z1], [a, za, z1]], f = [K.face(flip(cliff), c, { rows: k === 2 || k === 4 ? 3 : 2, kind: 'line' }), K.face(flip(shelf), k === 4 ? [168, 158, 104] : c.map(v => v * 1.08 + 8), {})];
                    if (Math.abs(za) >= edge(a) - 0.002 || Math.abs(zb) >= edge(b) - 0.002) f.push(K.face(flip([[b, zb, 0], [a, za, 0], [a, za, z1], [b, zb, z1]]), [178, 104, 74], { rows: 5, kind: 'line' }));
                    K.add(f, (a + b) / 2, (ya + yb + za + zb) / 4, z0, { ghost: 2 });
                }
            }
            for (const [x, y, s, h] of [[-0.02, 0.35, 0.11, 0.33], [0.42, -0.24, 0.09, 0.3]]) { K.cone(9, x, y, s, s * 0.7, 0.14, 0.24, tone[2], { star: 0.12, tier: 0, rows: 2, ghost: 2 }); K.cone(8, x, y, s * 0.55, s * 0.34, 0.24, h, tone[3], { star: 0.12, tier: 0, rows: 2, ghost: 2 }); K.cone(7, x, y, s * 0.22, 0, h, h + 0.07, tone[4], { ghost: 2 }); }
            around(46, 1, (a, b, t, i) => { const r = 0.62 + (i * 0.618 % 1) * 0.3, x = a * r, y = b * r; if (Math.abs(y - mid(x)) > 0.6) K.cone(6, x, y, 0.022, 0, 0.38, 0.38 + 0.05 + (i % 3) * 0.02, i % 4 ? [72, 108, 62] : [104, 126, 70], { ghost: 2 }); });
            add(-0.36, 0.72, K => { const x = -0.36, y = 0.76, z = 0.38; K.box(x, y, 0.2, 0.09, z, z + 0.05, [150, 104, 70], { rows: 1, cols: 6, glow: 1, ghost: 2 }); K.gable(x, y, 0.23, 0.12, z + 0.05, z + 0.1, [98, 76, 62], { tier: 1, ghost: 2 }); }, 0.1);
        },
        washington(K, add) {
            const w = [240, 238, 232], o = { kind: 'pier', rows: 1 };
            K.box(0, 0, 1.24, 0.42, 0, 0.05, [214, 208, 194], { tier: -2 }); K.box(0, 0, 0.42, 0.32, 0.05, 0.25, w, { rows: 2, cols: 8, glow: 1, tier: 0 });
            for (const s of [-1, 1]) { K.box(s * 0.28, 0, 0.18, 0.2, 0.05, 0.22, w, { rows: 2, cols: 4, glow: 1, tier: -1, gx: s * 0.28 }); K.box(s * 0.47, 0, 0.24, 0.32, 0.05, 0.23, w, { rows: 2, cols: 6, glow: 1, tier: -1, gx: s * 0.47 }); K.box(s * 0.47, 0, 0.26, 0.34, 0.23, 0.25, w, { tier: 0, gx: s * 0.47 }); K.dome(s * 0.28, 0, 0.055, 0.22, 0.05, [214, 216, 212], { n: 10, tier: 0 }); for (let i = 0; i < 6; i++) K.pillar(s * 0.47 - 0.09 + i * 0.036, -0.185, 0.011, 0.05, 0.23, w, { gx: s * 0.47, gy: -0.19, tier: -1 }); }
            K.box(0, -0.19, 0.3, 0.06, 0.05, 0.075, w, { tier: 1 }); for (let i = 0; i < 8; i++) K.pillar(-0.126 + i * 0.036, -0.2, 0.012, 0.075, 0.24, w, { tier: 1, gy: -0.2 }); K.gable(0, -0.19, 0.0001, 0.0001, 0.24, 0.24, w, { tier: 1 }); K.add([K.face([[-0.16, -0.22, 0.24], [0.16, -0.22, 0.24], [0, -0.22, 0.31]], w), K.face([[0.16, -0.22, 0.24], [0.16, -0.1, 0.24], [0, -0.1, 0.31], [0, -0.22, 0.31]], w), K.face([[-0.16, -0.1, 0.24], [-0.16, -0.22, 0.24], [0, -0.22, 0.31], [0, -0.1, 0.31]], w)], 0, -0.17, 0.24, { tier: 2 });
            for (let i = 0; i < 5; i++) K.box(0, -0.24 - i * 0.026, 0.3 + i * 0.03, 0.028, 0, 0.066 - i * 0.012, [228, 224, 214], { tier: 2, gy: -0.24 - i * 0.026 });
            K.cone(8, 0, 0, 0.17, 0.16, 0.25, 0.31, w, { tier: 3, rot: Math.PI / 8 }); K.cone(20, 0, 0, 0.115, 0.115, 0.31, 0.47, [216, 216, 210], { tier: 4, rows: 1, cols: 1, glow: 1 }); around(20, 0.137, (x, y) => K.cone(6, x, y, 0.01, 0.009, 0.31, 0.47, w, { tier: 5 })); K.cone(20, 0, 0, 0.152, 0.152, 0.47, 0.495, w, { tier: 6, kind: 'rail', rows: 1, cols: 2 }); K.cone(20, 0, 0, 0.122, 0.118, 0.495, 0.59, w, { tier: 7, kind: 'arch', rows: 1, cols: 1, glow: 1 });
            K.dome(0, 0, 0.122, 0.59, 0.19, [244, 243, 238], { tier: 8, n: 20, ...o, cols: 1, line: [[1, 0], [0.96, 0.26], [0.83, 0.55], [0.6, 0.82], [0.32, 1]] }); K.cone(10, 0, 0, 0.036, 0.034, 0.78, 0.86, w, { tier: 9, kind: 'arch', rows: 1, cols: 1, glow: 1 }); K.cone(10, 0, 0, 0.042, 0.012, 0.86, 0.89, w, { tier: 10 }); K.cone(6, 0, 0, 0.014, 0.008, 0.89, 0.98, [92, 112, 100], { tier: 11 });
            add(0, -0.79, K => { K.box(0, -0.79, 0.075, 0.075, 0, 0.92, [236, 232, 222], { taper: 0.7, kind: 'brick', rows: 14, cols: 2 }); K.box(0, -0.79, 0.052, 0.052, 0.92, 0.99, [236, 232, 222], { taper: 0.03, tier: 1 }); }, 0.1, 2);
            for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(s * 0.25, -0.46 - i * 0.12, K => K.round(s * 0.25, -0.46 - i * 0.12, 0.95, i % 2 ? [232, 172, 190] : [100, 144, 78]), 0.06);
            add(-0.54, 0.54, K => { const x = -0.5, y = 0.56; K.box(x, y, 0.3, 0.17, 0, 0.17, w, { rows: 2, cols: 8, glow: 1 }); K.box(x, y, 0.32, 0.19, 0.17, 0.185, w, { tier: 1 }); K.cone(10, x, y - 0.09, 0.05, 0.05, 0, 0.19, w, { gy: y - 0.1, tier: 1, ...o, cols: 1 }); K.wire([[x, y, 0.185], [x, y, 0.28]], STEEL, 0.008, { tier: 2 }); }, 0.2);
        },
        stlouis(K, add) {
            const N = 30, W = 0.5, H = 1.12, k = Math.acosh(10), q = i => { const t = -1 + 2 * i / N, x = t * W, z = H * (1 - (Math.cosh(k * t) - 1) / 9), dx = W, dz = -H * Math.sinh(k * t) * k / 9, l = Math.hypot(dx, dz), s = mix(0.066, 0.026, (z / H)); return [[x + dz / l * s * 0.55, -s * 0.95, z - dx / l * s * 0.55], [x + dz / l * s * 0.55, s * 0.95, z - dx / l * s * 0.55], [x - dz / l * s, 0, z + dx / l * s]].map(p => [p[0], p[1], Math.max(0, p[2])]); };
            for (let i = 0; i < N; i++) { const a = q(i), b = q(i + 1), c = i % 2 ? [206, 214, 222] : [196, 204, 214]; K.add([K.face([a[0], b[0], b[2], a[2]], c), K.face([b[1], a[1], a[2], b[2]], c), K.face([a[1], b[1], b[0], a[0]], [170, 180, 192])], (a[2][0] + b[2][0]) / 2, 0, a[2][2], { tier: 0 }); }
            for (let i = 0; i < 6; i++) K.box((i - 2.5) * 0.012, 0, 0.005, 0.05, H - 0.004, H + 0.012, [40, 50, 66], { tier: 1, ghost: 2 });
            add(0, 0.52, K => { const y = 0.54, w = [234, 230, 218]; K.box(0, y, 0.46, 0.13, 0, 0.16, w, { rows: 2, cols: 11, glow: 1 }); K.box(0, y, 0.14, 0.32, 0, 0.17, w, { rows: 2, cols: 4, glow: 1 }); K.gable(0, y, 0.46, 0.13, 0.16, 0.2, [140, 128, 116], { tier: 1, end: w }); K.cone(14, 0, y, 0.075, 0.07, 0.17, 0.29, w, { tier: 2, kind: 'arch', rows: 2, cols: 1, glow: 1 }); K.dome(0, y, 0.078, 0.29, 0.1, [88, 148, 128], { tier: 3, n: 14 }); K.cone(6, 0, y, 0.016, 0, 0.385, 0.47, [88, 148, 128], { tier: 4 }); for (let i = 0; i < 6; i++) K.pillar(-0.05 + i * 0.02, y - 0.17, 0.007, 0, 0.16, w, { gy: y - 0.17, tier: 1 }); }, 0.24, 2);
            add(-0.24, -0.72, K => {         // tàu hơi nước có guồng
                const x = -0.24, y = -0.72; K.box(x, y, 0.3, 0.09, 0.004, 0.03, [206, 74, 54]); K.box(x + 0.01, y, 0.26, 0.08, 0.03, 0.07, WHITE, { tier: 1, rows: 1, cols: 9, glow: 1 }); K.box(x + 0.01, y, 0.22, 0.07, 0.074, 0.11, WHITE, { tier: 2, rows: 1, cols: 7, glow: 1 }); K.box(x + 0.05, y, 0.05, 0.05, 0.11, 0.145, WHITE, { tier: 3, rows: 1, cols: 2, glow: 1 }); for (const s of [-1, 1]) K.cone(7, x + 0.1, y + s * 0.022, 0.011, 0.011, 0.11, 0.21, [52, 52, 58], { tier: 4 }); K.box(x - 0.165, y, 0.045, 0.08, 0.004, 0.06, [206, 74, 54], { rows: 3, cols: 1 });
            }, 0.18); add(0.46, -0.76, K => K.boat(0.46, -0.76, 0.1, 1.2), 0.07);
            for (const [x, y] of [[-0.3, -0.24], [-0.14, -0.3], [0.12, -0.3], [0.3, -0.24], [-0.34, 0.26], [0.34, 0.26], [-0.12, 0.22], [0.14, 0.22]]) add(x, y, K => K.round(x, y, 1), 0.06);
        },
        honolulu(K, add) {
            // Miệng núi lửa: vành núi cao thấp khác nhau, sườn ngoài có rãnh, bên trong là lòng chảo
            const N = 34, X = 0.02, Y = 0.08, top = a => 0.3 + 0.17 * Math.max(0, Math.cos(a + 2.1)) + 0.03 * Math.sin(a * 5), wave = (i, r, d) => r * (1 + (i % 2 ? d : 0)), P = (i, r, z) => { const a = i / N * TAU; return [X + Math.cos(a) * r * 1.12, Y + Math.sin(a) * r * 0.86, z]; };
            for (let i = 0; i < N; i++) {
                const a = i / N * TAU, b = (i + 1) / N * TAU, h0 = top(a), h1 = top(b), c = [146, 132, 88], j = i + 1;
                K.add([K.face([P(i, wave(i, 0.56, -0.1), 0), P(j, wave(j, 0.56, -0.1), 0), P(j, wave(j, 0.44, -0.07), h1 * 0.55), P(i, wave(i, 0.44, -0.07), h0 * 0.55)], i % 2 ? [112, 130, 76] : [98, 120, 70]), K.face([P(i, wave(i, 0.44, -0.07), h0 * 0.55), P(j, wave(j, 0.44, -0.07), h1 * 0.55), P(j, 0.355, h1), P(i, 0.355, h0)], i % 2 ? c : [132, 118, 80]), K.face([P(j, 0.355, h1), P(j, 0.24, 0.1), P(i, 0.24, 0.1), P(i, 0.355, h0)], [118, 126, 76])], P(i + 0.5, 0.42, 0)[0], P(i + 0.5, 0.42, 0)[1], 0, { tier: 0 });
            }
            K.add([K.face(Array.from({ length: N }, (_, i) => P(i, 0.245, 0.1)), [128, 150, 84])], X, Y, 0.1, { tier: 0 }); around(9, 0.13, (x, y, a, i) => K.dome(X + x * (0.5 + i % 3 * 0.3), Y + y * (0.5 + i % 3 * 0.3), 0.022, 0.1, 0.035, [82, 126, 62], { n: 6 }));
            for (const [x, y, h, c] of [[-0.62, 0.36, 0.38, WHITE], [-0.7, 0.18, 0.3, [236, 214, 196]], [-0.5, 0.52, 0.44, [206, 222, 230]], [-0.72, 0.0, 0.24, [240, 168, 176]], [-0.34, 0.66, 0.34, WHITE], [-0.14, 0.72, 0.26, [226, 216, 196]]]) add(x, y, K => { K.box(x, y, 0.1, 0.075, 0, h, c, { rows: Math.round(h * 24), cols: 4, glow: 1 }); K.box(x, y, 0.05, 0.04, h, h + 0.03, [196, 196, 190], { tier: 1 }); }, 0.09);
            for (const [x, y] of [[-0.5, -0.36], [-0.32, -0.46], [-0.12, -0.52], [0.1, -0.54], [0.32, -0.48], [0.52, -0.36], [0.66, -0.18], [-0.64, -0.2]]) add(x, y, K => K.palm(x, y, 1.05), 0.05); add(-0.4, -0.4, K => { K.cone(8, -0.41, -0.42, 0.045, 0, 0.06, 0.09, [226, 84, 70], { alt: WHITE }); K.wire([[-0.41, -0.42, 0], [-0.41, -0.42, 0.07]], WHITE, 0.007, { tier: -1 }); }, 0.05);
            for (const [x, y, s] of [[0.24, -0.76, 1.1], [-0.34, -0.74, 0.8]]) add(x, y, K => sail(K, x, y, s), 0.06);
        },
        siemreap(K, add) {
            const c = [178, 164, 142], d = [152, 140, 122];
            K.box(0, 0, 0.86, 0.8, 0, 0.05, d, { kind: 'brick', rows: 1, cols: 18, tier: -3 }); K.box(0, 0, 0.58, 0.54, 0.05, 0.17, c, { taper: 0.94, kind: 'line', rows: 4, tier: -2 }); K.box(0, 0, 0.4, 0.38, 0.17, 0.33, c, { taper: 0.88, kind: 'line', rows: 5, tier: -1 });
            for (const [x, y] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) K.box(x * 0.2, y * 0.19, x ? 0.12 : 0.08, y ? 0.12 : 0.08, 0.17, 0.33, d, { rows: 6, taper: 0.7, tier: 0 });
            const lotus = (K, x, y, r, z, h) => { K.cone(8, x, y, r * 1.02, r, z, z + h * 0.22, c, { star: 0.12, kind: 'arch', rows: 1, cols: 1 }); const p = [1.06, 1.04, 0.98, 0.88, 0.74, 0.57, 0.37, 0.16]; for (let i = 0; i < 7; i++) { const a = z + h * (0.22 + i * 0.104); K.cone(12, x, y, r * p[i] * 1.05, r * p[i + 1], a, a + h * 0.104, i % 2 ? d : c, { star: 0.12 }); } K.cone(6, x, y, r * 0.16, 0, z + h * 0.948, z + h * 1.08, d); };
            lotus(K, 0, 0, 0.105, 0.33, 0.66); for (const [i, j] of CORNERS) lotus(K, i * 0.17, j * 0.16, 0.066, 0.33, 0.38);
            // hành lang mái cong chạy quanh, bốn góc có tháp nhỏ
            for (const [x, y, w, ns] of [[0, -0.36, 0.78, false], [0, 0.36, 0.78, false], [-0.39, 0, 0.72, true], [0.39, 0, 0.72, true]]) add(x, y, K => { K.box(x, y, ns ? 0.075 : w, ns ? w : 0.075, 0.05, 0.13, [190, 176, 152], { kind: 'pier', rows: 1, cols: 22 }); K.gable(x, y, w, 0.1, 0.13, 0.175, d, { ns, kind: 'tile', rows: 1, cols: 26 }); }, 0.1, true);
            for (const [i, j] of CORNERS) add(i * 0.39, j * 0.36, K => lotus(K, i * 0.39, j * 0.36, 0.052, 0.08, 0.27), 0.1, true);
            add(0, -0.385, K => { K.box(0, -0.4, 0.13, 0.1, 0.05, 0.16, c, { kind: 'arch', rows: 1, cols: 1 }); lotus(K, 0, -0.38, 0.048, 0.14, 0.2); }, 0.1, true);
            for (const s of [-1, 1]) { add(s * 0.2, -0.56, K => { K.box(s * 0.2, -0.56, 0.1, 0.07, 0, 0.07, c, { kind: 'arch', rows: 1, cols: 2 }); K.gable(s * 0.2, -0.56, 0.11, 0.08, 0.07, 0.11, d); }, 0.08); for (const [x, y, q] of [[0.52, -0.52, 1], [0.6, 0.1, 0.9], [0.54, 0.42, 1.1], [0.32, 0.55, 1], [0.12, 0.58, 0.8]]) add(s * x, y, K => (q > 0.95 ? K.palm : K.round)(s * x, y, q * 1.2), 0.05); }
            for (const [x, y] of [[0.72, 0.62], [-0.7, 0.64], [0.9, -0.24], [-0.9, -0.2], [0.93, 0.12], [-0.92, 0.18], [0.3, 0.9], [-0.28, 0.91], [0.02, 0.92], [0.5, -0.8], [-0.52, -0.79]]) add(x, y, K => K.round(x, y, 1.1), 0.05);
        },
        vientiane(K, add) {
            const g = [236, 188, 70], e = [214, 158, 50], w = [244, 236, 214];
            K.box(0, 0, 1.0, 1.0, 0, 0.05, w, { kind: 'pier', rows: 1, cols: 26, tier: -3 }); K.box(0, 0, 0.84, 0.84, 0.05, 0.16, g, { kind: 'arch', rows: 1, cols: 16, trim: e, tier: -2 }); K.box(0, 0, 0.88, 0.88, 0.16, 0.18, e, { kind: 'rail', rows: 1, cols: 30, tier: -1 }); K.box(0, 0, 0.6, 0.6, 0.18, 0.27, g, { kind: 'arch', rows: 1, cols: 12, trim: e });
            const stupa = (x, y, s) => { K.box(x, y, 0.07 * s, 0.07 * s, 0.18, 0.18 + 0.05 * s, e); K.dome(x, y, 0.036 * s, 0.18 + 0.05 * s, 0.07 * s, g, { n: 4, line: [[0.8, 0], [1.05, 0.3], [0.7, 0.8], [0.3, 1]] }); K.cone(4, x, y, 0.014 * s, 0, 0.18 + 0.12 * s, 0.18 + 0.27 * s, g); };
            for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { stupa(i * 0.117, s * 0.36, 1); if (Math.abs(i) < 3) stupa(s * 0.36, i * 0.117, 1); }
            K.box(0, 0, 0.46, 0.46, 0.27, 0.33, e, { taper: 0.9, tier: 1 }); K.cone(16, 0, 0, 0.24, 0.27, 0.33, 0.38, g, { tier: 2, star: 0.14 }); K.dome(0, 0, 0.25, 0.38, 0.3, g, { n: 16, tier: 3, line: [[0.92, 0], [1, 0.22], [0.96, 0.5], [0.8, 0.78], [0.52, 1]] });
            K.box(0, 0, 0.2, 0.2, 0.68, 0.72, e, { tier: 4 }); K.dome(0, 0, 0.13, 0.72, 0.5, g, { n: 4, tier: 5, line: [[0.76, 0], [1.05, 0.16], [0.98, 0.32], [0.7, 0.6], [0.36, 0.86], [0.2, 1]] }); K.box(0, 0, 0.05, 0.05, 1.22, 1.25, e, { tier: 6 }); K.cone(4, 0, 0, 0.022, 0, 1.25, 1.5, g, { tier: 7 });
            for (const [x, y] of [[0, -0.52], [0.52, 0], [-0.52, 0], [0, 0.52]]) add(x, y, K => { K.box(x, y, 0.15, 0.15, 0, 0.17, w, { kind: 'arch', rows: 1, cols: 1, trim: GOLD }); K.eave(x, y, 0.2, 0.2, 0.16, 0.24, 0.1, 0.1, [176, 62, 44], { lift: 0.025, cols: 5, trim: GOLD }); K.box(x, y, 0.09, 0.09, 0.23, 0.27, w); K.eave(x, y, 0.14, 0.14, 0.26, 0.36, 0.02, 0.02, [176, 62, 44], { lift: 0.025, cols: 4, trim: GOLD }); K.cone(5, x, y, 0.01, 0, 0.35, 0.46, GOLD); }, 0.12, true);
            add(0, -0.8, K => { K.box(0, -0.8, 0.07, 0.07, 0, 0.08, [196, 188, 172]); K.cone(8, 0, -0.8, 0.026, 0.018, 0.08, 0.2, [88, 82, 74]); K.dome(0, -0.8, 0.015, 0.2, 0.03, [88, 82, 74], { n: 6 }); }, 0.08);
            for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(s * 0.2, -0.66 - i * 0.1, K => K.cone(7, s * 0.2, -0.66 - i * 0.1, 0.026, 0, 0, 0.11, [70, 122, 62]), 0.04);
        },
        yangon(K, add) {
            const g = [240, 190, 66], e = [212, 154, 46], red = [168, 50, 40];
            K.cone(8, 0, 0, 0.62, 0.6, 0, 0.05, [238, 232, 218], { rot: Math.PI / 8, tier: -5 }); K.cone(8, 0, 0, 0.42, 0.4, 0.05, 0.13, g, { rot: Math.PI / 8, tier: -4, kind: 'pier', rows: 1, cols: 7, star: 0 });
            around(16, 0.44, (x, y) => { K.box(x, y, 0.045, 0.045, 0.05, 0.09, [244, 238, 224]); K.dome(x, y, 0.026, 0.09, 0.05, g, { n: 7 }); K.cone(5, x, y, 0.009, 0, 0.13, 0.22, g); }, 0.1);
            const p = [[0.36, 0.13], [0.33, 0.19], [0.3, 0.19], [0.27, 0.25], [0.245, 0.25], [0.225, 0.31]]; for (let i = 0; i < 5; i += 2) K.cone(16, 0, 0, p[i][0], p[i + 1][0], p[i][1], p[i + 1][1], i % 4 ? e : g, { tier: 1 + i, star: 0.07 });
            K.dome(0, 0, 0.225, 0.31, 0.36, g, { n: 24, tier: 7, line: [[1, 0], [0.98, 0.06], [0.8, 0.3], [0.68, 0.55], [0.55, 0.8], [0.4, 1]] }); K.cone(24, 0, 0, 0.16, 0.155, 0.45, 0.475, e, { tier: 8, open: 1 });
            for (let i = 0; i < 6; i++) K.cone(16, 0, 0, 0.1 - i * 0.009, 0.094 - i * 0.009, 0.67 + i * 0.032, 0.697 + i * 0.032, i % 2 ? e : g, { tier: 9 + i }); K.dome(0, 0, 0.062, 0.86, 0.26, g, { n: 14, tier: 16, line: [[0.8, 0], [1.06, 0.16], [0.9, 0.42], [0.5, 0.75], [0.26, 1]] });
            K.cone(12, 0, 0, 0.05, 0.03, 1.12, 1.15, e, { tier: 17 }); K.cone(12, 0, 0, 0.036, 0.014, 1.15, 1.23, g, { tier: 18 }); K.cone(5, 0, 0, 0.008, 0, 1.23, 1.38, g, { tier: 19 }); K.dome(0, 0, 0.012, 1.36, 0.024, [240, 248, 255], { n: 5, tier: 20, glow: 2 });
            for (const [x, y] of [[0, -0.56], [0.56, 0], [0, 0.56], [-0.56, 0]]) add(x, y, K => { K.box(x, y, 0.17, 0.14, 0, 0.12, [236, 206, 150], { kind: 'pier', rows: 1, cols: 5, trim: red }); let w = 0.24, z = 0.12; for (let i = 0; i < 4; i++) { K.eave(x, y, w, w * 0.86, z, z + 0.05, w * 0.6, w * 0.5, i % 2 ? [204, 150, 54] : red, { lift: 0.018, cols: 5, trim: GOLD }); z += 0.056; w *= 0.72; } K.cone(4, x, y, 0.024, 0, z - 0.01, z + 0.14, GOLD); }, 0.14, true);
            around(4, 0.52, (x, y) => add(x, y, K => { K.cone(8, x, y, 0.07, 0.06, 0.02, 0.09, [244, 238, 224], { star: 0.1 }); K.dome(x, y, 0.05, 0.09, 0.12, g, { n: 12, line: [[1, 0], [0.8, 0.4], [0.4, 1]] }); K.cone(6, x, y, 0.02, 0, 0.21, 0.36, g); }, 0.09, 2), Math.PI / 4);
        },
        borobudur(K, add) {
            const c = [150, 144, 132], d = [126, 120, 110];
            for (let i = 0; i < 5; i++) { const w = 1.0 - i * 0.12, z = i * 0.07; for (const [a, b] of [[1, 0.72], [0.72, 1], [0.88, 0.88]]) K.box(0, 0, w * a, w * b, z, z + 0.055, i % 2 ? c : d, { kind: 'brick', rows: 2, cols: Math.round(26 * a - i * 2), tier: i * 2 }); for (const [a, b] of [[1, 0.72], [0.72, 1], [0.88, 0.88]]) K.box(0, 0, w * a * 1.012, w * b * 1.012, z + 0.055, z + 0.07, [168, 162, 148], { tier: i * 2 + 1, kind: 'rail', rows: 1, cols: 24 }); }
            for (const [x, y] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) for (let i = 0; i < 10; i++) K.box(x * (0.53 - i * 0.03), y * (0.53 - i * 0.03), x ? 0.04 : 0.1, x ? 0.1 : 0.04, 0, 0.036 * (i + 1), [176, 168, 152], { tier: 10, gx: x * (0.53 - i * 0.03), gy: y * (0.53 - i * 0.03) });
            const bell = (x, y, z, s, t) => { K.cone(10, x, y, 0.034 * s, 0.034 * s, z, z + 0.012 * s, d, { tier: t }); K.dome(x, y, 0.031 * s, z + 0.012 * s, 0.05 * s, [158, 150, 138], { n: 10, tier: t, kind: 'x', rows: 1, cols: 1, line: [[1, 0], [0.92, 0.45], [0.45, 1]] }); K.cone(5, x, y, 0.009 * s, 0.004 * s, z + 0.062 * s, z + 0.1 * s, c, { tier: t }); };
            [[0.29, 16, 0.25], [0.21, 12, 0.17], [0.13, 8, 0.095]].forEach(([r, n, q], i) => { const z = 0.35 + i * 0.035; K.cone(28, 0, 0, r, r, z, z + 0.035, i % 2 ? c : [160, 154, 140], { tier: 11 + i * 2 }); around(n, q, (x, y) => bell(x, y, z + 0.035, 0.92, 12 + i * 2), i * 0.2); });
            K.cone(16, 0, 0, 0.075, 0.07, 0.455, 0.48, d, { tier: 18 }); K.dome(0, 0, 0.066, 0.48, 0.12, [166, 158, 144], { n: 16, tier: 19, line: [[1, 0], [0.96, 0.4], [0.7, 0.8], [0.36, 1]] }); K.box(0, 0, 0.034, 0.034, 0.6, 0.625, d, { tier: 20 }); K.cone(6, 0, 0, 0.016, 0.004, 0.625, 0.76, c, { tier: 21 });
            add(0.54, 0.66, K => { const x = 0.54, y = 0.66; K.cone(13, x, y, 0.26, 0.06, 0, 0.36, [86, 118, 80], { star: 0.12 }); K.cone(9, x, y, 0.06, 0.03, 0.36, 0.44, [120, 112, 100], { star: 0.12, tier: 1 }); K.dome(x + 0.02, y, 0.05, 0.47, 0.08, [226, 226, 228], { n: 7, tier: 2, ghost: true }); }, 0.27);
        },
        mayon(K, add) {
            const p = [[0.68, 0], [0.47, 0.1], [0.32, 0.25], [0.2, 0.46], [0.105, 0.7], [0.045, 0.9]], c = [[92, 140, 76], [84, 124, 72], [112, 112, 88], [122, 104, 92], [104, 90, 86]], a = [[82, 128, 70], [98, 128, 76], [98, 98, 82], [104, 90, 82], [142, 92, 74]];
            for (let i = 0; i < 5; i++) K.cone(26, 0, 0.06, p[i][0], p[i + 1][0], p[i][1], p[i + 1][1], c[i], { alt: a[i], star: 0.05, tier: i }); K.cone(10, 0, 0.06, 0.034, 0.026, 0.9, 0.902, [240, 116, 52], { tier: 5, glow: 2 });
            [[0.01, 0.94, 0.05], [0.045, 1.01, 0.07], [0.1, 1.08, 0.09], [0.18, 1.14, 0.1]].forEach(([x, z, r], i) => K.dome(x, 0.06, r, z - r * 0.4, r * 1.5, [236, 234, 234], { n: 8, tier: 6 + i, ghost: true, line: [[0.5, 0], [1, 0.35], [0.8, 0.75], [0, 1]] }));
            add(-0.28, -0.72, K => { const x = -0.28, y = -0.72, s = [128, 120, 108]; [[0.1, 0.12], [0.088, 0.24], [0.076, 0.33]].forEach(([w, z], i) => K.box(x, y, w, w, i ? [0, 0.12, 0.24][i] : 0, z, s, { kind: 'arch', rows: 1, cols: 1, tier: i })); K.cone(4, x, y, 0.05, 0.02, 0.33, 0.37, [98, 122, 78], { tier: 3 }); K.box(x + 0.13, y, 0.12, 0.03, 0, 0.06, s, { kind: 'brick', rows: 3, cols: 5, gx: x + 0.13 }); }, 0.18);
            for (const [x, y] of [[0.3, -0.76], [0.42, -0.7], [0.18, -0.82]]) add(x, y, K => { K.box(x, y, 0.06, 0.05, 0.03, 0.075, [206, 172, 112], { rows: 1, cols: 2, glow: 1 }); K.gable(x, y, 0.09, 0.08, 0.075, 0.125, [176, 140, 84], { kind: 'tile', rows: 1, cols: 6 }); }, 0.07);
        },
        everest(K, add) {
            const s = [244, 247, 252], b = [214, 224, 238], r = [112, 108, 114], peak = (K, x, y, w, h, n, q = 0) => crag(K, x, y, w, h, n + q * 10, { n, rough: 0.24, line: [[1, 0], [0.78, 0.14], [0.6, 0.3], [0.44, 0.47], [0.3, 0.64], [0.16, 0.83], [0, 1]], color: (k, a, t) => k > 4 ? (a > 0.5 ? s : b) : a > 0.52 + k * 0.09 ? r.map(v => v + t * 26 - 10) : t > 0.5 ? s : b });
            peak(K, 0, 0.14, 0.52, 1.24, 14, 0.2);
            add(0.46, 0.3, K => peak(K, 0.46, 0.3, 0.38, 0.86, 12, 0.5), 0.3, true); add(-0.5, 0.22, K => peak(K, -0.5, 0.22, 0.36, 0.74, 12), 0.3, true); add(0.1, 0.64, K => peak(K, 0.1, 0.62, 0.32, 0.6, 11, 0.3), 0.3, true); add(0.6, -0.2, K => peak(K, 0.6, -0.2, 0.26, 0.36, 10), 0.25); add(-0.62, -0.24, K => peak(K, -0.62, -0.24, 0.24, 0.32, 10, 0.4), 0.25);
            [[-0.16, -0.62, [240, 158, 40]], [0.0, -0.68, [226, 70, 54]], [0.15, -0.61, [240, 196, 52]], [-0.06, -0.8, [64, 138, 206]], [0.1, -0.79, [240, 158, 40]], [0.26, -0.72, [84, 172, 112]], [-0.24, -0.76, [226, 70, 54]]].forEach(([x, y, c], i) => add(x, y, K => { K.dome(x, y, 0.045, 0, 0.055, c, { n: 6, line: [[1, 0], [0.8, 0.6], [0, 1]], glow: i % 2 ? 2 : 0 }); K.box(x, y - 0.036, 0.018, 0.012, 0, 0.026, [60, 56, 60], { gy: y - 0.05 }); }, 0.05));
            add(-0.02, -0.5, K => { const cs = [[48, 104, 190], [244, 244, 240], [214, 58, 50], [56, 150, 84], [240, 200, 60]]; K.box(-0.02, -0.5, 0.06, 0.06, 0, 0.05, [142, 138, 136], { taper: 0.7 }); K.cone(4, -0.02, -0.5, 0.008, 0.006, 0.05, 0.24, [120, 96, 72]); for (const [ex, ey] of [[-0.4, -0.58], [0.38, -0.54], [0.12, -0.9]]) for (let i = 0; i < 10; i++) { const q = t => [mix(-0.02, ex, t), mix(-0.5, ey, t), mix(0.23, 0.02, t) - 0.12 * t * (1 - t)], a = q(i / 10), e = q((i + 0.8) / 10); K.add([K.face([[a[0], a[1], a[2] - 0.035], [e[0], e[1], e[2] - 0.035], e, a], cs[i % 5], { both: true })], (a[0] + e[0]) / 2, (a[1] + e[1]) / 2, a[2], { ghost: 2 }); } }, 0.05);
            [[-0.36, -0.68], [-0.4, -0.7], [-0.44, -0.72]].forEach(([x, y], i) => add(x, y, K => { K.cone(5, x, y, 0.009, 0.008, 0, 0.035, [214, 92, 40]); K.dome(x, y, 0.008, 0.035, 0.016, [240, 210, 180], { n: 5 }); }, 0.02));
        },
        sigiriya(K, add) {
            const r = [186, 128, 86], q = [160, 104, 72], g = [96, 142, 72];
            K.cone(16, 0, 0.08, 0.48, 0.36, 0, 0.14, [88, 134, 68], { star: 0.08, tier: -2 }); K.cone(15, 0, 0.08, 0.34, 0.27, 0.12, 0.34, r, { star: 0.08, sx: 1.15, sy: 0.86, alt: q, kind: 'pier', rows: 1, cols: 2, tier: -1 }); K.cone(15, 0, 0.08, 0.27, 0.3, 0.34, 0.56, [198, 140, 94], { star: 0.08, sx: 1.15, sy: 0.86, alt: r, kind: 'pier', rows: 1, cols: 3 }); K.cone(15, 0, 0.08, 0.3, 0.285, 0.56, 0.72, r, { star: 0.07, sx: 1.15, sy: 0.86, alt: q, kind: 'pier', rows: 1, cols: 2, top: g, tier: 1 });
            [[-0.12, 0.1, 0.24, 0.2, 0.05], [0.12, 0.06, 0.2, 0.16, 0.035], [-0.12, 0.12, 0.13, 0.1, 0.08]].forEach(([x, y, w, d, h], i) => K.box(x, y, w, d, 0.72, 0.72 + h, [196, 134, 98], { kind: 'brick', rows: 2, cols: 8, tier: 2 + i, top: [146, 160, 92] })); K.box(0.13, 0.05, 0.09, 0.06, 0.757, 0.76, [70, 140, 160], { tier: 5 });
            for (const [x, y] of [[0.24, 0.14], [-0.27, 0.02], [0.02, 0.2], [0.2, -0.06], [-0.02, -0.08]]) { K.cone(5, x, y, 0.007, 0.007, 0.72, 0.76, [104, 80, 56], { tier: 6 }); K.dome(x, y, 0.034, 0.75, 0.06, [84, 132, 64], { n: 7, tier: 7, line: [[0.6, 0], [1, 0.4], [0.7, 0.8], [0, 1]] }); }
            add(0, -0.34, K => {         // cửa Sư Tử: hai bàn chân và bậc thang lên đỉnh
                const s = [204, 146, 102]; for (const i of [-1, 1]) { K.box(i * 0.085, -0.34, 0.08, 0.13, 0, 0.09, s, { taper: 0.8 }); for (let j = -1; j <= 1; j++) K.cone(5, i * 0.085 + j * 0.026, -0.41, 0.016, 0.01, 0, 0.045, [222, 170, 124], { gy: -0.42 }); }
                for (let i = 0; i < 8; i++) K.box(0, -0.4 + i * 0.026, 0.075, 0.03, 0, 0.03 + i * 0.026, [214, 190, 156], { gy: -0.4 + i * 0.026 }); K.wire([[0, -0.2, 0.24], [0.1, -0.19, 0.42], [-0.02, -0.17, 0.58], [0.06, -0.14, 0.73]], [120, 124, 130], 0.014, { tier: 3 });
            }, 0.16, 2);
            for (const s of [-1, 1]) for (const [x, y] of [[0.12, -0.6], [0.12, -0.76], [0.4, -0.66]]) add(s * x, y, K => K.round(s * x, y, 0.8), 0.05);
        },
        samarkand(K, add) {
            const s = [226, 200, 152], t = [54, 142, 164], n = [40, 84, 142], v = [92, 196, 208];
            const madrasa = (x, y, face, dome) => K => {        // face: hướng cổng nhìn ra quảng trường (0 nam, 1 tây, -1 đông)
                const put = (u, w) => face === 0 ? [x + u, y - w] : [x - face * w, y - u * face], B = (u, w, a, b, z0, z1, c, o = {}) => { const [px, py] = put(u, w); K.box(px, py, face ? b : a, face ? a : b, z0, z1, c, { gx: px, gy: py, ...o }); };
                B(0, -0.06, 0.62, 0.2, 0, 0.2, s, { kind: 'arch', rows: 2, cols: 9, trim: t }); B(0, -0.06, 0.63, 0.21, 0.2, 0.215, t, { top: [214, 190, 146] });
                B(0, 0.05, 0.27, 0.07, 0, 0.4, [214, 186, 138], { kind: 'pier', rows: 1, cols: 5, trim: n }); B(0, 0.086, 0.22, 0.006, 0.02, 0.38, n); B(0, 0.091, 0.18, 0.006, 0, 0.37, [104, 170, 184], { kind: 'arch', rows: 1, cols: 1, trim: [240, 210, 120] }); B(0, 0.05, 0.28, 0.08, 0.4, 0.415, t, { top: [214, 190, 146] });
                for (const q of [-1, 1]) { const [mx, my] = put(q * 0.35, 0.03); K.cone(12, mx, my, 0.04, 0.03, 0, 0.5, s, { kind: 'x', rows: 7, cols: 1, trim: t }); K.cone(12, mx, my, 0.03, 0.046, 0.5, 0.54, n, { kind: 'pier', rows: 1, cols: 1, trim: v }); K.cone(12, mx, my, 0.046, 0.044, 0.54, 0.55, [240, 226, 190]); const [dx, dy] = put(q * 0.2, -0.05); if (dome > 1) { K.cone(12, dx, dy, 0.066, 0.066, 0.21, 0.29, s, { kind: 'pier', rows: 1, cols: 1, trim: n }); K.dome(dx, dy, 0.078, 0.29, 0.14, v, { n: 16, line: BUD, alt: [66, 172, 190] }); } }
                if (dome % 2) { const [dx, dy] = put(-0.2, -0.05); K.cone(16, dx, dy, 0.09, 0.09, 0.21, 0.31, s, { kind: 'pier', rows: 1, cols: 1, trim: n }); K.dome(dx, dy, 0.106, 0.31, 0.19, v, { n: 18, line: BUD, alt: [66, 172, 190] }); K.cone(5, dx, dy, 0.007, 0, 0.49, 0.56, GOLD); }
            };
            add(0, 0.42, madrasa(0, 0.42, 0, 1), 0.34, true); add(-0.5, -0.06, madrasa(-0.5, -0.06, -1, 0), 0.3, true); add(0.5, -0.06, madrasa(0.5, -0.06, 1, 2), 0.3, true);
            K.box(0, 0, 0.12, 0.12, 0.002, 0.014, [150, 196, 206]);
            for (const s2 of [-1, 1]) for (const y of [-0.52, -0.66]) add(s2 * 0.2, y, K => K.round(s2 * 0.2, y, 0.8), 0.05);
        },
        astana(K, add) {
            const w = [240, 242, 244];
            K.cone(20, 0, 0, 0.36, 0.36, 0, 0.03, [206, 204, 198], { tier: -2 }); K.cone(20, 0, 0, 0.22, 0.2, 0.03, 0.08, [120, 160, 184], { tier: -1, rows: 1, cols: 1, glow: 1, top: [200, 206, 208] }); K.cone(8, 0, 0, 0.05, 0.045, 0.08, 1.02, [176, 198, 214], { kind: 'x', rows: 11, cols: 1 });
            const prof = [[0.13, 0.08], [0.095, 0.3], [0.078, 0.55], [0.085, 0.76], [0.13, 0.94], [0.21, 1.1], [0.27, 1.24]];
            around(14, 1, (a, b, t) => { for (let i = 0; i < 6; i++) { const [r0, z0] = prof[i], [r1, z1] = prof[i + 1]; for (const q of i > 3 ? [-0.12, 0.12] : [0]) { const c0 = [a * r0, b * r0], c1 = [Math.cos(t + q * (i - 3)) * r1, Math.sin(t + q * (i - 3)) * r1]; K.wire([[...c0, z0], [...c1, z1]], w, 0.017, { gx: c0[0] * 1.2, gy: c0[1] * 1.2 }); } } });
            for (const [r, z] of [[0.1, 0.27], [0.08, 0.5], [0.083, 0.73]]) K.cone(16, 0, 0, r, r, z, z + 0.014, w, { open: 1 });
            K.dome(0, 0, 0.175, 1.0, 0.36, [240, 184, 58], { n: 18, tier: 0, line: [[0.3, 0], [0.72, 0.16], [0.96, 0.36], [1, 0.5], [0.94, 0.68], [0.7, 0.87], [0.34, 0.97], [0, 1]], alt: [252, 208, 92], glow: 2 });
            add(-0.52, 0.42, K => { const x = -0.52, y = 0.42; K.cone(24, x, y, 0.2, 0.2, 0, 0.03, [206, 204, 198]); for (let i = 0; i < 6; i++) { const r = 0.18 * (1 - i / 6.4), r1 = 0.18 * (1 - (i + 1) / 6.4); K.cone(20, x + i * 0.008, y, r, r1, 0.03 + i * 0.085, 0.03 + (i + 1) * 0.085, i % 2 ? [186, 214, 226] : [206, 228, 236], { kind: 'x', rows: 1, cols: 1, glow: 1, tier: i }); } K.cone(5, x + 0.05, y, 0.012, 0, 0.53, 0.72, STEEL, { tier: 7 }); }, 0.22);
            add(0.52, 0.42, K => { const x = 0.52, y = 0.42; K.box(x, y, 0.34, 0.16, 0, 0.17, w, { kind: 'pier', rows: 1, cols: 13 }); K.box(x, y, 0.2, 0.18, 0, 0.21, w, { rows: 3, cols: 5, glow: 1 }); K.cone(14, x, y, 0.07, 0.07, 0.21, 0.27, w, { kind: 'arch', rows: 1, cols: 1, glow: 1, tier: 1 }); K.dome(x, y, 0.075, 0.27, 0.09, [58, 132, 190], { n: 14, tier: 2 }); K.cone(5, x, y, 0.012, 0, 0.35, 0.52, GOLD, { tier: 3 }); }, 0.22);
            for (const s of [-1, 1]) add(s * 0.3, -0.62, K => { const x = s * 0.3; K.cone(12, x, -0.62, 0.075, 0.055, 0, 0.44, [222, 176, 70], { rows: 10, cols: 1, glow: 1 }); K.cone(12, x, -0.62, 0.055, 0.045, 0.44, 0.47, [240, 214, 130]); }, 0.1);
            for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(s * 0.12, -0.44 - i * 0.12, K => K.pine(s * 0.12, -0.44 - i * 0.12, 0.7), 0.04);
        },
        riyadh(K, add) {
            const g = [138, 172, 194], N = 13, W = z => 0.17 - 0.035 * (z / 1.42), D = z => 0.1 - 0.02 * (z / 1.42);
            K.cone(20, 0, 0, 0.3, 0.3, 0, 0.09, [216, 204, 180], { sx: 1.25, sy: 0.7, rows: 1, cols: 1, glow: 1, tier: -1 }); K.cone(18, 0, 0, 1, W(0.96) / W(0), 0.09, 0.96, g, { sx: W(0), sy: D(0), rows: 17, cols: 1, glow: 1 });
            for (let i = 0; i < N; i++) { const z0 = 0.96 + i * 0.46 / N, z1 = z0 + 0.46 / N, hole = z => 0.108 * Math.sqrt(Math.max(0, (z - 0.96) / 0.46)); for (const s of [-1, 1]) { const o0 = W(z0), o1 = W(z1), h0 = hole(z0), h1 = hole(z1), d0 = D(z0) * 0.8, P = (x, y, z) => [s * x, y, z], f = [[P(h0, -d0, z0), P(o0 * 0.8, -d0, z0), P(o1 * 0.8, -d0, z1), P(h1, -d0, z1)], [P(o0 * 0.8, d0, z0), P(h0, d0, z0), P(h1, d0, z1), P(o1 * 0.8, d0, z1)], [P(o0 * 0.8, -d0, z0), P(o0, 0, z0), P(o1, 0, z1), P(o1 * 0.8, -d0, z1)], [P(o0, 0, z0), P(o0 * 0.8, d0, z0), P(o1 * 0.8, d0, z1), P(o1, 0, z1)], [P(h0, d0, z0), P(h0, -d0, z0), P(h1, -d0, z1), P(h1, d0, z1)]].map((v, k) => K.face(s > 0 ? v : v.reverse(), k === 4 ? [206, 218, 226] : g, k < 4 && i % 2 ? { rows: 1, cols: 2, glow: 1 } : {})); K.add(f, s * 0.12, 0, z0, {}); } }
            K.box(0, 0, 0.27, 0.075, 1.42, 1.46, [214, 222, 228], { rows: 1, cols: 10, glow: 1, tier: 1 });
            add(-0.52, -0.3, K => { const x = -0.52, y = -0.3, c = [196, 188, 172]; K.box(x, y, 0.22, 0.22, 0, 0.72, c, { taper: 0.36, rows: 12, cols: 5, glow: 1 }); K.dome(x, y, 0.05, 0.72, 0.1, GOLD, { n: 12, line: [[0.4, 0], [0.9, 0.25], [1, 0.5], [0.8, 0.8], [0, 1]], glow: 2 }); for (const [i, j] of CORNERS) K.wire([[x + i * 0.11, y + j * 0.11, 0], [x + i * 0.04, y + j * 0.04, 0.73], [x, y, 1.0]], c, 0.014); }, 0.18);
            add(0.5, 0.36, K => { const x = 0.5, y = 0.36; [[0.13, 0], [0.12, 0.3], [0.1, 0.58]].forEach(([r, z], i) => K.cone(6, x, y, r, r * 0.95, z, z + 0.28, [160, 186, 200], { rows: 6, cols: 2, glow: 1, yaw: i * 0.3 })); K.cone(6, x, y, 0.09, 0, 0.86, 1.04, [186, 204, 214]); }, 0.16);
            add(0.42, -0.6, K => { const x = 0.42, y = -0.6, c = [206, 164, 114]; K.box(x, y, 0.26, 0.22, 0, 0.09, c, { kind: 'arch', rows: 1, cols: 6 }); for (const [i, j] of CORNERS) { K.cone(9, x + i * 0.12, y + j * 0.1, 0.038, 0.028, 0, 0.17, c, { gx: x + i * 0.12, gy: y + j * 0.1 }); K.cone(9, x + i * 0.12, y + j * 0.1, 0.03, 0.034, 0.17, 0.19, [226, 190, 140], { gx: x + i * 0.12, gy: y + j * 0.1, star: 0.2 }); } K.box(x, y, 0.09, 0.09, 0.09, 0.19, c, { rows: 1, cols: 2 }); }, 0.18);
        },
        petra(K, add) {
            const p = [222, 146, 108], q = [196, 118, 88], lite = [238, 176, 138];
            // mặt tiền tạc vào đá, quay về hướng nam
            K.box(0, 0.02, 0.62, 0.05, 0, 0.98, q, { gy: 0.06 }); K.box(0, -0.06, 0.6, 0.13, 0, 0.03, lite); K.box(0, -0.045, 0.52, 0.09, 0.03, 0.05, lite); K.box(0, 0, 0.13, 0.02, 0.05, 0.33, [96, 58, 48], { gy: -0.01 });
            for (let i = 0; i < 6; i++) { const x = -0.235 + i * 0.094; K.pillar(x, -0.06, 0.021, 0.05, 0.42, lite); if (i !== 2) K.box(x + 0.047, -0.008, 0.045, 0.012, 0.1, 0.3, i < 5 ? p : q, { gy: -0.02 }); }
            K.box(0, -0.045, 0.56, 0.1, 0.42, 0.47, p, { kind: 'pier', rows: 1, cols: 18 }); K.box(0, -0.045, 0.58, 0.12, 0.47, 0.485, lite);
            K.add([K.face([[-0.17, -0.106, 0.485], [0.17, -0.106, 0.485], [0, -0.106, 0.56]], p), K.face([[0.17, -0.106, 0.485], [0.17, 0, 0.485], [0, 0, 0.56], [0, -0.106, 0.56]], lite), K.face([[-0.17, 0, 0.485], [-0.17, -0.106, 0.485], [0, -0.106, 0.56], [0, 0, 0.56]], lite)], 0, -0.046, 0.486);
            for (const s of [-1, 1]) { K.box(s * 0.2, -0.03, 0.11, 0.09, 0.485, 0.75, p, { kind: 'pier', rows: 1, cols: 2 }); for (const i of [-1, 1]) K.pillar(s * 0.2 + i * 0.045, -0.07, 0.013, 0.5, 0.75, lite); K.box(s * 0.2, -0.035, 0.135, 0.11, 0.75, 0.785, lite); K.add([K.face([[s * 0.2 - 0.07, -0.09, 0.785], [s * 0.2 + 0.07, -0.09, 0.785], [s * 0.2 - s * 0.05, -0.09, 0.85]], p, { both: true })], s * 0.2, -0.08, 0.79); }
            K.cone(12, 0, -0.03, 0.06, 0.06, 0.5, 0.75, p, { kind: 'arch', rows: 1, cols: 1 }); around(8, 0.07, (x, y) => K.cone(6, x, y - 0.03, 0.011, 0.01, 0.5, 0.75, lite)); K.cone(14, 0, -0.03, 0.09, 0.09, 0.75, 0.785, lite); K.cone(14, 0, -0.03, 0.082, 0.02, 0.785, 0.86, p); K.dome(0, -0.03, 0.026, 0.86, 0.06, lite, { n: 9, line: [[0.6, 0], [1, 0.45], [0.7, 0.8], [0, 1]] });
            const rock = (x, y, w, d, h, n, rot) => add(x, y, K => { crag(K, x, y, w, h, n + rot * 10, { n: n + 3, sy: d / w, rough: 0.16, line: [[1.02, 0], [1, 0.16], [0.95, 0.34], [0.97, 0.5], [0.9, 0.68], [0.84, 0.84], [0.62, 0.95], [0.3, 1]], color: (k, a, t) => (k % 2 ? p : [206, 126, 92]).map((v, i) => v * (0.88 + t * 0.2) + (k === 3 ? 14 : 0)) }); }, Math.max(w, d) * 0.8, true);
            rock(0.02, 0.36, 0.52, 0.32, 1.24, 13, 0.1); rock(-0.58, 0.16, 0.3, 0.34, 1.02, 11, 0.4); rock(0.6, 0.12, 0.28, 0.36, 1.1, 11, 0.8); rock(-0.66, -0.36, 0.2, 0.22, 0.62, 9, 0.3); rock(0.7, -0.4, 0.17, 0.2, 0.5, 9, 0);
            for (const [x, y] of [[-0.24, -0.42], [-0.1, -0.48], [0.26, -0.36]]) add(x, y, K => {         // lạc đà
                const c = [196, 150, 96]; for (const [i, j] of CORNERS) K.box(x + i * 0.03, y + j * 0.012, 0.009, 0.009, 0, 0.055, c); K.box(x, y, 0.085, 0.034, 0.05, 0.085, c); K.dome(x - 0.005, y, 0.022, 0.08, 0.03, [180, 60, 52], { n: 6 }); K.wire([[x + 0.04, y, 0.075], [x + 0.06, y, 0.08], [x + 0.068, y, 0.12]], c, 0.014); K.box(x + 0.078, y, 0.03, 0.014, 0.115, 0.13, c);
            }, 0.07);
        },
        reykjavik(K, add) {
            const c = [206, 208, 206], d = [186, 190, 190];
            K.box(0, 0, 0.17, 0.17, 0, 0.98, c, { kind: 'pier', rows: 1, cols: 5 }); K.box(0, 0, 0.13, 0.13, 0.98, 1.12, d, { kind: 'arch', rows: 1, cols: 3, glow: 1 }); K.box(0, 0, 0.13, 0.13, 1.12, 1.34, [150, 160, 166], { taper: 0.05, kind: 'pier', rows: 1, cols: 3 }); K.wire([[0, 0, 1.33], [0, 0, 1.46]], WHITE, 0.012); K.wire([[-0.03, 0, 1.41], [0.03, 0, 1.41]], WHITE, 0.012); K.box(0, -0.088, 0.06, 0.012, 0, 0.12, [110, 76, 54], { gy: -0.1 }); K.box(0, -0.088, 0.05, 0.01, 0.2, 0.62, [104, 124, 142], { gy: -0.1, kind: 'arch', rows: 1, cols: 1, glow: 1 });
            for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const h = 0.92 * Math.pow(0.77, i) + 0.02, x = s * (0.1 + i * 0.034); K.box(x, 0.01 + i * 0.003, 0.03, 0.12 - i * 0.006, 0, h, i % 2 ? d : c); K.cone(4, x, 0.01 + i * 0.003, 0.02, 0, h, h + 0.035, WHITE); }        // những cột bậc như đá bazan
            add(0, 0.3, K => { K.box(0, 0.32, 0.2, 0.46, 0, 0.3, c, { kind: 'arch', rows: 1, cols: 8, glow: 1 }); K.gable(0, 0.32, 0.46, 0.22, 0.3, 0.42, [150, 158, 162], { ns: true, end: c, kind: 'tile', rows: 1, cols: 10 }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) K.box(s * 0.12, 0.14 + i * 0.075, 0.03, 0.022, 0, 0.27, d); }, 0.26, true);
            add(0, 0.58, K => { K.cone(14, 0, 0.58, 0.13, 0.13, 0, 0.32, c, { kind: 'arch', rows: 1, cols: 1, glow: 1 }); K.dome(0, 0.58, 0.135, 0.32, 0.15, [164, 172, 176], { n: 14, kind: 'pier', rows: 1, cols: 1 }); }, 0.15, true);
            add(0, -0.42, K => { K.cone(8, 0, -0.42, 0.06, 0.045, 0, 0.09, [170, 140, 128], { sx: 0.8, sy: 1.4 }); K.cone(7, 0, -0.42, 0.022, 0.014, 0.09, 0.2, [84, 120, 106]); K.dome(0, -0.42, 0.012, 0.2, 0.025, [84, 120, 106], { n: 6 }); }, 0.1);
            add(-0.55, 0.56, K => { crag(K, -0.55, 0.56, 0.2, 0.3, 4, { color: SNOWY }); }, 0.22);
        },
        borgund(K, add) {
            const w = [122, 76, 48], d = [92, 58, 40], t = { kind: 'tile', rows: 1, cols: 10 };
            K.box(0, 0, 0.56, 0.4, 0, 0.03, [150, 146, 138]); K.box(0, 0, 0.5, 0.34, 0.03, 0.14, w, { kind: 'arch', rows: 1, cols: 9 }); K.eave(0, 0, 0.6, 0.44, 0.13, 0.24, 0.36, 0.2, d, { lift: 0, cols: 12 }); K.box(0, 0, 0.36, 0.22, 0.22, 0.36, w, { kind: 'pier', rows: 1, cols: 10 }); K.gable(0, 0, 0.44, 0.32, 0.35, 0.58, d, { ...t, end: w });
            K.box(0, 0, 0.13, 0.13, 0.5, 0.66, w, { kind: 'arch', rows: 1, cols: 2 }); K.eave(0, 0, 0.18, 0.18, 0.65, 0.74, 0.08, 0.08, d, { lift: 0, cols: 5 }); K.box(0, 0, 0.075, 0.075, 0.73, 0.81, w, { kind: 'pier', rows: 1, cols: 3 }); K.eave(0, 0, 0.12, 0.12, 0.8, 0.86, 0.05, 0.05, d, { lift: 0, cols: 4 }); K.box(0, 0, 0.055, 0.055, 0.85, 1.12, d, { taper: 0.05 }); K.wire([[0, 0, 1.1], [0, 0, 1.2]], GOLD, 0.01);
            for (const s of [-1, 1]) { K.wire([[s * 0.21, 0, 0.57], [s * 0.25, 0, 0.64], [s * 0.3, 0, 0.65]], d, 0.018); K.box(s * 0.3, 0, 0.13, 0.13, 0.03, 0.14, w, { kind: 'arch', rows: 1, cols: 2, gx: s * 0.3 }); K.gable(s * 0.3, 0, 0.16, 0.17, 0.14, 0.25, d, { ...t, cols: 5, end: w, gx: s * 0.3 }); }
            K.box(0, -0.21, 0.1, 0.1, 0.03, 0.14, w, { kind: 'arch', rows: 1, cols: 1, gy: -0.21 }); K.gable(0, -0.21, 0.13, 0.14, 0.14, 0.27, d, { ns: true, ...t, cols: 5, end: w, gy: -0.21 });
            const mount = (x, y, r, h) => add(x, y, K => crag(K, x, y, r, h, x * 10, { color: SNOWY }), r * 0.85);
            mount(-0.3, 0.66, 0.3, 0.6); mount(0.22, 0.7, 0.26, 0.46); mount(0.62, 0.5, 0.25, 0.52);
            for (const [x, y] of [[-0.42, -0.2], [-0.36, -0.3], [0.4, -0.26], [0.3, -0.34]]) add(x, y, K => K.box(x, y, 0.022, 0.01, 0, 0.045, [170, 168, 162]), 0.03);
            add(0.2, -0.76, K => {         // thuyền Viking
                const x = 0.2, y = -0.76, h = [116, 76, 48]; K.cone(8, x, y, 0.07, 0.09, 0.002, 0.03, h, { sx: 1.35, sy: 0.36 }); for (const s of [-1, 1]) K.wire([[x + s * 0.11, y, 0.03], [x + s * 0.135, y, 0.075]], h, 0.013); K.wire([[x, y, 0.03], [x, y, 0.19]], h, 0.009); K.add([0, 1, 2, 3].map(i => K.face([[x - 0.06 + i * 0.03, y - 0.004, 0.075], [x - 0.03 + i * 0.03, y - 0.004, 0.075], [x - 0.03 + i * 0.03, y, 0.175], [x - 0.06 + i * 0.03, y, 0.175]], i % 2 ? [240, 236, 224] : [196, 56, 46], { both: true })), x, y - 0.001, 0.08);
            }, 0.14);
        },
        kinderdijk(K, add) {
            const mill = (K, x, y, s, a) => {
                const b = [168, 96, 70], th = [142, 116, 82];
                K.cone(8, x, y, 0.13 * s, 0.12 * s, 0, 0.13 * s, b, { rot: Math.PI / 8, kind: 'brick', rows: 3, cols: 4 }); K.cone(8, x, y, 0.175 * s, 0.175 * s, 0.17 * s, 0.185 * s, [214, 206, 190], { rot: Math.PI / 8 }); K.cone(8, x, y, 0.118 * s, 0.066 * s, 0.185 * s, 0.6 * s, th, { rot: Math.PI / 8, rows: 5 }); K.box(x, y - 0.1 * s, 0.03 * s, 0.01, 0.3 * s, 0.36 * s, WHITE, { gy: y - 0.09 * s, rows: 1, cols: 1, glow: 1 });
                K.dome(x, y, 0.08 * s, 0.6 * s, 0.11 * s, [104, 84, 62], { n: 9 }); K.box(x, y - 0.08 * s, 0.024 * s, 0.1 * s, 0.645 * s, 0.67 * s, [70, 54, 42], { gy: y - 0.08 * s });
                const Y = y - 0.135 * s, Z = 0.658 * s; for (let k = 0; k < 4; k++) { const q = a + k * TAU / 4, u = [Math.cos(q), Math.sin(q)], v = [-u[1], u[0]], P = (l, m) => [x + (u[0] * l + v[0] * m) * s, Y, Z + (u[1] * l + v[1] * m) * s]; K.wire([P(0, 0), P(0.43, 0)], [92, 62, 44], 0.014 * s, { gx: x, gy: Y }); K.add([K.face([P(0.08, 0), P(0.42, 0), P(0.42, 0.075), P(0.08, 0.06)], [240, 232, 214], { both: true, kind: 'rail', rows: 1, cols: 7 })], x, Y, Z); }
            };
            mill(K, 0, 0, 1.25, 0.5); add(-0.5, 0.42, K => mill(K, -0.5, 0.42, 0.9, 0.9), 0.18, true); add(0.52, 0.46, K => mill(K, 0.52, 0.46, 0.8, 0.2), 0.17, true);
            const colors = [[226, 62, 70], [250, 206, 70], [238, 128, 178], [156, 92, 186], [250, 150, 62]]; colors.forEach((c, i) => { const y = -0.52 - i * 0.062; for (let k = 0; k < 3; k++) { const x = 0.1 + k * 0.17; if (Math.hypot(x + 0.1, y) < 0.95) add(x + 0.05, y, K => { for (let j = 0; j < 4; j++) K.box(x + j * 0.042, y, 0.036, 0.034, 0, 0.026, c, { taper: 0.7 }); }, 0.09); } });
            for (const [x, y] of [[-0.5, -0.5], [-0.38, -0.62], [-0.62, -0.62]]) add(x, y, K => { K.box(x, y, 0.06, 0.03, 0.02, 0.05, [246, 246, 242]); K.box(x + 0.012, y, 0.02, 0.031, 0.024, 0.05, [50, 46, 46]); K.box(x + 0.037, y, 0.02, 0.018, 0.035, 0.057, [50, 46, 46]); for (const [i, j] of CORNERS) K.box(x + i * 0.022, y + j * 0.01, 0.006, 0.006, 0, 0.022, [50, 46, 46]); }, 0.05);
            add(-0.12, -0.34, K => K.boat(-0.12, -0.34, 0.1), 0.05);
        },
        lisbon(K, add) {
            const c = [234, 222, 196], d = [212, 198, 170], hut = (K, x, y, z, s) => { K.cone(8, x, y, 0.018 * s, 0.032 * s, z - 0.04 * s, z, d); K.cone(8, x, y, 0.032 * s, 0.032 * s, z, z + 0.055 * s, c, { kind: 'arch', rows: 1, cols: 1 }); K.dome(x, y, 0.035 * s, z + 0.055 * s, 0.05 * s, [226, 212, 182], { n: 8, kind: 'pier', rows: 1, cols: 1 }); K.cone(4, x, y, 0.006 * s, 0, z + 0.1 * s, z + 0.13 * s, d); };
            K.box(0, 0.13, 0.27, 0.23, 0, 0.78, c, { kind: 'brick', rows: 15, cols: 5 }); K.box(0, 0.13, 0.29, 0.25, 0.38, 0.4, d, { open: 1 }); K.box(0, 0.13, 0.29, 0.25, 0.56, 0.575, d, { open: 1 }); K.box(0, -0.0, 0.2, 0.06, 0.4, 0.5, c, { kind: 'arch', rows: 1, cols: 5, gy: -0.01 }); K.box(0, 0.0, 0.21, 0.07, 0.5, 0.515, d, { gy: -0.01 }); for (const x of [-0.07, 0.07]) K.box(x, 0.012, 0.04, 0.008, 0.6, 0.7, [90, 82, 76], { gy: -0.01, kind: 'arch', rows: 1, cols: 1, glow: 1 });
            K.box(0, 0.13, 0.31, 0.27, 0.78, 0.8, d); for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) { K.box(i * 0.06, 0.13 + s * 0.125, 0.035, 0.015, 0.8, 0.84, c, { gy: 0.13 + s * 0.12 }); K.box(s * 0.145, 0.13 + i * 0.052, 0.015, 0.03, 0.8, 0.84, c, { gx: s * 0.14, gy: 0.13 + i * 0.05 }); } for (const [i, j] of CORNERS) hut(K, i * 0.145, 0.13 + j * 0.125, 0.8, 1.1); K.box(0, 0.14, 0.17, 0.14, 0.8, 0.93, c, { kind: 'arch', rows: 1, cols: 3 }); for (const [i, j] of CORNERS) hut(K, i * 0.085, 0.14 + j * 0.07, 0.93, 0.7);
            add(0, -0.2, K => {        // pháo đài thấp nhô ra sông
                const pts = [[-0.24, 0.16], [-0.27, -0.12], [-0.13, -0.28], [0.13, -0.28], [0.27, -0.12], [0.24, 0.16]].map(([a, b]) => [a, b - 0.17]), n = 6; K.add([...pts.map((p, i) => { const q = pts[(i + 1) % n]; return K.face([[...p, 0], [...q, 0], [...q, 0.21], [...p, 0.21]], c, { kind: 'arch', rows: 1, cols: 5 }); }), K.face(pts.map(p => [...p, 0.21]), [214, 202, 176])], 0, -0.2, 0);
                for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if (i < 5) for (let j = 1; j < 6; j++) K.box(mix(p[0], q[0], j / 6), mix(p[1], q[1], j / 6), 0.026, 0.026, 0.21, 0.255, [238, 226, 202]); hut(K, p[0], p[1], 0.22, 1.05); } K.box(0, -0.2, 0.12, 0.1, 0.21, 0.212, [120, 104, 88]);
            }, 0.32, true);
            add(0, 0.4, K => { K.box(0, 0.42, 0.07, 0.34, 0.05, 0.075, [150, 112, 80], { kind: 'rail', rows: 1, cols: 12 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) K.box(s * 0.03, 0.3 + i * 0.08, 0.01, 0.01, 0, 0.05, [110, 82, 60]); }, 0.12);
            for (const [x, y, s] of [[-0.56, -0.44, 1.2], [0.56, -0.3, 1], [0.32, -0.76, 0.9]]) add(x, y, K => sail(K, x, y, s), 0.07);
        },
        budapest(K, add) {
            const w = [240, 232, 214], r = [150, 72, 56], o = { kind: 'arch', glow: 1 }, spike = (x, y, z, s = 1) => { K.box(x, y, 0.024 * s, 0.024 * s, z - 0.05 * s, z, w); K.cone(4, x, y, 0.017 * s, 0, z, z + 0.09 * s, w); };
            K.box(0, 0, 1.2, 0.26, 0, 0.04, [206, 196, 176], { tier: -1 }); for (const s of [-1, 1]) { K.box(s * 0.36, 0, 0.42, 0.2, 0.04, 0.26, w, { ...o, rows: 3, cols: 12, gx: s * 0.36 }); K.gable(s * 0.36, 0, 0.42, 0.21, 0.26, 0.36, r, { kind: 'tile', rows: 1, cols: 16, gx: s * 0.36 }); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) spike(s * (0.19 + i * 0.068), q * 0.1, 0.27, 0.9); K.box(s * 0.56, 0, 0.13, 0.26, 0.04, 0.3, w, { ...o, rows: 3, cols: 4, gx: s * 0.56 }); K.cone(4, s * 0.56, 0, 0.12, 0.03, 0.3, 0.46, r, { gx: s * 0.56, kind: 'tile', rows: 1, cols: 4 }); for (const [i, j] of CORNERS) spike(s * 0.56 + i * 0.06, j * 0.12, 0.33, 1.3); K.box(s * 0.17, -0.03, 0.075, 0.075, 0.04, 0.52, w, { ...o, rows: 5, cols: 2, gx: s * 0.17, gy: -0.03 }); K.cone(8, s * 0.17, -0.03, 0.046, 0, 0.52, 0.74, r, { gx: s * 0.17, gy: -0.03 }); for (const [i, j] of CORNERS) spike(s * 0.17 + i * 0.036, -0.03 + j * 0.036, 0.54); }
            K.box(0, 0, 0.27, 0.32, 0.04, 0.34, w, { ...o, rows: 3, cols: 6 }); K.cone(16, 0, 0, 0.155, 0.15, 0.34, 0.54, w, { ...o, rows: 2, cols: 1 }); around(16, 0.16, (x, y) => spike(x, y, 0.54, 0.95), 0); K.dome(0, 0, 0.15, 0.54, 0.27, r, { n: 16, tier: 1, alt: [168, 86, 66], line: [[1, 0], [0.95, 0.28], [0.8, 0.58], [0.5, 0.86], [0.22, 1]] }); K.cone(8, 0, 0, 0.036, 0.032, 0.81, 0.88, w, { tier: 2, ...o, rows: 1, cols: 1 }); K.cone(8, 0, 0, 0.036, 0, 0.88, 1.12, r, { tier: 3 }); K.dome(0, 0, 0.012, 1.11, 0.024, RED, { n: 5, tier: 4, glow: 2 });
            add(0.72, -0.6, K => {          // cầu Xích
                const x = 0.6, c = [214, 206, 188]; K.box(x, -0.56, 0.07, 0.62, 0.06, 0.08, [120, 124, 128]); for (const y of [-0.42, -0.72]) { K.box(x, y, 0.1, 0.05, 0, 0.27, c, { kind: 'arch', rows: 1, cols: 1, gy: y }); K.box(x, y, 0.115, 0.065, 0.27, 0.3, c, { gy: y }); } for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const q = i => { const y = -0.27 - i * 0.05, a = Math.min(Math.abs(y + 0.42), Math.abs(y + 0.72)); return [x + s * 0.036, y, 0.27 - a * 1.25 + (y < -0.42 && y > -0.72 ? 0.6 * a * a : 0)]; }; K.wire([q(i), q(i + 1)], [96, 104, 108], 0.009); }
            }, 0.1);
            add(-0.3, -0.52, K => K.boat(-0.3, -0.52, 0, 1.5), 0.08); add(0.24, -0.62, K => K.boat(0.24, -0.62, 0.1, 1), 0.06);
        },
        kyiv(K, add) {
            const b = [104, 164, 212], w = [246, 246, 242], g = [240, 190, 62], O = { kind: 'arch', trim: w, glow: 1 };
            K.box(0, 0, 0.62, 0.5, 0, 0.03, [206, 202, 194], { tier: -2 }); K.box(0, 0, 0.54, 0.42, 0.03, 0.4, b, { ...O, rows: 2, cols: 6, tier: -1 }); K.box(0, 0, 0.55, 0.43, 0.2, 0.215, w, { open: 1, tier: -1 }); K.box(0, 0, 0.57, 0.45, 0.4, 0.42, w, { tier: -1, top: [122, 150, 172] });
            for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) { K.box(i * 0.135, s * 0.216, 0.02, 0.02, 0.03, 0.4, w, { gy: s * 0.24, tier: -1 }); K.cone(12, i * 0.108, s * 0.2, 0.05, 0.05, 0.4, 0.43, b, { gy: s * 0.2 }); }
            for (const x of [-0.18, 0.18]) K.add([K.face([[x - 0.07, -0.226, 0.42], [x + 0.07, -0.226, 0.42], [x + 0.04, -0.226, 0.5], [x - 0.04, -0.226, 0.5]], b, { both: true }), K.face([[x - 0.04, -0.226, 0.5], [x + 0.04, -0.226, 0.5], [x, -0.226, 0.54]], w, { both: true })], x, -0.23, 0.42);
            const dome = (K, x, y, r, z, h) => { K.cone(12, x, y, r * 0.78, r * 0.78, z, z + h, b, { ...O, rows: 1, cols: 1 }); K.cone(12, x, y, r * 0.88, r * 0.88, z + h, z + h + 0.012, w); K.dome(x, y, r, z + h + 0.012, r * 2, g, { n: 16, line: [[0.78, 0], [1, 0.22], [0.94, 0.44], [0.6, 0.66], [0.26, 0.8], [0.2, 0.9], [0, 1]], alt: [226, 170, 48] }); K.wire([[x, y, z + h + r * 1.95], [x, y, z + h + r * 1.95 + 0.09]], g, 0.009); K.wire([[x - 0.02, y, z + h + r * 1.95 + 0.06], [x + 0.02, y, z + h + r * 1.95 + 0.06]], g, 0.009); };
            for (const [i, j] of CORNERS) dome(K, i * 0.18, j * 0.13, 0.068, 0.42, 0.12); dome(K, 0, 0, 0.115, 0.42, 0.22); for (const s of [-1, 1]) dome(K, s * 0.235, 0.0, 0.05, 0.42, 0.06);
            add(0, -0.56, K => { const y = -0.56; [[0.19, 0.2], [0.165, 0.4], [0.14, 0.58]].forEach(([q, z], i) => { K.box(0, y, q, q, i ? [0, 0.2, 0.4][i] : 0, z, b, { ...O, rows: 1, cols: i ? 2 : 1 }); K.box(0, y, q * 1.08, q * 1.08, z - 0.012, z, w); }); dome(K, 0, y, 0.085, 0.58, 0.08); }, 0.14, true);
            for (const s of [-1, 1]) add(s * 0.34, -0.56, K => K.box(s * 0.34, -0.56, 0.42, 0.04, 0, 0.1, [240, 236, 226], { kind: 'pier', rows: 1, cols: 12 }), 0.16);
        },
        casablanca(K, add) {
            const c = [226, 206, 172], t = [54, 138, 116], d = [206, 180, 142];
            K.box(0, 0, 0.22, 0.22, 0, 1.08, c, { kind: 'arch', rows: 7, cols: 3, trim: t }); for (const z of [0.42, 0.74]) K.box(0, 0, 0.226, 0.226, z, z + 0.03, t, { open: 1 }); K.box(0, 0, 0.23, 0.23, 1.0, 1.1, t, { kind: 'pier', rows: 1, cols: 7, trim: [214, 232, 214] }); K.box(0, 0, 0.245, 0.245, 1.1, 1.125, c); for (const [i, j] of CORNERS) K.box(i * 0.1, j * 0.1, 0.035, 0.035, 1.125, 1.165, c);
            K.box(0, 0, 0.12, 0.12, 1.125, 1.34, c, { kind: 'arch', rows: 1, cols: 1, trim: t }); K.box(0, 0, 0.13, 0.13, 1.32, 1.35, t); K.cone(4, 0, 0, 0.085, 0, 1.35, 1.46, [60, 152, 126]); for (let i = 0; i < 3; i++) K.dome(0, 0, 0.024 - i * 0.005, 1.44 + i * 0.045, 0.045, GOLD, { n: 7 }); K.box(0, -0.114, 0.1, 0.01, 0, 0.12, [96, 74, 56], { gy: -0.12, kind: 'arch', rows: 1, cols: 1 });
            add(0, 0.38, K => { const y = 0.38; K.box(0, y, 0.92, 0.38, 0, 0.23, c, { kind: 'arch', rows: 1, cols: 13, trim: t, glow: 1 }); K.box(0, y, 0.94, 0.4, 0.23, 0.25, [240, 230, 206]); K.box(0, y, 0.8, 0.26, 0.25, 0.33, c, { kind: 'arch', rows: 1, cols: 14, glow: 1 }); K.gable(0, y, 0.84, 0.3, 0.33, 0.44, [58, 142, 110], { kind: 'tile', rows: 1, cols: 26, end: c }); for (const x of [-0.36, 0.36]) { K.box(x, y - 0.2, 0.13, 0.03, 0, 0.29, d, { kind: 'arch', rows: 1, cols: 1, trim: t, gy: y - 0.22 }); K.gable(x, y - 0.2, 0.15, 0.05, 0.29, 0.33, [58, 142, 110], { gy: y - 0.22 }); } }, 0.5, true);
            for (const s of [-1, 1]) add(s * 0.56, -0.12, K => { K.box(s * 0.56, -0.12, 0.09, 0.44, 0, 0.12, c, { kind: 'arch', rows: 1, cols: 7 }); K.gable(s * 0.56, -0.12, 0.45, 0.11, 0.12, 0.16, [58, 142, 110], { ns: true, kind: 'tile', rows: 1, cols: 14 }); }, 0.2, 2);
            for (const s of [-1, 1]) add(s * 0.24, -0.3, K => { K.cone(8, s * 0.24, -0.3, 0.05, 0.05, 0, 0.018, [84, 160, 150]); K.cone(8, s * 0.24, -0.3, 0.014, 0.024, 0.018, 0.05, c); }, 0.07);
        },
        djenne(K, add) {
            const c = [206, 158, 108], d = [184, 136, 90], egg = [250, 244, 228];
            K.box(0, 0, 1.0, 0.66, 0, 0.06, [190, 146, 100], { taper: 0.97 }); K.box(0, 0.05, 0.86, 0.46, 0.06, 0.32, c); K.box(0, 0.05, 0.8, 0.4, 0.32, 0.322, d); for (let i = -4; i <= 4; i++) for (const q of [-0.06, 0.1]) K.cone(6, i * 0.085, 0.06 + q, 0.012, 0.01, 0.32, 0.335, [230, 196, 150]);
            for (const s of [-1, 1]) for (let i = 0; i <= 14; i++) { const x = -0.42 + i * 0.06; if (s < 0 && Math.min(Math.abs(x), Math.abs(Math.abs(x) - 0.26)) < 0.07) continue; K.box(x, 0.05 + s * 0.235, 0.026, 0.035, 0.06, 0.34, d, { gy: 0.05 + s * 0.25 }); K.cone(6, x, 0.05 + s * 0.235, 0.018, 0.004, 0.34, 0.4, c, { gy: 0.05 + s * 0.25 }); }
            for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = -0.13 + i * 0.06; K.box(s * 0.435, y, 0.035, 0.026, 0.06, 0.34, d, { gx: s * 0.46, gy: y }); K.cone(6, s * 0.435, y, 0.018, 0.004, 0.34, 0.4, c, { gx: s * 0.46, gy: y }); }
            for (const [x, h, w] of [[0, 0.66, 0.15], [-0.26, 0.54, 0.13], [0.26, 0.54, 0.13]]) { const y = -0.22; K.box(x, y, w, 0.12, 0.06, h, c, { taper: 0.86, gy: -0.24 }); K.box(x, y - 0.064, w * 0.34, 0.012, 0.06, h * 0.82, d, { gy: -0.33 }); for (const i of [-1, 1]) { K.box(x + i * w * 0.4, y - 0.06, 0.028, 0.03, 0.06, h * 0.98, d, { gy: -0.32 }); K.cone(6, x + i * w * 0.36, y - 0.04, 0.018, 0.003, h * 0.98, h + 0.06, c, { gy: -0.31 }); } K.cone(8, x, y, w * 0.36, w * 0.1, h, h + 0.13, c, { gy: -0.25 }); K.dome(x, y, 0.017, h + 0.125, 0.036, egg, { n: 7, gy: -0.25 }); for (let k = 0; k < 4; k++) for (const i of [-0.34, -0.12, 0.12, 0.34]) K.wire([[x + i * w, -0.27, h * (0.36 + k * 0.17)], [x + i * w, -0.325, h * (0.36 + k * 0.17)]], [92, 64, 42], 0.008, { gy: -0.34 }); K.box(x, -0.287, w * 0.26, 0.006, 0.06, 0.18, [96, 66, 46], { gy: -0.345 }); }
            for (let k = 0; k < 2; k++) for (let i = 0; i <= 14; i++) { const x = -0.39 + i * 0.06; K.wire([[x, 0.28, 0.2 + k * 0.09], [x, 0.335, 0.2 + k * 0.09]], [92, 64, 42], 0.007, { gy: 0.34 }); if (Math.min(Math.abs(x), Math.abs(Math.abs(x) - 0.26)) > 0.08) K.wire([[x, -0.18, 0.2 + k * 0.09], [x, -0.235, 0.2 + k * 0.09]], [92, 64, 42], 0.007, { gy: -0.26 }); }
            for (let i = 0; i < 3; i++) K.box(0, -0.34 - i * 0.03, 0.24, 0.034, 0, 0.052 - i * 0.017, [200, 156, 110], { gy: -0.36 - i * 0.03 });
            [[-0.3, -0.56, [206, 70, 56]], [-0.16, -0.6, [66, 124, 180]], [0.14, -0.58, [240, 190, 70]], [0.3, -0.6, [74, 150, 104]], [0.44, -0.54, [214, 104, 60]]].forEach(([x, y, k]) => add(x, y, K => { for (const [i, j] of CORNERS) K.box(x + i * 0.035, y + j * 0.028, 0.006, 0.006, 0, 0.065, [120, 86, 58]); K.cone(4, x, y, 0.07, 0.02, 0.062, 0.088, k); K.box(x, y, 0.05, 0.035, 0, 0.025, [196, 160, 110], { gy: y - 0.001 }); }, 0.07));
        },
        kilimanjaro(K, add) {
            const p = [[0.72, 0], [0.54, 0.14], [0.39, 0.33], [0.26, 0.56], [0.16, 0.7]], c = [[132, 146, 84], [104, 128, 78], [126, 112, 96], [240, 245, 252]], a = [[120, 136, 78], [94, 118, 72], [108, 98, 90], [212, 222, 236]];
            for (let i = 0; i < 4; i++) K.cone(24, 0, 0.16, p[i][0], p[i + 1][0], p[i][1], p[i + 1][1], c[i], { alt: a[i], star: i === 3 ? 0.13 : 0.07, sy: 0.82, tier: i, top: i === 3 ? [250, 252, 255] : c[i] }); K.cone(12, 0, 0.16, 0.08, 0.06, 0.701, 0.715, [226, 232, 242], { tier: 5, sy: 0.8, top: [142, 132, 126] });
            [[-0.32, 0.42, 0.08], [-0.21, 0.38, 0.06], [0.33, 0.37, 0.07], [0.43, 0.33, 0.05]].forEach(([x, z, r]) => K.dome(x, 0.16 - 0.12, r, z, r * 0.7, [250, 250, 252], { n: 8, tier: 6, ghost: true, sx: 1.5 }));
            const acacia = (x, y, s) => add(x, y, K => { const b = [112, 84, 60]; K.wire([[x, y, 0], [x + 0.008 * s, y, 0.1 * s], [x - 0.05 * s, y, 0.17 * s]], b, 0.013 * s); K.wire([[x + 0.008 * s, y, 0.1 * s], [x + 0.06 * s, y, 0.17 * s]], b, 0.011 * s); K.cone(10, x, y, 0.09 * s, 0.13 * s, 0.16 * s, 0.185 * s, [96, 124, 60], { star: 0.1 }); K.cone(10, x, y, 0.13 * s, 0.06 * s, 0.185 * s, 0.215 * s, [122, 150, 70], { star: 0.1 }); }, 0.09);
            acacia(-0.5, -0.56, 1.4); acacia(0.46, -0.6, 1.5); acacia(0.72, -0.3, 1.1); acacia(-0.78, -0.2, 1.1); acacia(0.86, 0.04, 1);
            for (const [x, y, s, f] of [[0.2, -0.62, 1.5, 1], [0.3, -0.76, 1.25, -1]]) add(x, y, K => { const g = [232, 178, 98], h = 0.09 * s; for (const [i, j] of CORNERS) K.box(x + i * 0.026 * s, y + j * 0.01, 0.008, 0.008, 0, h, g); K.box(x, y, 0.07 * s, 0.03 * s, h, h + 0.036 * s, g, { kind: 'brick', rows: 2, cols: 4, trim: [150, 92, 48] }); K.wire([[x + f * 0.03 * s, y, h + 0.025 * s], [x + f * 0.055 * s, y, h + 0.12 * s]], g, 0.016 * s); K.box(x + f * 0.066 * s, y, 0.034 * s, 0.014 * s, h + 0.112 * s, h + 0.13 * s, g); }, 0.07);
            for (const [x, y, s] of [[-0.22, -0.7, 1.6], [-0.06, -0.62, 1.05], [-0.36, -0.82, 1.35]]) add(x, y, K => { const e = [142, 138, 138]; for (const [i, j] of CORNERS) K.box(x + i * 0.028 * s, y + j * 0.016 * s, 0.017 * s, 0.017 * s, 0, 0.045 * s, e); K.dome(x, y, 0.05 * s, 0.035 * s, 0.058 * s, e, { n: 9, sy: 0.62, line: [[0.8, 0], [1, 0.4], [0.7, 0.85], [0, 1]] }); K.dome(x + 0.056 * s, y, 0.026 * s, 0.05 * s, 0.046 * s, [156, 152, 152], { n: 7 }); K.wire([[x + 0.078 * s, y, 0.065 * s], [x + 0.088 * s, y, 0.03 * s], [x + 0.098 * s, y, 0.012 * s]], e, 0.012 * s); for (const q of [-1, 1]) { K.add([K.face([[x + 0.046 * s, y + q * 0.02 * s, 0.09 * s], [x + 0.03 * s, y + q * 0.046 * s, 0.082 * s], [x + 0.036 * s, y + q * 0.04 * s, 0.05 * s]], [128, 124, 126], { both: true })], x + 0.04 * s, y + q * 0.04 * s, 0.06); K.wire([[x + 0.074 * s, y + q * 0.012 * s, 0.055 * s], [x + 0.1 * s, y + q * 0.014 * s, 0.05 * s]], WHITE, 0.006 * s); } }, 0.08);
        },
        morondava(K, add) {
            const baobab = (x, y, s, q) => K => { const b = [178, 142, 118], h = 0.62 * s; K.cone(10, x, y, 0.07 * s, 0.062 * s, 0, h * 0.4, b, { star: 0.06, kind: 'pier', rows: 1, cols: 1 }); K.cone(10, x, y, 0.062 * s, 0.046 * s, h * 0.4, h, [190, 154, 128], { star: 0.06, kind: 'pier', rows: 1, cols: 1 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + q, r = (0.13 + (i % 3) * 0.025) * s, e = [x + Math.cos(a) * r, y + Math.sin(a) * r, h + (0.055 + (i % 2) * 0.05) * s]; K.wire([[x, y, h * 0.96], [x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, h + 0.03 * s], e], b, 0.02 * s, { gx: e[0], gy: e[1] }); K.dome(e[0], e[1], 0.052 * s, e[2] - 0.012 * s, 0.045 * s, i % 2 ? [108, 142, 70] : [92, 126, 62], { n: 7, line: [[0.8, 0], [1, 0.35], [0.6, 0.8], [0, 1]] }); } K.dome(x, y, 0.06 * s, h + 0.05 * s, 0.06 * s, [116, 150, 74], { n: 7 }); };
            [[-0.24, -0.6, 0.86], [0.25, -0.34, 1.02], [-0.26, -0.08, 1.14], [0.25, 0.2, 1.08], [-0.25, 0.46, 0.96], [0.24, 0.7, 0.84]].forEach(([x, y, s], i) => add(x, y, baobab(x, y, s, i), 0.12, true)); add(0.62, 0.3, baobab(0.62, 0.3, 0.9, 1), 0.1); add(-0.68, 0.04, baobab(-0.68, 0.04, 0.8, 2), 0.1);
            add(0.01, -0.46, K => { const y = -0.46, w = [128, 92, 62]; K.box(0, y, 0.055, 0.08, 0.035, 0.055, w); K.box(0, y, 0.05, 0.07, 0.055, 0.08, [214, 184, 116]); for (const s of [-1, 1]) K.add([K.face(Array.from({ length: 10 }, (_, i) => [s * 0.034, y + Math.cos(i / 10 * TAU) * 0.032, 0.032 + Math.sin(i / 10 * TAU) * 0.032]), [92, 66, 46], { both: true })], s * 0.034, y, 0); for (const s of [-1, 1]) { K.box(s * 0.018, y + 0.1, 0.022, 0.06, 0.02, 0.05, [206, 190, 170]); K.box(s * 0.018, y + 0.135, 0.016, 0.02, 0.035, 0.055, [186, 166, 146]); } }, 0.08);
            for (const [x, y] of [[0.5, -0.44], [0.6, -0.36]]) add(x, y, K => { K.box(x, y, 0.09, 0.07, 0, 0.06, [196, 150, 104]); K.gable(x, y, 0.12, 0.1, 0.06, 0.13, [170, 136, 84], { kind: 'tile', rows: 1, cols: 7 }); }, 0.08);
        },
        machupicchu(K, add) {
            const g = [112, 158, 78], st = [168, 160, 144], W = (y, x) => 0;
            // ruộng bậc thang đi xuống phía nam
            K.cone(16, 0, -0.06, 0.8, 0.7, 0, 0.1, [84, 124, 66], { star: 0.08, sy: 0.86, tier: -9 }); for (let i = 0; i < 6; i++) { const z = 0.1 + i * 0.05; K.cone(14, 0.02 * (i % 2), 0.02 * i, 0.68 - i * 0.055, 0.68 - i * 0.055, z, z + 0.05, st, { star: 0.05, sy: 0.8, rot: 0.1, kind: 'brick', rows: 2, cols: 6, top: i % 2 ? g : [124, 170, 86], tier: i - 8 }); }
            const Z = 0.4, house = (x, y, w, d, roof) => { K.box(x, y, w, d, Z, Z + 0.07, st, { kind: 'arch', rows: 1, cols: Math.round(w * 26) }); for (const s of [-1, 1]) K.add([K.face([[x + s * w / 2, y - d / 2, Z + 0.07], [x + s * w / 2, y + d / 2, Z + 0.07], [x + s * w / 2, y, Z + 0.125]], st, { both: true })], x + s * w / 2, y, Z + 0.07); if (roof) K.gable(x, y, w * 1.12, d * 1.2, Z + 0.065, Z + 0.135, [176, 146, 92], { kind: 'tile', rows: 1, cols: 8 }); else K.box(x, y, w * 0.8, d * 0.7, Z + 0.07, Z + 0.071, [104, 96, 84]); };
            [[-0.2, -0.12, 0.13, 0.08, 1], [-0.03, -0.14, 0.13, 0.08], [0.14, -0.12, 0.13, 0.08, 1], [-0.24, 0.02, 0.1, 0.08], [0.22, 0.02, 0.13, 0.08], [-0.22, 0.16, 0.14, 0.08], [0.2, 0.17, 0.13, 0.08, 1], [0.02, 0.24, 0.16, 0.08], [-0.08, 0.05, 0.08, 0.07]].forEach(v => house(...v)); K.box(0.07, 0.06, 0.13, 0.1, Z, Z + 0.004, [138, 184, 92]);
            K.box(-0.3, -0.04, 0.09, 0.14, Z, Z + 0.05, st, { kind: 'brick', rows: 2, cols: 5 }); K.box(-0.3, -0.04, 0.03, 0.03, Z + 0.05, Z + 0.09, [190, 182, 166]);
            for (let i = 0; i < 12; i++) K.box(0.03, -0.62 + i * 0.044, 0.05, 0.046, 0, 0.09 + i * 0.027, [190, 182, 164], { tier: 0 });
            add(0.06, 0.66, K => { const x = 0.06, y = 0.64; crag(K, x, y, 0.31, 1.1, 3, { sy: 0.86, line: [[1, 0], [0.88, 0.16], [0.78, 0.34], [0.64, 0.54], [0.46, 0.74], [0.26, 0.9], [0.06, 1]], color: JUNGLE }); K.dome(x + 0.17, y - 0.12, 0.1, 0.5, 0.06, [250, 250, 252], { n: 8, sx: 1.6, tier: 6, ghost: true }); K.dome(x - 0.2, y - 0.1, 0.08, 0.66, 0.05, [250, 250, 252], { n: 8, sx: 1.6, tier: 6, ghost: true }); }, 0.28, true);
            add(-0.4, 0.56, K => { crag(K, -0.42, 0.56, 0.23, 0.6, 8, { color: JUNGLE }); }, 0.2, true);
            add(0.55, 0.5, K => crag(K, 0.55, 0.5, 0.23, 0.44, 5, { color: JUNGLE }), 0.2);
            K.box(0.1, 0.04, 0.036, 0.018, Z + 0.024, Z + 0.046, [250, 244, 232]); K.wire([[0.117, 0.04, Z + 0.036], [0.124, 0.04, Z + 0.075], [0.137, 0.04, Z + 0.073]], [250, 244, 232], 0.01); for (const [i, j] of CORNERS) K.box(0.1 + i * 0.013, 0.04 + j * 0.005, 0.005, 0.005, Z, Z + 0.026, [236, 226, 208]);
            around(16, 0.86, (x, y, a, i) => { if (y < 0.4) add(x, y, K => K.round(x, y, 1 + (i % 3) * 0.2, i % 2 ? [82, 128, 64] : [100, 144, 72]), 0.05); });
        },
        easter(K, add) {
            const c = [150, 142, 132], d = [126, 118, 110];
            K.box(0, 0.12, 1.3, 0.24, 0, 0.1, [122, 114, 104], { taper: 0.97, kind: 'brick', rows: 2, cols: 22, top: [146, 138, 124] }); K.box(0, -0.08, 1.24, 0.2, 0, 0.045, [138, 130, 116], { taper: 0.96, kind: 'brick', rows: 1, cols: 26, top: [152, 146, 120] });
            [[-0.5, 1.2, 0], [-0.26, 1.42, 1], [0, 1.62, 1], [0.26, 1.34, 0], [0.5, 1.5, 1]].forEach(([x, s, hat], i) => add(x, 0.12, K => {
                const y = 0.12, z = 0.1, q = i % 2 ? c : [160, 150, 138], B = (a, b, w, l, h0, h1, col, o = {}) => K.box(x + a * s, y + b * s, w * s, l * s, z + h0 * s, z + h1 * s, col, { gx: x + a * s, gy: y + b * s, ...o }), R = (r0, r1, h0, h1, sx, sy, o = {}) => K.cone(10, x, y, r0 * s, r1 * s, z + h0 * s, z + h1 * s, q, { sx, sy, rot: Math.PI / 10, gy: y, ...o });
                R(0.074, 0.084, 0, 0.12, 1, 0.68); R(0.084, 0.05, 0.12, 0.235, 1, 0.7); for (const k of [-1, 1]) B(k * 0.078, -0.012, 0.024, 0.05, 0.03, 0.17, d, { gy: y - 0.012, taper: 0.8 }); B(0, -0.052, 0.1, 0.016, 0.03, 0.05, d, { gy: y - 0.06 });
                R(0.05, 0.062, 0.215, 0.27, 0.95, 1); R(0.062, 0.058, 0.27, 0.44, 0.92, 0.9); R(0.058, 0.046, 0.44, 0.475, 0.92, 0.9); B(0, -0.054, 0.104, 0.04, 0.392, 0.425, [176, 166, 152], { gy: y - 0.056 });
                for (const k of [-1, 1]) { B(k * 0.03, -0.05, 0.03, 0.014, 0.355, 0.392, [54, 48, 46], { gy: y - 0.055 }); B(k * 0.06, 0.004, 0.014, 0.034, 0.27, 0.41, d, { gy: y - 0.002 }); }
                B(0, -0.064, 0.03, 0.05, 0.305, 0.4, [172, 162, 148], { gy: y - 0.066, taper: 0.72 }); B(0, -0.058, 0.056, 0.02, 0.272, 0.292, [104, 96, 90], { gy: y - 0.06 }); B(0, -0.05, 0.066, 0.034, 0.225, 0.262, [168, 158, 144], { gy: y - 0.056 });
                if (hat) { K.cone(12, x, y - 0.004, 0.06 * s, 0.062 * s, z + 0.472 * s, z + 0.55 * s, [170, 82, 62], { star: 0 }); K.cone(9, x, y - 0.004, 0.03 * s, 0.026 * s, z + 0.55 * s, z + 0.575 * s, [184, 96, 74]); }
            }, 0.1, true));
            for (const [x, y] of [[-0.6, -0.5], [-0.42, -0.62], [0.62, -0.46], [0.5, -0.6]]) add(x, y, K => K.palm(x, y, 1.15), 0.06);
            for (const [x, y, k] of [[-0.12, -0.52, [150, 96, 60]], [0.06, -0.6, [92, 70, 56]]]) add(x, y, K => { for (const [i, j] of CORNERS) K.box(x + i * 0.026, y + j * 0.01, 0.009, 0.009, 0, 0.05, k); K.box(x, y, 0.074, 0.03, 0.045, 0.078, k); K.wire([[x + 0.034, y, 0.07], [x + 0.052, y, 0.105], [x + 0.074, y, 0.095]], k, 0.018); K.wire([[x - 0.038, y, 0.074], [x - 0.052, y, 0.035]], [50, 40, 34], 0.009); }, 0.07);
            add(0.34, -0.46, K => { K.cone(9, 0.34, -0.46, 0.045, 0.036, 0, 0.045, d, { star: 0.1 }); K.box(0.34, -0.46, 0.05, 0.045, 0.03, 0.15, c, { taper: 0.9, yaw: 0.4 }); K.box(0.34, -0.485, 0.012, 0.016, 0.07, 0.11, c, { gy: -0.49 }); }, 0.08);
        },
        havana(K, add) {
            const s = [206, 190, 156], d = [184, 166, 132];
            K.cone(9, 0, 0, 0.42, 0.38, 0, 0.12, [138, 126, 106], { star: 0.1, sy: 0.8, tier: -3 }); const wall = [[-0.36, 0.04], [-0.3, -0.18], [-0.08, -0.13], [0.06, -0.26], [0.2, -0.14], [0.36, -0.08], [0.32, 0.18], [0, 0.24], [-0.26, 0.2]]; K.add([...wall.map((p, i) => { const q = wall[(i + 1) % 9]; return K.face([[...p, 0.08], [...q, 0.08], [q[0] * 0.95, q[1] * 0.95, 0.31], [p[0] * 0.95, p[1] * 0.95, 0.31]], i % 2 ? s : d, { kind: 'brick', rows: 5, cols: 8 }); })], 0, 0, 0.08, { tier: -2 }); K.add([Object.assign(K.face(wall.map(p => [p[0] * 0.95, p[1] * 0.95, 0.31]), [196, 182, 146]), { n: [0, 0, 1] })], 0, 0, 0.31, { tier: -1 });
            wall.forEach((p, i) => { const q = wall[(i + 1) % 9]; for (let j = 0; j < 4; j++) { const t = (j + 0.5) / 4; K.box(mix(p[0], q[0], t) * 0.94, mix(p[1], q[1], t) * 0.94, 0.036, 0.036, 0.31, 0.345, s); } }); K.box(0.16, 0.05, 0.2, 0.1, 0.31, 0.39, [232, 214, 172], { kind: 'arch', rows: 1, cols: 5, glow: 1 }); K.gable(0.16, 0.05, 0.22, 0.12, 0.39, 0.44, ROOF, { kind: 'tile', rows: 1, cols: 9 }); for (const [x, y] of [[0.35, -0.08], [0.06, -0.25]]) { K.cone(7, x * 0.96, y * 0.96, 0.026, 0.026, 0.3, 0.37, s); K.dome(x * 0.96, y * 0.96, 0.03, 0.37, 0.03, d, { n: 7 }); }
            const w = [246, 240, 224]; K.cone(16, -0.17, 0.02, 0.085, 0.082, 0.31, 0.37, d, { gx: -0.17 }); K.cone(16, -0.17, 0.02, 0.07, 0.05, 0.37, 1.02, w, { gx: -0.17, rows: 9, kind: 'line' }); K.box(-0.17, -0.045, 0.016, 0.01, 0.6, 0.66, [70, 78, 90], { gy: -0.05, gx: -0.17 }); K.cone(16, -0.17, 0.02, 0.066, 0.07, 1.02, 1.05, d, { kind: 'rail', rows: 1, cols: 1 }); K.cone(12, -0.17, 0.02, 0.04, 0.04, 1.05, 1.15, [255, 226, 140], { glow: 2, kind: 'pier', rows: 1, cols: 1 }); K.dome(-0.17, 0.02, 0.05, 1.15, 0.055, [92, 104, 110], { n: 12 }); K.cone(4, -0.17, 0.02, 0.006, 0, 1.2, 1.3, STEEL);
            K.wire([[0.28, 0.12, 0.31], [0.28, 0.12, 0.62]], STEEL, 0.01); [[40, 78, 160], [244, 244, 244], [40, 78, 160], [244, 244, 244], [40, 78, 160]].forEach((c, i) => K.add([K.face([[0.285, 0.12, 0.5 + i * 0.022], [0.42, 0.12, 0.5 + i * 0.022], [0.42, 0.12, 0.522 + i * 0.022], [0.285, 0.12, 0.522 + i * 0.022]], c, { both: true })], 0.35, 0.12, 0.5)); K.add([K.face([[0.285, 0.119, 0.5], [0.34, 0.119, 0.555], [0.285, 0.119, 0.61]], [210, 44, 50], { both: true })], 0.31, 0.1, 0.52);
            [[-0.4, -0.64, [232, 92, 128]], [-0.16, -0.7, [72, 188, 196]], [0.1, -0.7, [246, 206, 72]], [0.34, -0.63, [226, 70, 60]]].forEach(([x, y, k], i) => add(x, y, K => {         // xe cổ nhiều màu
                const r = [0.22, 0.05, -0.1, -0.24][i] * -1, B = (a, w, l, z0, z1, c, o = {}) => { const px = x + a * Math.cos(r), py = y + a * Math.sin(r); K.box(px, py, w, l, z0, z1, c, { yaw: r, gx: x, gy: y, ...o }); }; for (const a of [-0.035, 0.035]) B(a, 0.024, 0.062, 0, 0.022, [36, 36, 40]); B(0, 0.13, 0.056, 0.012, 0.036, k); B(-0.002, 0.07, 0.05, 0.036, 0.06, [246, 244, 236], { taper: 0.78 }); B(0.066, 0.006, 0.05, 0.014, 0.024, [214, 218, 222]);
            }, 0.09));
            for (const [x, y, q] of [[0.7, 0.22, 1], [-0.62, 0.36, 0.8]]) add(x, y, K => sail(K, x, y, q), 0.07);
        },
        auckland(K, add) {
            const w = [228, 230, 228];
            K.box(0, 0, 0.32, 0.26, 0, 0.09, [206, 200, 188], { rows: 1, cols: 7, glow: 1, tier: -1 }); around(8, 0.075, (x, y) => K.wire([[x * 1.5, y * 1.5, 0.09], [x * 0.7, y * 0.7, 0.26]], w, 0.016)); K.cone(12, 0, 0, 0.056, 0.05, 0.09, 1.1, w, { kind: 'pier', rows: 1, cols: 1 });
            [[0.05, 0.11, 1.08, 1.13, w], [0.115, 0.13, 1.13, 1.17, [66, 98, 128]], [0.135, 0.135, 1.17, 1.182, w], [0.13, 0.125, 1.182, 1.225, [66, 98, 128]], [0.13, 0.13, 1.225, 1.237, w], [0.12, 0.09, 1.237, 1.275, [78, 110, 138]], [0.09, 0.04, 1.275, 1.31, w]].forEach(([a, b, p, q, c], i) => K.cone(20, 0, 0, a, b, p, q, c, { tier: 1 + i, ...(c === w ? {} : { rows: 1, cols: 1, glow: 1 }) })); K.cone(10, 0, 0, 0.036, 0.034, 1.31, 1.4, w, { tier: 9 }); K.cone(12, 0, 0, 0.052, 0.05, 1.4, 1.43, w, { tier: 10 }); for (let i = 0; i < 4; i++) K.cone(6, 0, 0, 0.024 - i * 0.005, 0.02 - i * 0.005, 1.43 + i * 0.13, 1.56 + i * 0.13, i % 2 ? [92, 170, 210] : w, { tier: 11 + i, glow: i % 2 ? 2 : 0 });
            add(0.44, 0.68, K => { const x = 0.46, y = 0.66; K.cone(16, x, y, 0.3, 0.15, 0, 0.07, [72, 116, 68], { star: 0.05 }); K.cone(16, x, y, 0.15, 0.05, 0.07, 0.17, [84, 128, 74], { star: 0.05, tier: 1 }); K.cone(10, x, y, 0.05, 0.035, 0.17, 0.19, [70, 104, 62], { tier: 2 }); }, 0.3);
            add(-0.42, 0.62, K => {         // cầu cảng
                const c = [146, 158, 166], y = 0.56, top = x => 0.1 + 0.2 * Math.max(0, 1 - ((x + 0.34) / 0.2) ** 2); K.box(-0.34, y, 0.78, 0.06, 0.075, 0.095, [112, 118, 124], { gy: y, kind: 'rail', rows: 1, cols: 24 }); for (let i = 0; i < 12; i++) { const a = -0.6 + i * 0.0433, b = a + 0.0433; for (const s of [-1, 1]) K.add([K.face([[a, y + s * 0.034, 0.095], [b, y + s * 0.034, 0.095], [b, y + s * 0.034, Math.max(0.1, top(b))], [a, y + s * 0.034, Math.max(0.1, top(a))]], c, { both: true, kind: 'x', rows: 1, cols: 1 })], (a + b) / 2, y + s * 0.034, 0.1); } for (const x of [-0.68, -0.54, -0.14, 0]) K.box(x, y, 0.03, 0.05, 0, 0.075, [206, 200, 188]);
            }, 0.2);
            for (const [x, y, s] of [[-0.1, 0.62, 1.3], [0.12, 0.74, 1], [0.06, 0.46, 1], [-0.5, 0.36, 1.1], [0.74, 0.3, 0.9]]) add(x, y, K => sail(K, x, y, s), 0.07);
        }
    };
    // Núi đá gồ ghề: các vòng đỉnh xê dịch ngẫu nhiên (cố định theo seed), mỗi mặt một màu do hàm color chọn
    function crag(K, x, y, w, h, seed, { n = 13, sy = 1, rough = 0.2, line = [[1, 0], [0.76, 0.2], [0.55, 0.42], [0.35, 0.64], [0.17, 0.84], [0, 1]], color }) {
        const rnd = (i, k) => { const v = Math.sin((i % n) * 91.7 + k * 47.3 + seed * 13.1) * 43758.5; return v - Math.floor(v); };
        const at = (i, k) => { const a = (i + 0.5 * (k % 2)) / n * TAU, r = w * line[k][0] * (1 + rough * (rnd(i, 0) * 1.2 + rnd(i, k + 1) * 0.8 - 1)); return [x + Math.cos(a) * r, y + Math.sin(a) * r * sy, h * (line[k][1] + (k && k < line.length - 1 ? (rnd(i, k + 20) - 0.5) * 0.07 : 0))]; };
        for (let k = 0; k < line.length - 1; k++) {
            const faces = [], o = k % 2;
            for (let i = 0; i < n; i++) {
                const a = at(i, k), b = at(i + 1, k), c = at(i + o, k + 1), d = at(i + 1 + o, k + 1), tone = q => color(k, rnd(i, 40 + (k >> 1)), rnd(i, 60 + k * 2 + q));
                if (o) faces.push(K.face([a, b, c], tone(0)), K.face([b, d, c], tone(1))); else faces.push(K.face([a, d, c], tone(0)), K.face([a, b, d], tone(1)));
            }
            K.add(faces, x, y, h * line[k][1], { tier: k });
        }
        const last = line.length - 1;
        if (line[last][0] > 0.03) { const top = K.face(Array.from({ length: n }, (_, i) => at(i, last)), color(last, 0.4, 0.8)); top.n = [0, 0, 1]; K.add([top], x, y, h, { tier: last }); }
    }
    const SNOWY = (k, a, t) => k > 2 ? [244 - t * 14, 247 - t * 10, 252] : k > 1 && a > 0.5 ? [232, 238, 246] : k ? [120 + t * 20, 122 + t * 20, 124 + t * 20] : [94 + t * 16, 118 + t * 14, 86];
    const JUNGLE = (k, a, t) => a > 0.72 && k ? [122 + t * 22, 120 + t * 20, 104 + t * 14] : [74 + t * 26, 116 + t * 28, 60 + t * 16];
    function sail(K, x, y, s) { K.cone(6, x, y, 0.045 * s, 0.056 * s, 0.002, 0.02 * s, [236, 236, 232], { sx: 1.3, sy: 0.4 }); const p = (a, h) => [x + a * s, y, h * s]; K.add([K.face([p(0.004, 0.03), p(0.055, 0.03), p(0.004, 0.17)], [250, 250, 246], { both: true }), K.face([p(-0.004, 0.035), p(-0.004, 0.15), p(-0.05, 0.035)], [236, 240, 244], { both: true })], x, y, 0.03, { tier: 1 }); }
    function liberty(K, x, y) {
        const g = [118, 178, 156];
        K.cone(10, x, y, 0.13, 0.12, 0, 0.05, [176, 164, 142], { star: 0.24, tier: -1 }); K.box(x, y, 0.11, 0.11, 0.05, 0.1, STONE); K.box(x, y, 0.08, 0.08, 0.1, 0.24, [212, 196, 164], { tier: 1, taper: 0.88, kind: 'arch', rows: 1, cols: 2 }); K.box(x, y, 0.085, 0.085, 0.24, 0.255, STONE, { tier: 2 });
        K.cone(9, x, y, 0.036, 0.024, 0.255, 0.4, g, { tier: 3, star: 0.12 }); K.cone(8, x, y, 0.025, 0.018, 0.4, 0.46, g, { tier: 4 }); K.dome(x, y, 0.016, 0.46, 0.036, g, { tier: 5, n: 7 }); around(7, 0.016, (a, b) => K.wire([[x + a, y, 0.488 + b * 0.4], [x + a * 2.1, y, 0.492 + b * 1.4]], g, 0.004, { tier: 6 }), 0);
        K.wire([[x + 0.018, y, 0.44], [x + 0.034, y, 0.56]], g, 0.014, { tier: 6 }); K.cone(6, x + 0.034, y, 0.008, 0.014, 0.555, 0.575, g, { tier: 7 }); K.dome(x + 0.034, y, 0.011, 0.575, 0.035, GOLD, { tier: 8, n: 6, glow: 2 }); K.box(x - 0.026, y - 0.012, 0.014, 0.012, 0.37, 0.415, g, { tier: 5 });
    }
    // Tháp sắt bốn chân: Eiffel và Tokyo
    function tower(K, a, b, tokyo) {
        const prof = [[0.33, 0, 0.11], [0.255, 0.16, 0.1], [0.2, 0.3, 0.092], [0.165, 0.42, 0.086], [0.128, 0.56, 0.072], [0.098, 0.7, 0.062], [0.074, 0.86, 0.054]], x = { kind: 'x', cols: 1 };
        for (const [i, j] of CORNERS) { K.box(i * 0.33, j * 0.33, 0.19, 0.19, 0, 0.035, [196, 184, 162], { tier: -1 }); for (let s = 0; s < 6; s++) { const [r0, z0, w0] = prof[s], [r1, z1, w1] = prof[s + 1]; K.cone(4, i * r0, j * r0, w0, w1, z0 + (s === 3 ? 0.05 : 0), z1, tokyo && s % 2 ? b : s < 3 ? a : b, { dx: -i * (r0 - r1), dy: -j * (r0 - r1), rows: s < 3 ? 2 : 3, ...x, tier: s < 3 ? 0 : 2 }); } }
        if (!tokyo) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i < 12; i++) { const p = k => { const t = k / 12 * Math.PI, h = Math.cos(t) * 0.215, z = 0.08 + Math.sin(t) * 0.25, r = 0.33 - z * 0.36; return [u * r - v * h, v * r + u * h, z]; }; K.wire([p(i), p(i + 1)], a, 0.02, { gx: u * 0.27, gy: v * 0.27 }); }
        else for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const [r, z] of [[0.255, 0.16], [0.2, 0.3]]) K.wire([[u * r - v * r, v * r + u * r, z], [u * r + v * r, v * r - u * r, z]], b, 0.018, { gx: u * 0.27, gy: v * 0.27 });
        K.box(0, 0, 0.47, 0.47, 0.415, 0.44, a, { tier: 1 }); K.box(0, 0, 0.5, 0.5, 0.44, 0.47, tokyo ? b : a, { tier: 1, kind: 'arch', rows: 1, cols: 12, glow: 1 }); K.box(0, 0, 0.24, 0.24, 0.85, 0.87, a, { tier: 3 }); K.box(0, 0, 0.27, 0.27, 0.87, tokyo ? 0.97 : 0.9, tokyo ? b : a, { tier: 4, kind: tokyo ? 'win' : 'rail', rows: tokyo ? 2 : 1, cols: 7, glow: 1 });
        const z = tokyo ? 0.97 : 0.9; [[0.17, 0.125, z, 1.14], [0.125, 0.09, 1.14, 1.4], [0.09, 0.062, 1.4, 1.66]].forEach(([p, q, s, t], i) => K.box(0, 0, p, p, s, t, tokyo && i % 2 === 0 ? b : i % 2 ? a : b, { taper: q / p, rows: 4, ...x, tier: 5 + i }));
        K.box(0, 0, 0.105, 0.105, 1.66, 1.69, a, { tier: 8 }); K.box(0, 0, 0.085, 0.085, 1.69, 1.74, tokyo ? b : a, { tier: 9, rows: 1, cols: 3, glow: 1 }); K.dome(0, 0, 0.04, 1.74, 0.05, a, { tier: 10, n: 8 });
        for (let i = 0; i < 3; i++) K.cone(6, 0, 0, 0.02 - i * 0.005, 0.016 - i * 0.006, 1.78 + i * 0.11, 1.89 + i * 0.11, tokyo && i % 2 === 0 ? b : a, { tier: 11 }); K.dome(0, 0, 0.012, 2.1, 0.025, [255, 96, 70], { tier: 12, n: 5, glow: 2 });
    }

    // Mặt đất quanh công trình: nước, bãi cỏ, sân lát, đường [các điểm, bề rộng]. Nhà cửa tự tránh những chỗ này
    const ringRoad = (r, w, n = 40) => [[...disc(0, 0, r, n), [r, 0]], w], cross = w => [[[-1, 0], [1, 0]], w], down = w => [[[0, -1], [0, 1]], w];
    const LAND = {
        hanoi: { lawn: [disc(0, 0, 0.98, 40)], pave: [rect(0, 0, 1.0, 1.0), rect(0, -0.8, 0.26, 0.5)], water: [rect(0, 0.76, 0.6, 0.34)], road: [] },
        saigon: { water: [[[1, -0.1], [0.62, -0.28], [0.3, -0.5], [0.1, -0.74], [0.05, -1.1], [1.1, -1.1]]], lawn: [[[0.9, 0.02], [0.52, -0.22], [0.22, -0.46], [0.0, -0.72], [-0.04, -1], [-0.2, -1], [-0.16, -0.62], [0.12, -0.34], [0.5, -0.1], [0.96, 0.14]]], road: [[[[-1, -0.3], [-0.38, -0.36], [0.02, -0.98]], 0.06], [[[-0.42, -1], [-0.38, -0.36], [-0.36, 1]], 0.06], [[[-0.36, 0.56], [1, 0.5]], 0.05]] },
        bangkok: { water: [[[-1.1, -0.68], [0, -0.74], [1.1, -0.66], [1.1, -1.1], [-1.1, -1.1]]], pave: [rect(0, 0, 1.3, 1.3)], road: [] },
        kl: { lawn: [disc(0, -0.62, 0.36, 30)], water: [disc(0, -0.52, 0.17, 24).map(([x, y]) => [x * 1.7, y])], pave: [rect(0, 0, 1.0, 0.56)], road: [ringRoad(0.88, 0.055), [[[-0.62, -0.9], [-0.62, 0.9]], 0.05], [[[0.62, -0.9], [0.62, 0.9]], 0.05]] },
        singapore: { water: [[[-1.1, -0.24], [-0.7, -0.24], [-0.3, -0.24], [0.7, -0.24], [1.1, -0.3], [1.1, -1.1], [-1.1, -1.1]]], pave: [rect(0, -0.06, 1.3, 0.42), disc(-0.5, -0.42, 0.2)], lawn: [[[0.1, 0.24], [0.9, 0.2], [0.9, 0.6], [0.3, 0.8]]], road: [[[[-1, 0.22], [1, 0.2]], 0.05]] },
        beijing: { lawn: [disc(0, 0, 0.98, 40)], pave: [rect(0, 0, 1.36, 1.36), rect(0, -0.8, 0.24, 0.5), rect(0, 0.8, 0.24, 0.5)], road: [] },
        seoul: { lawn: [disc(0, 0, 0.6, 30)], pave: [rect(0, -0.8, 0.5, 0.24)], road: [ringRoad(0.62, 0.045), [[[0.42, 0.45], [0.7, 0.72]], 0.045], [[[-0.42, 0.45], [-0.7, 0.72]], 0.045]] },
        tokyo: { pave: [rect(0, 0, 0.92, 0.92)], lawn: [disc(-0.58, 0.44, 0.24)], road: [[[[-0.56, -1], [-0.52, 0.2], [-0.2, 0.56], [1, 0.6]], 0.055], [[[0.58, -1], [0.58, 1]], 0.055]] },
        paris: { lawn: [rect(0, -0.62, 0.36, 0.78), disc(0, 0, 0.46, 30)], pave: [rect(0, 0, 0.56, 0.56), rect(0, -0.62, 0.05, 0.78)], water: [[[-1.1, 0.72], [0, 0.72], [1.1, 0.66], [1.1, 0.92], [0, 0.94], [-1.1, 0.94]]], road: [[[[0, 0.3], [0, 1]], 0.09], [[[-1, 0.66], [0, 0.66], [1, 0.6]], 0.04], [[[-0.3, -1], [-0.28, -0.3], [-0.6, 0.2], [-1, 0.3]], 0.045], [[[0.3, -1], [0.28, -0.3], [0.6, 0.2], [1, 0.24]], 0.045]] },
        agra: { lawn: [rect(0, -0.76, 1.1, 0.42), rect(-0.76, 0, 0.3, 1.1), rect(0.76, 0, 0.3, 1.1)], pave: [rect(0, 0, 1.22, 1.22), rect(0, -0.8, 0.2, 0.46)], water: [rect(0, -0.78, 0.075, 0.36), [[-1.1, 0.72], [1.1, 0.74], [1.1, 1.1], [-1.1, 1.1]]], road: [] },
        dubai: { water: [disc(0.28, -0.56, 0.27, 26).map(([x, y]) => [0.28 + (x - 0.28) * 1.3, y])], pave: [disc(0, 0, 0.42, 26)], road: [[[[-0.6, -1], [-0.52, 0], [-0.62, 1]], 0.09], [[[-0.54, 0.42], [0.2, 0.52], [1, 0.4]], 0.05]] },
        istanbul: { lawn: [disc(0, -0.1, 0.72, 30)], pave: [rect(0, 0, 1.16, 1.0)], water: [[[0.42, 1.1], [0.62, 0.62], [0.72, 0.1], [0.8, -0.5], [0.86, -1.1], [1.1, -1.1], [1.1, 1.1]]], road: [[[[-0.7, -1], [-0.7, 0.2], [-0.4, 0.66], [0.4, 0.7]], 0.05]] },
        cairo: { road: [[[[-1, -0.6], [-0.5, -0.64], [0.1, -0.5], [0.26, -0.78], [0.2, -1]], 0.035]] },
        moscow: { pave: [rect(0, 0, 1.5, 1.1), rect(0, -0.7, 0.8, 0.8)], lawn: [rect(0.88, -0.2, 0.1, 1)], road: [] },
        athens: { lawn: [disc(0, 0, 0.8, 34)], road: [ringRoad(0.86, 0.04)] },
        rome: { pave: [disc(0, 0, 0.8, 34).map(([x, y]) => [x, y * 0.86])], road: [ringRoad(0.86, 0.06), [[[0, 0.84], [-0.14, 1]], 0.07]] },
        london: { water: [[[-1.1, -0.26], [-0.2, -0.24], [0.4, -0.22], [1.1, -0.1], [1.1, -0.5], [0.4, -0.58], [-0.2, -0.58], [-1.1, -0.58]]], road: [[[[-0.3, -1], [-0.3, -0.14], [-0.48, 0.1], [-0.48, 1]], 0.09], [[[-0.48, 0.34], [1, 0.34]], 0.05]], lawn: [rect(-0.76, 0.1, 0.36, 0.44)] },
        berlin: { pave: [rect(0, 0.42, 1.0, 0.62), rect(0, 0, 1.6, 0.5)], lawn: [rect(-0.56, -0.66, 0.6, 0.7), rect(0.56, -0.66, 0.6, 0.7)], road: [[[[0, -1], [0, 1]], 0.24]] },
        barcelona: { pave: [rect(0, 0.04, 1.08, 1.0)], lawn: [rect(-0.76, 0, 0.32, 0.7), rect(0.76, 0, 0.32, 0.7)], water: [rect(0.76, 0, 0.16, 0.4)], road: [[[[-0.57, -1], [-0.57, 1]], 0.05], [[[0.57, -1], [0.57, 1]], 0.05], [[[-1, 0.58], [1, 0.58]], 0.05], [[[-1, -0.52], [1, -0.52]], 0.05]] },
        newyork: { water: [[[1.1, -0.2], [0.72, -0.3], [0.42, -0.5], [0.16, -0.72], [0.02, -1.1], [1.1, -1.1]]], pave: [disc(0.62, -0.6, 0.13)], road: [[[[-0.3, -1], [-0.3, 1]], 0.05], [[[0.31, -0.5], [0.31, 1]], 0.05], [[[-1, 0.22], [1, 0.22]], 0.045], [[[-1, -0.26], [0.7, -0.26]], 0.045]] },
        toronto: { water: [[[-1.1, -0.42], [-0.3, -0.42], [0.2, -0.36], [1.1, -0.3], [1.1, -1.1], [-1.1, -1.1]]], pave: [disc(0, 0, 0.24)], road: [[[[-1, 0.24], [1, 0.3]], 0.06], [[[0.32, -0.34], [0.34, 1]], 0.045]] },
        mexico: { pave: [disc(0, 0, 0.44, 30)], lawn: [disc(0, 0, 0.6, 30)], road: [ringRoad(0.7, 0.1), [[[-1, -0.62], [-0.5, -0.46]], 0.14], [[[1, 0.62], [0.5, 0.46]], 0.14], [[[-0.62, 1], [-0.46, 0.5]], 0.08]] },
        rio: { water: [[[0.32, 1.1], [0.34, 0.74], [0.5, 0.3], [0.62, 0.06], [0.6, -0.3], [0.8, -0.6], [1.1, -0.6], [1.1, 1.1]]], sand: [[[0.26, 1.1], [0.27, 0.72], [0.44, 0.28], [0.55, 0.06], [0.53, -0.3], [0.74, -0.64], [1.1, -0.7], [1.1, 1.1]]], road: [] },
        buenos: { lawn: [disc(0, 0, 0.3, 26).map(([x, y]) => [x, y * 1.2])], pave: [disc(0, 0, 0.2)], road: [[[[-0.28, -1], [-0.28, 1]], 0.13], [[[0.28, -1], [0.28, 1]], 0.13], [[[-1, 0], [-0.3, 0]], 0.06], [[[0.3, 0], [1, 0]], 0.06]] },
        capetown: { water: [[[-1.1, -0.44], [-0.6, -0.62], [-0.3, -0.76], [0.2, -0.72], [0.6, -0.66], [1.1, -0.5], [1.1, -1.1], [-1.1, -1.1]]], sand: [[[-1.1, -0.38], [-0.6, -0.57], [-0.3, -0.72], [0.2, -0.68], [0.6, -0.62], [1.1, -0.45], [1.1, -1.1], [-1.1, -1.1]]], road: [[[[-0.7, -0.46], [-0.1, -0.44], [0.8, -0.36]], 0.035]] },
        sydney: { water: [[[-0.66, -1.1], [-0.68, -0.3], [-0.92, 0.3], [-0.62, 0.42], [-0.6, 1.1], [0.6, 1.1], [0.62, 0.4], [0.9, 0.2], [1.1, 0], [1.1, -1.1]]], pave: [rect(0, 0, 1.28, 0.74)], road: [[[[-1, 0.68], [-0.6, 0.68]], 0.06], [[[0.6, 0.68], [1, 0.68]], 0.06]] },
        sanfrancisco: { water: [[[-0.62, 1.1], [-0.5, 0.5], [-0.6, 0.1], [-0.62, -0.2], [-0.56, -1.1], [0.5, -1.1], [0.52, -0.5], [0.6, 0], [0.56, 0.4], [0.72, 1.1]]], road: [] },
        dallas: { water: [[[-1.1, -0.5], [-0.62, -0.58], [-0.18, -0.68], [0.1, -1.1], [-0.4, -1.1], [-0.6, -0.86], [-1.1, -0.72]]], lawn: [[[-1.1, -0.36], [-0.6, -0.42], [-0.02, -0.54], [0.26, -1.1], [-1.1, -1.1]]], pave: [disc(0, 0, 0.28)], road: [[[[-1, 0.12], [1, 0.06]], 0.06], [[[0.28, -1], [0.3, 1]], 0.05], [[[-0.22, -0.4], [-0.22, 1]], 0.045]] },
        canaveral: { water: [[[0.62, 1.1], [0.72, 0.3], [0.68, -0.3], [0.5, -1.1], [1.1, -1.1], [1.1, 1.1]], disc(-0.62, -0.4, 0.2, 24).map(([x, y]) => [x * 1.2, y])], sand: [[[0.54, 1.1], [0.65, 0.3], [0.61, -0.3], [0.42, -1.1], [1.1, -1.1], [1.1, 1.1]]], pave: [disc(0, 0, 0.52, 8)], road: [[[[-0.02, 0.4], [-0.1, 0.56], [-0.42, 0.62]], 0.08]] },
        chicago: { water: [[[0.6, 1.1], [0.72, 0.3], [0.68, -1.1], [1.1, -1.1], [1.1, 1.1]], [[-0.22, -1.1], [-0.3, -0.3], [-0.28, 0.2], [0.7, 0.22], [0.7, 0.14], [-0.2, 0.12], [-0.22, -0.3], [-0.14, -1.1]].map(([x, y]) => [x, y + 0.04])], lawn: [[[0.3, -0.24], [0.68, -0.24], [0.66, -0.9], [0.3, -0.9]]], pave: [rect(0.42, -0.42, 0.3, 0.2)], road: [[[[0.26, -1], [0.28, 1]], 0.05], [[[-1, -0.3], [0.28, -0.28]], 0.05], [[[-0.62, -1], [-0.66, 1]], 0.045]] },
        seattle: { water: [[[-0.62, 1.1], [-0.52, 0.5], [-0.6, 0.1], [-0.62, -0.3], [-0.46, -1.1], [-1.1, -1.1], [-1.1, 1.1]]], lawn: [disc(0.08, -0.06, 0.46, 28)], pave: [disc(0, 0, 0.22)], road: [[[[-0.48, 0.6], [-0.5, 0.1], [-0.52, -0.3], [-0.36, -1]], 0.045], [[[-0.44, -0.54], [1, -0.56]], 0.05]] },
        lasvegas: { water: [disc(0, -0.62, 0.2, 24).map(([x, y]) => [-0.02 + x * 1.5, y])], pave: [disc(0.5, -0.4, 0.25), disc(-0.5, -0.3, 0.22)], road: [[[[0.02, 1], [0.02, 0.24], [0.24, 0], [0.24, -1]], 0.12]] },
        grandcanyon: { water: [disc(0, 0, 0.99, 40)], road: [] },
        washington: { lawn: [disc(0, 0, 0.98, 40)], pave: [rect(0, 0, 1.34, 0.6), rect(0, -0.36, 0.4, 0.24), disc(0, -0.79, 0.09)], water: [rect(0, -0.56, 0.12, 0.26)], road: [[[[-1, 0.34], [1, 0.34]], 0.05], [[[-0.4, -1], [-0.36, -0.32], [-0.74, -0.24], [-0.74, 0.34]], 0.045], [[[0.4, -1], [0.36, -0.32], [0.74, -0.24], [0.74, 0.34]], 0.045]] },
        stlouis: { water: [[[-1.1, -0.5], [0, -0.56], [1.1, -0.48], [1.1, -0.96], [-1.1, -0.96]]], lawn: [rect(0, 0, 1.3, 0.8)], pave: [rect(0, 0.54, 0.6, 0.4), rect(0, 0, 0.1, 0.8)], road: [[[[-1, -0.46], [0, -0.5], [1, -0.44]], 0.04], [[[-0.7, -0.44], [-0.7, 1]], 0.05], [[[0.7, -0.42], [0.7, 1]], 0.05], [[[-1, 0.8], [1, 0.8]], 0.045]] },
        honolulu: { water: [[[-1.1, 0], [-0.8, -0.14], [-0.6, -0.4], [-0.3, -0.56], [0.1, -0.62], [0.5, -0.52], [0.74, -0.24], [0.8, 0.2], [1.1, 0.4], [1.1, -1.1], [-1.1, -1.1]]], sand: [[[-1.1, 0.08], [-0.76, -0.06], [-0.54, -0.33], [-0.26, -0.48], [0.1, -0.53], [0.46, -0.44], [0.66, -0.2], [0.72, 0.24], [1.1, 0.48], [1.1, -1.1], [-1.1, -1.1]]], road: [[[[-0.96, 0.2], [-0.6, 0.5], [-0.2, 0.62], [0.4, 0.72]], 0.035]] },
        siemreap: { lawn: [disc(0, 0, 0.99, 40)], pave: [rect(0, -0.74, 0.11, 0.7), rect(0, -0.02, 0.94, 0.88)], water: [[...rect(0, 0, 1.52, 1.52), [-0.76, -0.76], [-0.66, -0.66], ...rect(0, 0, 1.32, 1.32).reverse(), [-0.66, -0.66], [-0.76, -0.76]]], road: [[[[0, -1], [0, -0.44]], 0.07]] },
        vientiane: { lawn: [disc(0, 0, 0.98, 40)], pave: [rect(0, 0, 1.24, 1.24), rect(0, -0.8, 0.26, 0.5)], road: [] },
        yangon: { lawn: [disc(0, 0, 0.98, 40)], pave: [disc(0, 0, 0.7, 34)], water: [disc(0.62, -0.62, 0.17, 22)], road: [ringRoad(0.84, 0.045)] },
        borobudur: { lawn: [disc(0, 0, 0.98, 40)], pave: [rect(0, 0, 1.14, 1.14), rect(0, -0.8, 0.12, 0.5)], road: [] },
        mayon: { lawn: [[[-0.9, -0.3], [-0.5, -0.56], [-0.62, -0.8], [-1, -0.6]], [[0.5, -0.5], [0.86, -0.3], [0.9, -0.56], [0.66, -0.72]]], water: [[[-1.1, -0.86], [-0.2, -0.88], [0.3, -0.93], [1.1, -0.8], [1.1, -1.1], [-1.1, -1.1]], rect(-0.72, -0.56, 0.12, 0.1), rect(0.7, -0.52, 0.13, 0.1)], road: [[[[-1, -0.66], [-0.4, -0.6], [0.4, -0.6], [1, -0.5]], 0.035]] },
        everest: { water: [disc(0.5, -0.62, 0.09, 16)], road: [] },
        sigiriya: { lawn: [disc(0, 0, 0.98, 40)], pave: [rect(0, -0.68, 0.09, 0.62)], water: [rect(-0.26, -0.68, 0.16, 0.2), rect(0.26, -0.68, 0.16, 0.2)], road: [] },
        samarkand: { pave: [rect(0, -0.1, 0.94, 1.0), rect(0, 0.42, 0.9, 0.36), rect(-0.56, -0.06, 0.4, 0.9), rect(0.56, -0.06, 0.4, 0.9)], lawn: [rect(0, -0.8, 1.2, 0.36)], road: [] },
        astana: { lawn: [rect(0, -0.6, 0.36, 0.9), rect(0, 0.62, 0.36, 0.8)], pave: [disc(0, 0, 0.4, 30), rect(0, -0.7, 0.12, 0.7)], water: [[[0.62, -1.1], [0.56, -0.5], [0.72, 0], [1.1, 0.16], [1.1, -1.1]]], road: [[[[-0.24, -1], [-0.26, -0.36], [-0.46, 0], [-0.28, 0.36], [-0.26, 1]], 0.05], [[[0.24, -1], [0.26, -0.36], [0.46, 0], [0.28, 0.36], [0.26, 1]], 0.05]] },
        riyadh: { pave: [disc(0, 0, 0.42, 26)], lawn: [disc(0.42, -0.6, 0.24, 20)], road: [[[[-0.3, -1], [-0.34, 0], [-0.26, 1]], 0.09], [[[-1, 0.12], [-0.34, 0.12]], 0.05], [[[0.2, 1], [0.44, 0.1], [1, -0.1]], 0.05]] },
        petra: { sand: [[[-0.4, -1], [-0.42, -0.2], [0.42, -0.2], [0.46, -1]]], road: [] },
        reykjavik: { pave: [rect(0, 0, 0.8, 0.3), rect(0, -0.5, 0.24, 0.8)], lawn: [disc(0, 0.2, 0.52, 30)], water: [[[-1.1, 0.2], [-0.76, 0.34], [-0.4, 0.8], [0, 0.86], [0.5, 0.78], [1.1, 0.5], [1.1, 1.1], [-1.1, 1.1]]], road: [[[[-0.2, -1], [-0.22, -0.3], [-0.56, 0.02], [-1, 0.06]], 0.045], [[[0.2, -1], [0.22, -0.3], [0.56, 0.02], [1, 0.06]], 0.045]] },
        borgund: { lawn: [disc(0, 0, 0.98, 40)], water: [[[-1.1, -0.42], [-0.6, -0.58], [0, -0.62], [0.6, -0.52], [1.1, -0.3], [1.1, -1.1], [-1.1, -1.1]]], pave: [rect(0, -0.36, 0.07, 0.3)], road: [] },
        kinderdijk: { water: [[[-1.1, -0.24], [0, -0.26], [1.1, -0.22], [1.1, -0.44], [0, -0.45], [-1.1, -0.42]], [[-0.24, 1.1], [-0.22, -0.3], [-0.16, -0.3], [-0.16, 1.1]], [[0.24, 1.1], [0.24, -0.3], [0.3, -0.3], [0.32, 1.1]]], road: [[[[-1, 0.14], [1, 0.16]], 0.035]] },
        lisbon: { water: [[[-1.1, 0.5], [-0.3, 0.52], [0.3, 0.5], [1.1, 0.42], [1.1, -1.1], [-1.1, -1.1]]], lawn: [[[-1.1, 0.56], [0, 0.6], [1.1, 0.5], [1.1, 0.8], [-1.1, 0.8]]], sand: [[[-1.1, 0.55], [-0.3, 0.57], [0.3, 0.55], [1.1, 0.47], [1.1, -1.1], [-1.1, -1.1]]], road: [[[[-1, 0.82], [1, 0.76]], 0.05]] },
        budapest: { water: [[[-1.1, -0.26], [0, -0.28], [1.1, -0.24], [1.1, -0.78], [0, -0.8], [-1.1, -0.76]]], pave: [rect(0, 0.02, 1.36, 0.46)], lawn: [rect(0, 0.36, 0.9, 0.2)], road: [[[[-1, -0.22], [1, -0.2]], 0.035], [[[-1, 0.5], [1, 0.52]], 0.05], [[[0.6, -0.86], [0.6, -1]], 0.05], [[[-1, -0.84], [1, -0.86]], 0.035]] },
        kyiv: { pave: [rect(0, -0.12, 1.1, 1.1)], lawn: [rect(-0.38, -0.3, 0.16, 0.36), rect(0.38, -0.3, 0.16, 0.36)], road: [[[[-1, -0.78], [1, -0.76]], 0.06], [[[-0.7, -0.74], [-0.72, 0.4], [-0.4, 0.76], [0.6, 0.76]], 0.045]] },
        casablanca: { water: [[[-1.1, 0.42], [-0.62, 0.5], [-0.6, 0.66], [0.6, 0.66], [0.64, 0.5], [1.1, 0.36], [1.1, 1.1], [-1.1, 1.1]]], pave: [rect(0, 0.06, 1.32, 1.1)], road: [[[[-1, -0.6], [1, -0.58]], 0.055]] },
        djenne: { pave: [rect(0, -0.46, 1.1, 0.44)], water: [[[-1.1, 0.72], [-0.4, 0.8], [0.3, 0.72], [1.1, 0.78], [1.1, 1.1], [-1.1, 1.1]]], road: [] },
        kilimanjaro: { lawn: [disc(-0.5, -0.5, 0.3, 18), disc(0.6, -0.4, 0.26, 18)], water: [disc(0.02, -0.68, 0.13, 20).map(([x, y]) => [x * 1.4 + 0.02, y * 0.6 - 0.24])], road: [] },
        morondava: { lawn: [disc(-0.62, 0.3, 0.34, 20), disc(0.66, -0.1, 0.32, 20)], sand: [rect(0, 0, 0.2, 2.2)], water: [disc(-0.6, -0.42, 0.18, 20)], road: [] },
        machupicchu: { lawn: [disc(0, 0, 0.99, 40)], water: [[[-1.1, -0.5], [-0.86, -0.4], [-0.6, -0.72], [-0.1, -0.9], [0.4, -0.84], [0.8, -0.5], [1.1, -0.3], [1.1, -0.42], [0.86, -0.62], [0.44, -0.95], [-0.1, -1.02], [-0.66, -0.84], [-0.9, -0.52], [-1.1, -0.62]]], road: [] },
        easter: { lawn: [disc(0, -0.2, 0.8, 36)], water: [[[-1.1, 0.3], [-0.7, 0.36], [-0.2, 0.4], [0.4, 0.36], [1.1, 0.26], [1.1, 1.1], [-1.1, 1.1]]], sand: [[[-1.1, 0.26], [-0.7, 0.32], [-0.2, 0.36], [0.4, 0.32], [1.1, 0.22], [1.1, 1.1], [-1.1, 1.1]]], road: [] },
        havana: { water: [[[-1.1, -0.46], [-0.6, -0.5], [0, -0.58], [0.6, -0.48], [1.1, -0.36], [1.1, 1.1], [-1.1, 1.1]]], road: [[[[-1, -0.52], [-0.6, -0.57], [0, -0.7], [0.6, -0.55], [1, -0.42]], 0.13]] },
        auckland: { water: [[[-1.1, 0.24], [-0.5, 0.28], [-0.2, 0.36], [0.4, 0.34], [0.56, 0.2], [1.1, 0.1], [1.1, 1.1], [-1.1, 1.1]]], road: [[[[-1, 0.12], [-0.4, 0.16], [0.4, 0.2], [1, 0]], 0.05], [[[-0.26, -1], [-0.24, 0.16]], 0.05], [[[0.28, -1], [0.28, 0.18]], 0.045], [[[-1, -0.4], [1, -0.42]], 0.045]] }
    };
    const GROUND = { modern: [112, 122, 112], low: [142, 142, 112], park: [104, 146, 88], paris: [150, 146, 124], tropic: [104, 142, 84], desert: [206, 182, 138], sand: [222, 190, 136], coast: [126, 152, 92], none: [150, 96, 70], snow: [226, 233, 242], savanna: [196, 176, 104], nordic: [126, 144, 104], medina: [206, 188, 152], colonial: [156, 150, 126], polder: [112, 156, 84] };
    const inside = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
    const near = (x, y, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = clamp01(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1)); return Math.hypot(x - a[0] - u * t, y - a[1] - v * t); };

    const made = {};
    // Dựng một lần: công trình chính trước, rồi các khối riêng, sau đó là nhà và cây xung quanh
    function model(city) {
        if (made[city.id]) return made[city.id];
        let seed = city.id.length * 97 + city.id.charCodeAt(0) * 13 + city.id.charCodeAt(1);
        const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, land = LAND[city.id], style = city.style;
        const things = [], busy = [], thing = (x, y, make, main) => { const parts = []; make(kit(parts), add); things.push({ x, y, parts, main }); };
        function add(x, y, make, r = 0.1, main = false) { busy.push([x, y, r]); thing(x, y, make, main); }
        const first = []; BUILD[city.id](kit(first), add); things.unshift({ x: 0, y: 0, parts: first, main: true });
        const wet = [...(land.water || []), ...(land.pave || [])], many = { modern: 34, low: 40, park: 40, paris: 44, tropic: 46, desert: 18, sand: 14, coast: 26, nordic: 40, medina: 34, colonial: 34, polder: 26 }[style] || 0;
        const free = (x, y, r) => Math.hypot(x, y) < 0.95 - r && !busy.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2] + r) && !wet.some(p => inside(x, y, p) || p.some((a, i) => near(x, y, a, p[(i + 1) % p.length]) < r)) && !(land.sand || []).some(p => inside(x, y, p)) && !land.road.some(([p, w]) => p.some((a, i) => i && near(x, y, p[i - 1], a) < w / 2 + r));
        const grass = (x, y) => (land.lawn || []).some(p => inside(x, y, p));
        const trees = { modern: 0.24, low: 0.34, park: 0.94, paris: 0.3, tropic: 0.72, desert: 0.4, sand: 0.5, coast: 0.7, nordic: 0.16, medina: 0.2, colonial: 0.3, polder: 0.55 }[style];
        for (let i = 0, n = 0; i < 900 && n < many; i++) {
            const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.92, x = Math.cos(a) * d, y = Math.sin(a) * d, green = grass(x, y) || rnd() < trees;
            if (d < city.clear + (green ? 0 : 0.06) || !free(x, y, green ? 0.045 : 0.075)) continue;
            n++; busy.push([x, y, green ? 0.035 : 0.06]);
            const s = 0.8 + rnd() * 0.6, q = rnd(), w = 0.09 + rnd() * 0.05, l = 0.09 + rnd() * 0.05, t = rnd(), h = rnd();
            thing(x, y, K => {
                if (green) { if (style === 'desert' || style === 'sand' || style === 'coast' || style === 'medina' || style === 'colonial' || (style === 'tropic' || city.id === 'saigon' || city.id === 'singapore' || city.id === 'kl') && q < 0.5) K.palm(x, y, s); else if (q < (style === 'low' || style === 'nordic' || city.id === 'seattle' ? 0.6 : 0.25)) K.pine(x, y, s); else K.round(x, y, s, q > 0.8 ? [128, 152, 72] : [92, 136, 70]); return; }
                if (style === 'modern' || style === 'desert') {
                    const z = 0.14 + t * t * 0.36, c = [GLASS, [184, 178, 168], [150, 170, 178], [196, 172, 146]][q * 4 | 0].map(v => v * (0.86 + h * 0.26)), o = { rows: Math.round(z * 17) + 1, cols: 3, glow: 1 };
                    if (h < 0.2) { K.cone(12, x, y, w * 0.55, w * 0.55, 0, z, c, { ...o, cols: 1 }); K.cone(10, x, y, w * 0.4, w * 0.4, z, z + 0.02, [206, 206, 200], { tier: 1 }); }
                    else { K.box(x, y, w, l, 0, z, c, o); if (h > 0.6) { K.box(x, y, w * 0.7, l * 0.7, z, z * 1.28, c, { ...o, rows: Math.round(z * 5) + 1, tier: 1 }); K.box(x, y, w * 0.3, l * 0.3, z * 1.28, z * 1.28 + 0.02, [196, 196, 190], { tier: 2 }); } else { K.box(x + w * 0.16, y, w * 0.32, l * 0.4, z, z + 0.022, [188, 186, 180], { tier: 1 }); if (h > 0.45) K.cone(4, x - w * 0.2, y, 0.005, 0.002, z, z + 0.09, STEEL, { tier: 1 }); } }
                } else if (style === 'paris') { const z = 0.12 + t * 0.06; K.box(x, y, w * 1.15, l, 0, z, [226, 214, 190], { rows: 3, cols: 5, glow: 1 }); K.box(x, y, w * 1.2, l * 1.06, z, z + 0.04, [104, 112, 126], { taper: 0.8, tier: 1, kind: 'arch', rows: 1, cols: 4, glow: 1 }); K.box(x + w * 0.3, y, 0.014, 0.03, z + 0.04, z + 0.06, [186, 110, 82], { tier: 2 }); }
                else if (style === 'sand' || style === 'medina') { const z = 0.05 + t * 0.07; K.box(x, y, w, l, 0, z, style === 'medina' ? [244, 240, 230] : [214, 186, 140], { rows: 1, cols: 3, glow: 1 }); K.box(x + w * 0.15, y, w * 0.5, l * 0.6, z, z + 0.035, style === 'medina' ? [236, 230, 216] : [222, 196, 152], { tier: 1 }); }
                else { const z = 0.07 + t * 0.06, c = [[236, 222, 196], [226, 196, 164], [240, 236, 226], [214, 178, 148]][q * 4 | 0], gay = { nordic: [[196, 66, 54], [238, 234, 224], [70, 118, 158], [230, 186, 84], [92, 146, 116]], colonial: [[236, 156, 148], [142, 204, 206], [246, 214, 128], [170, 208, 156], [240, 232, 214]] }[style], roof = style === 'nordic' ? [92, 100, 110] : style === 'coast' ? [120, 146, 140] : h < 0.3 ? [150, 72, 52] : ROOF, turn = h > 0.5; K.box(x, y, w, l * 0.85, 0, z, gay ? gay[q * 5 | 0] : c, { rows: z > 0.1 ? 2 : 1, cols: 3, glow: 1 }); K.gable(x, y, w * 1.14, l * 1.02, z, z + 0.055, roof, { tier: 1, end: gay ? gay[q * 5 | 0] : c, kind: 'tile', rows: 1, cols: 6 }); if (turn) K.box(x + w * 0.25, y + l * 0.15, 0.018, 0.018, z + 0.02, z + 0.075, [150, 96, 76], { tier: 2 }); }
            });
        }
        const lamps = [];
        for (const [p, w] of land.road) for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.max(1, Math.round(L / 0.09)); for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const x = mix(p[i - 1][0], p[i][0], k / n) - s * (p[i][1] - p[i - 1][1]) / L * w * 0.6, y = mix(p[i - 1][1], p[i][1], k / n) + s * (p[i][0] - p[i - 1][0]) / L * w * 0.6; if (Math.hypot(x, y) < 0.96) lamps.push([x, y]); } }
        for (const t of things) for (const p of t.parts) p.loose = p.faces.some(f => f.both);
        return made[city.id] = { things, lamps, land: ground(land), count: things.reduce((s, t) => s + t.parts.reduce((q, p) => q + p.faces.length, 0), 0) };
    }
    // Đường nét mặt đất tính sẵn theo toạ độ của đế, lúc vẽ chỉ việc nghiêng cả tấm
    function ground(land) {
        const area = list => { if (!list || !list.length) return null; const p = new Path2D(); for (const q of list) { q.forEach((v, i) => (i ? p.lineTo(v[0], v[1]) : p.moveTo(v[0], v[1]))); p.closePath(); } return p; };
        const round = new Path2D(); round.arc(0, 0, 1, 0, TAU);
        return { round, lawn: area(land.lawn), sand: area(land.sand), pave: area(land.pave), water: area(land.water), road: land.road.map(([p, w]) => { const q = new Path2D(); p.forEach((v, i) => (i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1]))); return [q, w]; }) };
    }
    // Bóng đổ: chiếu mọi mặt được nắng xuống nền theo hướng Mặt Trời, gộp thành một hình. Chỉ tính lại khi Mặt Trời đã nhích
    function shadow(m, sun) {
        const key = sun.map(v => Math.round(v * 60)).join();
        if (m.key === key) return m.shade;
        const p = new Path2D(), h = Math.max(0.3, sun[2]), kx = sun[0] / h, ky = sun[1] / h;
        for (const t of m.things) for (const q of t.parts) if (!q.ghost && q.size > 0.03) for (const f of q.faces) {
            if (f.wire) continue;
            const lit = f.n[0] * kx + f.n[1] * ky + f.n[2];
            if (lit <= 0 && !f.both) continue;
            const pts = lit < 0 ? [...f.pts].reverse() : f.pts;
            pts.forEach((v, i) => { const x = v[0] - kx * v[2], y = v[1] - ky * v[2]; if (i) p.lineTo(x, y); else p.moveTo(x, y); }); p.closePath();
        }
        m.key = key;
        return m.shade = p;
    }

    // Giờ địa phương cho mặt đồng hồ, tính lại mỗi nửa phút
    const WILD = { grandcanyon: 99, honolulu: 99, capetown: 99, rio: 0, seoul: 4, everest: 99, mayon: 5, kilimanjaro: 99, sigiriya: 2, machupicchu: -3, petra: -1 };       // khối có tier nhỏ hơn số này là núi rừng, ban đêm rọi đèn yếu
    const SUN = [0.66, 0.62, 0.55], clocks = {};
    function hands(zone) {
        const now = Date.now(), c = clocks[zone];
        if (c && now - c.at < 30000) return c.v;
        const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now).split(':').map(Number);
        return (clocks[zone] = { at: now, v: [(h % 12 + m / 60) / 12, m / 60] }).v;
    }

    // Vẽ một nơi. px, py: chỗ đặt trên màn hình; u: số điểm ảnh của một đơn vị; E, N, Z: ba trục đông, bắc, lên theo khung nhìn;
    // sun: hướng Mặt Trời trong hệ đông, bắc, lên; full: vẽ cả nền, nhà xung quanh và chi tiết
    function draw(c, city, px, py, u, E, N, Z, sun, full) {
        const day = clamp01((sun[2] + 0.12) / 0.34), dusk = clamp01(1 - Math.abs(sun[2]) / 0.25), deep = p => p.x * E[2] + p.y * N[2];
        const at = p => [px + (p[0] * E[0] + p[1] * N[0] + p[2] * Z[0]) * u, py - (p[0] * E[1] + p[1] * N[1] + p[2] * Z[1]) * u];
        const shade = (color, n, glow, high, dim = 1) => {
            const lit = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) * day, base = 0.38 * day + 0.16 + 0.1 * (1 - day);
            if (glow !== 2 && (!glow || !full || color[0] > color[2]) && high !== undefined) {      // công trình chính được rọi đèn từ dưới lên khi trời tối
                const lamp = (1 - day) * Math.max(0.42, 0.8 - high * 0.18) * (0.75 + 0.25 * Math.abs(n[0])) * dim;
                return [1, 0.86, 0.66].map((t, i) => Math.min(255, color[i] * (base + lit * SUN[i] + lamp * t)));
            }
            return [1 + dusk * 0.12, 1, 1 + (1 - day) * 0.55].map((t, i) => glow === 2 ? color[i] * mix(1, 0.92, day) : Math.min(255, color[i] * (base + lit * SUN[i]) * t));
        };
        const rgb = v => `rgb(${v[0] | 0}, ${v[1] | 0}, ${v[2] | 0})`;
        const path = q => { c.beginPath(); for (let i = 0; i < q.length; i++) i ? c.lineTo(q[i][0], q[i][1]) : c.moveTo(q[i][0], q[i][1]); c.closePath(); };
        const m = model(city), { things } = m, wild = WILD[city.id] ?? -99;
        c.lineJoin = 'round'; c.lineCap = 'round';
        if (full) {
            const ring = z => Array.from({ length: 48 }, (_, i) => at([Math.cos(i / 48 * TAU), Math.sin(i / 48 * TAU), z])), flat = (color, k = 1) => rgb(shade(color, [0, 0, 1]).map((v, i) => (v + (1 - day) * [20, 14, 4][i]) * k));
            c.fillStyle = rgb(shade([84, 74, 66], [0, 0, 0.3])); path(ring(-0.075)); c.fill(); c.fillStyle = rgb(shade([124, 106, 86], [0, 0, 0.3])); path(ring(-0.03)); c.fill();
            c.save(); c.transform(E[0] * u, -E[1] * u, N[0] * u, -N[1] * u, px, py);
            const g = m.land; c.fillStyle = flat(GROUND[city.style]); c.fill(g.round); c.clip(g.round);
            const area = (p, color, rim) => { if (!p) return; if (rim) { c.strokeStyle = flat(rim); c.lineWidth = 0.03; c.stroke(p); } c.fillStyle = flat(color); c.fill(p); };
            area(g.lawn, city.style === 'park' ? [116, 160, 92] : LAWN); area(g.sand, [232, 212, 164]); area(g.pave, PAVE); area(g.water, city.id === 'grandcanyon' ? [74, 138, 134] : WATER, city.id === 'grandcanyon' ? null : g.sand ? [214, 236, 236] : [178, 172, 156]);
            for (const [p, w] of g.road) { c.strokeStyle = flat([172, 166, 154]); c.lineWidth = w + 0.018; c.stroke(p); } for (const [p, w] of g.road) { c.strokeStyle = flat([84, 86, 92]); c.lineWidth = w; c.stroke(p); }
            if (u > 60) { c.strokeStyle = `rgba(250, 236, 190, ${0.25 + day * 0.35})`; c.lineWidth = 0.007; c.lineCap = 'butt'; c.setLineDash([0.035, 0.035]); for (const [p, w] of g.road) if (w > 0.04) c.stroke(p); c.setLineDash([]); c.lineCap = 'round'; }
            if (day > 0.05) { c.fillStyle = `rgba(14, 18, 34, ${0.4 * day})`; c.fill(shadow(m, sun)); }
            c.restore();
            if (day < 0.7 && m.lamps.length) { const r = Math.max(0.6, u * 0.0075); c.fillStyle = `rgba(255, 190, 104, ${0.95 * (1 - day)})`; c.beginPath(); for (const l of m.lamps) { const p = at([l[0], l[1], 0.03]); c.rect(p[0] - r, p[1] - r, r * 2, r * 2); } c.fill(); }
            c.strokeStyle = 'rgba(255, 214, 150, 0.35)'; c.lineWidth = 1; path(ring(0)); c.stroke();
        }
        const list = (full ? [...things] : things.filter(t => t.main === true)).sort((a, b) => deep(a) - deep(b)), least = full ? 1.1 : 1.7;
        for (const t of list) {
            t.parts.sort((a, b) => a.tier - b.tier || deep(a) - deep(b) || a.z - b.z);
            for (const p of t.parts) {
                if (p.size * u < least) continue;
                if (p.ghost === true || p.ghost === 3) c.globalAlpha = p.ghost === 3 ? 0.4 * (1 - day) : 0.72;
                let faces = p.faces;
                const dim = p.tier < wild ? 0.4 : 1;
                if (p.loose) { const far = f => { let s = 0; for (const v of f.pts) s += v[0] * E[2] + v[1] * N[2] + v[2] * Z[2]; return s / f.pts.length; }; faces = faces.map(f => [far(f), f]).sort((a, b) => a[0] - b[0]).map(v => v[1]); }
                for (const f of faces) {
                    if (f.wire) {
                        const w = f.wire * u; if (w < 0.18) continue;
                        c.strokeStyle = rgb(shade(f.color, [0, 0, 0.6], f.glow, t.main ? p.z : undefined)); c.lineWidth = Math.max(0.5, w); c.beginPath(); f.pts.forEach((v, i) => { const q = at(v); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); continue;
                    }
                    const facing = f.n[0] * E[2] + f.n[1] * N[2] + f.n[2] * Z[2];
                    if (facing <= 0.001 && !f.both) continue;
                    const n = f.both && facing < 0 ? f.n.map(v => -v) : f.n, q = f.pts.map(at), high = t.main ? p.z : undefined, tone = shade(f.color, n, f.glow, high, dim), more = full && f.rows && q.length === 4;
                    path(q);
                    c.fillStyle = c.strokeStyle = rgb(tone);
                    c.lineWidth = 0.6;
                    c.fill();
                    c.stroke();         // viền cùng màu để hai mặt kề nhau không hở
                    if (more) detail(c, f, q, day, u, f.trim ? rgb(shade(f.trim, n, 0, high)) : null, tone, city.zone);
                }
                c.globalAlpha = 1;
            }
        }
    }

    // Chi tiết trên một mặt bốn cạnh: cửa sổ, cửa vòm, khung sắt, ngói, gạch, đồng hồ
    function detail(c, f, q, day, u, trim, tone, zone) {
        const [A, B, C, D] = q, spot = (s, t) => { const x0 = A[0] + (B[0] - A[0]) * s, y0 = A[1] + (B[1] - A[1]) * s, x1 = D[0] + (C[0] - D[0]) * s, y1 = D[1] + (C[1] - D[1]) * s; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; };
        const cols = Math.max(1, f.cols), H = Math.hypot(D[0] - A[0], D[1] - A[1]), W = Math.max(Math.hypot(B[0] - A[0], B[1] - A[1]), Math.hypot(C[0] - D[0], C[1] - D[1])), tall = H / f.rows, wide = W / cols, kind = f.kind;
        const seg = (s0, t0, s1, t1) => { const a = spot(s0, t0), b = spot(s1, t1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); };
        const pen = (alpha, w) => { c.strokeStyle = trim || `rgba(20, 16, 14, ${alpha})`; c.lineWidth = Math.max(0.45, u * w); c.beginPath(); };
        const loop = (cx, cy, rx, ry, n = 18) => { for (let i = 0; i <= n; i++) { const p = spot(cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } };
        if (H < 1.6 || W < 1.2) return;
        if (kind === 'line') { if (tall < 2) return; pen(0.24, 0.004); for (let i = 1; i <= f.rows; i++) { const t = i / (f.rows + 1); seg(0, t, 1, t); } c.stroke(); return; }
        if (kind === 'pier' || kind === 'tile') {
            if (wide < 1.5) return;
            pen(kind === 'tile' ? 0.26 : 0.22, 0.004);
            for (let j = kind === 'tile' || cols > 1 ? 1 : 0; j < (cols > 1 ? cols : 1) || (cols === 1 && j < 1); j++) seg(j / cols, 0, j / cols, 1);
            if (cols === 1) seg(0.5, 0, 0.5, 1);
            c.stroke(); return;
        }
        if (kind === 'rail') { if (wide < 1.3) return; pen(0.34, 0.004); for (let j = 0; j <= cols; j++) seg(j / cols, 0, j / cols, 0.85); seg(0, 0.85, 1, 0.85); c.stroke(); return; }
        if (kind === 'brick') { if (tall < 1.8) return; pen(0.17, 0.003); for (let i = 1; i < f.rows; i++) seg(0, i / f.rows, 1, i / f.rows); if (wide > 2.4) for (let i = 0; i < f.rows; i++) for (let j = 1; j <= cols; j++) { const s = (j - (i % 2) / 2) / cols; if (s < 1) seg(s, i / f.rows, s, (i + 1) / f.rows); } c.stroke(); return; }
        if (kind === 'x') {        // khung sắt: nền tối lại, thanh chéo sáng
            if (tall < 2.4) return;
            c.fillStyle = `rgba(12, 14, 24, ${trim ? 0.12 : 0.42})`; c.beginPath(); c.moveTo(...spot(0.1, 0.02)); c.lineTo(...spot(0.9, 0.02)); c.lineTo(...spot(0.9, 0.98)); c.lineTo(...spot(0.1, 0.98)); c.fill();
            c.strokeStyle = trim || `rgb(${tone.map(v => Math.min(255, v * 1.08 + 6) | 0).join()})`; c.lineWidth = Math.max(0.5, Math.min(u * 0.011, wide * 0.14)); c.beginPath();
            for (let i = 0; i < f.rows; i++) for (let j = 0; j < cols; j++) { const s0 = j / cols, s1 = (j + 1) / cols, t0 = i / f.rows, t1 = (i + 1) / f.rows; seg(s0, t0, s1, t1); seg(s1, t0, s0, t1); if (i) seg(s0, t0, s1, t0); if (j) seg(s0, t0, s0, t1); }
            c.stroke(); return;
        }
        if (kind === 'clock') {
            const k = W / H, rx = 0.41, ry = 0.41 * k > 0.45 ? 0.45 : 0.41 * k; if (W < 4) return;
            c.fillStyle = '#d8b257'; c.beginPath(); loop(0.5, 0.5, rx * 1.1, ry * 1.1); c.fill(); c.fillStyle = day > 0.5 ? '#f5f1e4' : '#fff3cf'; c.beginPath(); loop(0.5, 0.5, rx * 0.95, ry * 0.95); c.fill();
            const [h, m] = hands(zone), ray = (v, r0, r1) => seg(0.5 + Math.sin(v * TAU) * rx * r0, 0.5 + Math.cos(v * TAU) * ry * r0, 0.5 + Math.sin(v * TAU) * rx * r1, 0.5 + Math.cos(v * TAU) * ry * r1);
            c.strokeStyle = '#1c2230'; if (W > 9) { c.lineWidth = Math.max(0.4, W * 0.018); c.beginPath(); for (let i = 0; i < 12; i++) ray(i / 12, 0.76, 0.9); c.stroke(); } c.lineWidth = Math.max(0.6, W * 0.05); c.beginPath(); ray(h, 0, 0.5); c.stroke(); c.lineWidth = Math.max(0.5, W * 0.032); c.beginPath(); ray(m, 0, 0.8); c.stroke(); return;
        }
        if (kind === 'sun') {
            const k = W / H; if (W < 6) return; c.strokeStyle = trim; c.lineWidth = Math.max(0.6, u * 0.008); c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; seg(0.5 + Math.cos(a) * 0.2, 0.52 + Math.sin(a) * 0.2 * k, 0.5 + Math.cos(a) * 0.36, 0.52 + Math.sin(a) * Math.min(0.42, 0.36 * k)); } c.stroke();
            c.fillStyle = day < 0.5 ? 'rgb(255, 212, 128)' : 'rgb(74, 26, 22)'; c.beginPath(); loop(0.5, 0.52, 0.2, 0.2 * k); c.fill(); c.stroke(); return;
        }
        if (tall < 2 || wide < 1.5) return;
        const arch = kind === 'arch';
        for (const on of day < 0.98 && f.glow ? [false, true] : [false]) {
            c.beginPath(); let any = false;
            for (let i = 0; i < f.rows; i++) for (let j = 0; j < cols; j++) {
                const h = Math.sin((f.seed + 1) * 12.9 + i * 78.2 + j * 37.7) * 43758.5, lit = !!f.glow && h - Math.floor(h) < (arch ? 0.8 : 0.62) * (1 - day);
                if (lit !== on) continue;
                any = true;
                const s0 = (j + 0.2) / cols, s1 = (j + 0.8) / cols, t0 = (i + (arch ? 0.1 : 0.26)) / f.rows, t1 = (i + 0.8) / f.rows;
                c.moveTo(...spot(s0, t0)); c.lineTo(...spot(s1, t0));
                if (arch) { const y = (i + 0.56) / f.rows, z = (i + 0.76) / f.rows, e = (i + 0.86) / f.rows, w = s1 - s0; c.lineTo(...spot(s1, y)); if (wide > 3) c.lineTo(...spot(s1 - w * 0.14, z)); c.lineTo(...spot((s0 + s1) / 2, e)); if (wide > 3) c.lineTo(...spot(s0 + w * 0.14, z)); c.lineTo(...spot(s0, y)); }
                else { c.lineTo(...spot(s1, t1)); c.lineTo(...spot(s0, t1)); }
                c.closePath();
            }
            if (!any) continue;
            c.fillStyle = on ? 'rgba(255, 206, 120, 0.95)' : arch ? `rgba(34, 26, 28, ${0.34 + day * 0.18})` : `rgba(24, 40, 62, ${0.2 + day * 0.24})`;
            c.fill();
            if (arch && trim && wide > 4) { c.strokeStyle = trim; c.lineWidth = Math.max(0.5, u * 0.004); c.stroke(); }
        }
    }

    return { LIST, draw, model };
})();
