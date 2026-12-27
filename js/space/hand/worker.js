/* Nhận diện bàn tay, chạy riêng một luồng (Web Worker) để cảnh hố đen không bị giật.
   Nhận từng khung hình từ hand.js, trả về 21 điểm của bàn tay. Không gửi gì ra ngoài.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
self.exports = {};
importScripts('vision_bundle.js');

const here = new URL('.', self.location.href).href;
let finder = null;

self.onmessage = async e => {
    if (e.data.frame) {
        let hand = null;
        try { hand = finder.detectForVideo(e.data.frame, e.data.at).landmarks[0] || null; } finally { e.data.frame.close(); }
        self.postMessage({ hand });
        return;
    }
    try {
        const { FilesetResolver, HandLandmarker } = self.exports;
        finder = await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(here.slice(0, -1)), {
            baseOptions: { modelAssetPath: here + 'hand_landmarker.task', delegate: 'CPU' },    // để card đồ hoạ rảnh cho hố đen
            runningMode: 'VIDEO',
            numHands: 1
        });
        self.postMessage({ ready: true });
    } catch (err) {
        self.postMessage({ failed: String(err) });
    }
};
