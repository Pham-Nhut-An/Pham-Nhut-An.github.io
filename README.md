# jardani-pham.work

Trang cá nhân của Phạm Nhựt An: đồ đang dùng, sở thích và dự án nhỏ.

- `index.html`: toàn bộ nội dung và hố đen WebGL.
- `battleworld.js`: cảnh kết khi cả sáu hành tinh bị nuốt. Mở thẳng bằng `/#battleworld`.
- `title.js`: tựa phim BATTLEWORLD. Các mốc thời gian nằm ở dòng `IN`, `SWEEP`, `OUT`, `END`.
- `skirmish.js`: các trận đánh, phép của Doom và cảnh Doctor Strange quay ngược thời gian trên Battleworld. Màu và cặp đấu nằm ở `HEROES`, `FIGHTS` đầu file.
- `music.js`: trình phát nhạc.
- `pomodoro.js`: đồng hồ Pomodoro trong khung nhạc. Bốn phiên học thì nghỉ dài gấp ba.
- `links.js`: phát nhạc bằng link YouTube Music, Apple Music, Spotify, SoundCloud, Zing MP3. Link muốn ai vào web cũng thấy thì thêm vào `MY_LINKS`.
- `i18n.js`: đổi ngôn ngữ Việt / Anh. Thêm `?lang=en` vào địa chỉ để mở bản tiếng Anh.
- `dong-ho/`: đồng hồ giờ Việt Nam để canh giờ sale. Các giờ bấm nhanh nằm ở `PRESETS` đầu file `dong-ho.js`. `cua-so-noi.js` dựng video để đồng hồ chạy trong cửa sổ nổi khi mở app khác.
- `style.css`: CSS build sẵn từ Tailwind v3. Nếu thêm class Tailwind mới vào `index.html` thì phải build lại.
- `og.jpg`: ảnh hiện ra khi chia sẻ link.
- `CNAME`: tên miền cho GitHub Pages.

## Thêm dự án

Trong `index.html`, tìm `content-projects`, chép một khối `<article>` rồi đổi nội dung. Dùng lại các class có sẵn thì không cần build lại CSS.

## Thêm nhạc

Bỏ file vào thư mục `music/`, rồi thêm một dòng vào `MY_TRACKS` ở đầu `music.js`. Chỉ đăng nhạc bạn có quyền chia sẻ, vì ai vào web cũng tải được file.

## Dịch sang tiếng Anh

Bản tiếng Anh nằm cạnh bản tiếng Việt: `<p data-en="Hello">Xin chào</p>`. Sửa câu nào thì sửa cả hai.

## Build lại CSS

    npm install tailwindcss@3
    npx tailwindcss -c tailwind.config.js -i input.css -o style.css --minify
