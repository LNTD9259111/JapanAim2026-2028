# Quỹ Du lịch Nhật Bản ✈️🇯🇵

Dashboard Node.js/React để theo dõi quỹ tiết kiệm du lịch Nhật Bản.

## Chạy website

```bash
npm install
npm run dev
```

Sau đó mở:

```text
http://localhost:5173
```

## Dữ liệu

- Lịch sử góp quỹ lưu ở `data/db.json`.
- Ảnh bill/chuyển khoản lưu ở `data/uploads`.
- Ảnh giao diện và minh họa Nhật Bản nằm trong `public/assets`.

## Nhắc 22:00

Website dùng Web Notification API. Trình duyệt cần được bật quyền thông báo, và website cần đang mở để nhắc hằng ngày lúc 22:00.
