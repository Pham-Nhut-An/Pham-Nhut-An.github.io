/* Các khung nhỏ mở từ thanh nút góc phải: nhạc, Pomodoro, pin và DPI, cài đặt. Mỗi lúc chỉ mở một khung.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Menu = (() => {
    const NAMES = ['music', 'pomo', 'gear', 'setup'];
    const $ = id => document.getElementById(id);

    function show(name) {       // không có tên thì đóng hết
        for (const n of NAMES) {
            $(n + '-panel').hidden = n !== name;
            $(n + '-pill').setAttribute('aria-expanded', n === name);
        }
        if (name === 'gear') Gear.refresh();
    }
    const toggle = name => show($(name + '-panel').hidden ? name : null);

    // Bấm ra ngoài hoặc Escape thì đóng
    window.addEventListener('pointerdown', e => { if (!e.target.closest('.pop, [data-act^="Menu."]')) show(); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') show(); });
    return { show, toggle };
})();
