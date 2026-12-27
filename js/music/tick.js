// Đồng hồ cho keys.js: trong worker thì trình duyệt không hãm lại khi trang nằm nền
setInterval(() => postMessage(0), 8);
