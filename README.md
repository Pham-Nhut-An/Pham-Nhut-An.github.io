# jardani-pham.work

Trang cá nhân của Phạm Nhựt An: đồ đang dùng, sở thích và dự án nhỏ.

- `index.html`: toàn bộ nội dung và hố đen WebGL.
- `style.css`: CSS build sẵn từ Tailwind v3. Nếu thêm class Tailwind mới vào `index.html` thì phải build lại.
- `og.jpg`: ảnh hiện ra khi chia sẻ link.
- `CNAME`: tên miền cho GitHub Pages.

## Thêm dự án

Trong `index.html`, tìm `content-projects`, chép một khối `<article>` rồi đổi nội dung. Dùng lại các class có sẵn thì không cần build lại CSS.

## Build lại CSS

    npm install tailwindcss@3
    npx tailwindcss -c tailwind.config.js -i input.css -o style.css --minify
