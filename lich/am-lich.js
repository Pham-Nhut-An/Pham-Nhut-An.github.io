/* Lịch âm Việt Nam, năm 1970 tới 2050, tính theo giờ Việt Nam (UTC+7) từ vị trí thật của Mặt Trăng và Mặt Trời.
   Ngày được đếm bằng số nguyên: số ngày kể từ 1/1/1970. Tháng 11 âm chứa Đông chí; năm có 13 tháng thì tháng đầu tiên
   không có trung khí là tháng nhuận. Vì tính theo UTC+7 nên vài năm lệch lịch Trung Quốc (Tết 1985, 2007, 2030).
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Am = (() => {
    const FIRST = 1970, LAST = 2050, DAY = 864e5;
    // Mỗi năm âm một số: 6 bit ngày Tết (tính từ 1/1 dương), 4 bit tháng nhuận, rồi mỗi tháng một bit (1 là tháng đủ 30 ngày)
    const YEARS = '1s3z8 3n1ay 1rlt9 1qm8x 43qja 1lvl5 384ym f19s vw2t 1s523 24r3i 248wz 4jrbs 21usr 1m1wg 3868k qgx3 w2qk 12dyn 2b2n8 4rrru 29v71 21vky 1m2ty 1m3hk 3bw2m uf5d 1ro6d 3k123 14xm6 10xsz 3axw7 t1d6 1m6n3 3byxh uf53 1s15o 1tfe7 22n8l 45d21 1ngh8 t2xt 1nzme 1o5rc 3dqhq wpbl 24nxi 4kknv 28ab2 1ypsz 3xhco tzca 1o5r3 3dwgl 12bl4 2aaho 14567 zcx0 1yqu1 q88b u3a8 1oz4m 1s4rt 3n1lq 1t0dt 1qm92 43qmz 1lvl9 q9sy 1gklz vw2y 1tjbz 49i8l 248x4 4jrh9 21usv 1m1wk 386e1 qgx8 11oo0 24s0m'.split(' ').map(s => parseInt(s, 36));
    // 24 tiết khí mỗi năm: chữ số là số ngày lệch so với mùng 3 (tiết đầu tháng) và 18 (tiết cuối tháng)
    const ROWS = '210022112223344444554433 210022112223344444554443 220022112223344544554443 220022122223444544554443 220022122323444544554443 220022122323444545554443 220022122323444545554444 221022122323444545554444 221022122323454545554444 221022222323454545554444 221022222333454545554444 221122112222344444454333 221122222333454545554444 221122222333454555554444 221123222333454555554444 221133222333454555554444 221133222333455555554444 221133223333455555554444 221133223333455555565444 221133223334455555565444 321122112222344444454333 321122112223344444454333 321122112223344444454433 321122112223344444554433 321122112223344544554443 321122112223444544554443 321133223334455555565444 321133223334455555565544 321133223334455555665544 321133223334555655665554 321133233334555655665554 331122122223444544554443 331122122323444545554443 331122122323454545554444 331133233434555655665554 332122122323454545554444'.split(' ');
    const TERM_ROW = 'ryzfquxejtwdjswaiswahsw9hsw9gsw9frv8fqp6ejo6cin5cin59hn59hn59fn48fm37fl27ek16cb05', DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const num = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY);
    const solar = n => { const t = new Date(n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; };

    const months = [];
    YEARS.forEach((v, i) => {
        const y = FIRST + i, leap = v >> 6 & 15;
        let start = num(y, 1, 1) + (v & 63);
        for (let k = 0, m = 1; k < (leap ? 13 : 12); k++) {
            const isLeap = !!leap && k === leap;
            if (k && !isLeap) m++;
            const len = 29 + (v >> 10 + k & 1);
            months.push({ start, len, m, leap: isLeap, y });
            start += len;
        }
    });
    const min = num(1970, 3, 1), max = num(LAST, 12, 31);

    function lunar(n) {
        let a = 0, b = months.length - 1;
        while (a < b) { const c = a + b + 1 >> 1; if (months[c].start <= n) a = c; else b = c - 1; }
        const t = months[a];
        return { d: n - t.start + 1, m: t.m, y: t.y, leap: t.leap, len: t.len };
    }
    // Ngày âm sang số ngày; tháng thiếu mà hỏi ngày 30 thì trả null
    function fromLunar(d, m, y, leap = false) {
        const t = months.find(x => x.y === y && x.m === m && x.leap === leap);
        return t && d >= 1 && d <= t.len ? t.start + d - 1 : null;
    }
    const leapOf = y => YEARS[y - FIRST] >> 6 & 15;
    const monthLen = (m, y, leap = false) => (months.find(x => x.y === y && x.m === m && x.leap === leap) || {}).len || 0;

    const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const JD = 2440588;   // ngày Julius của 1/1/1970
    const canChi = {
        day: n => CAN[(n + JD + 9) % 10] + ' ' + CHI[(n + JD + 1) % 12],
        month: (m, y) => CAN[(y * 12 + m + 3) % 10] + ' ' + CHI[(m + 1) % 12],
        year: y => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12]
    };
    // Giờ hoàng đạo theo chi của ngày (ngày Tý giống ngày Ngọ, Sửu giống Mùi…)
    const GOOD = ['110100101100', '001101001011', '110011010010', '101100110100', '001011001101', '010010110011'];
    const goodHours = n => [...GOOD[(n + JD + 1) % 12 % 6]].flatMap((v, i) => v === '1' ? [{ chi: CHI[i], from: (i * 2 + 23) % 24, to: (i * 2 + 1) % 24 }] : []);

    const TERMS = ['Tiểu hàn', 'Đại hàn', 'Lập xuân', 'Vũ thủy', 'Kinh trập', 'Xuân phân', 'Thanh minh', 'Cốc vũ', 'Lập hạ', 'Tiểu mãn', 'Mang chủng', 'Hạ chí',
        'Tiểu thử', 'Đại thử', 'Lập thu', 'Xử thử', 'Bạch lộ', 'Thu phân', 'Hàn lộ', 'Sương giáng', 'Lập đông', 'Tiểu tuyết', 'Đại tuyết', 'Đông chí'];
    const termDay = (y, i) => num(y, (i >> 1) + 1, +ROWS[DIGITS.indexOf(TERM_ROW[y - FIRST])][i] + (i % 2 ? 18 : 3));
    function term(n) {
        const { y, m } = solar(n);
        let i = m * 2 - 1, yy = y;
        while (termDay(yy, i) > n) if (--i < 0) { i = 23; yy--; }
        return { name: TERMS[i], first: termDay(yy, i) === n };
    }
    return { num, solar, lunar, fromLunar, leapOf, monthLen, canChi, goodHours, term, min, max, FIRST, LAST };
})();
