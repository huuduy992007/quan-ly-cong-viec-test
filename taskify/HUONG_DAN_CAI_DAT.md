# Hướng dẫn cài đặt Taskify (Windows)

## Yêu cầu
- Node.js (bạn đã có)
- MySQL 8.0+
- VS Code (bạn đã có)

---

## BƯỚC 1 — Cài MySQL (nếu chưa có)

1. Vào https://dev.mysql.com/downloads/installer/
2. Tải "MySQL Installer for Windows" (bản ~400MB)
3. Chạy installer → chọn "Developer Default" → Next → Execute
4. Trong bước "Accounts and Roles":
   - Đặt mật khẩu root (VD: `12345678`) → NHỚ mật khẩu này
5. Cài xong, mở "MySQL Command Line Client" (tìm trong Start Menu)
6. Nhập mật khẩu root → gõ lệnh:

```sql
CREATE DATABASE taskify;
EXIT;
```

---

## BƯỚC 2 — Tải và mở dự án

1. Giải nén file `taskify.zip` vào thư mục bạn muốn (VD: `C:\Projects\taskify`)
2. Mở VS Code → File → Open Folder → chọn thư mục `taskify`

---

## BƯỚC 3 — Cài đặt Backend

Mở Terminal trong VS Code (Ctrl + `) rồi chạy từng lệnh:

```bash
cd backend
npm install
```

Đợi cài xong (1-2 phút), sau đó:

### Cấu hình file .env

Mở file `backend/.env` trong VS Code, sửa dòng DATABASE_URL:

```
DATABASE_URL="mysql://root:MẬT_KHẨU_CỦA_BẠN@localhost:3306/taskify"
```

> Thay `MẬT_KHẨU_CỦA_BẠN` bằng mật khẩu MySQL bạn đặt ở Bước 1
> Ví dụ nếu mật khẩu là 12345678:
> `DATABASE_URL="mysql://root:12345678@localhost:3306/taskify"`

### Tạo bảng trong database

```bash
npx prisma migrate dev --name init
```

Lệnh này tự tạo tất cả các bảng trong MySQL. Nếu thành công sẽ thấy:
`✔ Generated Prisma Client`

### Chạy backend

```bash
npm run dev
```

Thấy dòng: `Server đang chạy tại http://localhost:3000` là thành công ✓

---

## BƯỚC 4 — Chạy Frontend

Mở terminal MỚI (nhấn dấu + trong terminal VS Code):

```bash
cd frontend
```

Cài extension **Live Server** trong VS Code:
1. Nhấn `Ctrl+Shift+X`
2. Tìm "Live Server" (tác giả Ritwick Dey)
3. Install

Sau đó:
1. Mở file `frontend/index.html` trong VS Code
2. Click chuột phải → **"Open with Live Server"**
3. Trình duyệt tự mở tại `http://127.0.0.1:5500`

---

## BƯỚC 5 — Kiểm tra hoạt động

1. Trình duyệt mở ra trang đăng nhập Taskify
2. Click "Đăng ký" → tạo tài khoản mới
3. Đăng nhập → tạo project → tạo task
4. Thử kéo thả Kanban Board

✅ Nếu làm được hết = cài đặt thành công!

---

## Cấu trúc thư mục

```
taskify/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma      ← Cấu trúc database
│   ├── src/
│   │   ├── controllers/       ← Xử lý logic
│   │   │   ├── auth.js
│   │   │   ├── projects.js
│   │   │   └── tasks.js
│   │   ├── middleware/
│   │   │   └── auth.js        ← Kiểm tra JWT
│   │   ├── routes/            ← Định nghĩa API
│   │   │   ├── auth.js
│   │   │   ├── projects.js
│   │   │   └── tasks.js
│   │   └── index.js           ← Điểm khởi động server
│   ├── .env                   ← Cấu hình (không commit lên GitHub)
│   └── package.json
│
└── frontend/
    ├── css/
    │   └── style.css          ← Toàn bộ giao diện
    ├── js/
    │   ├── api.js             ← Gọi API backend
    │   ├── auth.js            ← Đăng nhập/đăng ký
    │   ├── projects.js        ← Quản lý project
    │   ├── tasks.js           ← Quản lý task
    │   ├── kanban.js          ← Kanban kéo thả
    │   └── app.js             ← Điều hướng chính
    └── index.html             ← Trang duy nhất (SPA)
```

---

## Danh sách API

| Method | URL | Chức năng |
|--------|-----|-----------|
| POST | /api/auth/register | Đăng ký |
| POST | /api/auth/login | Đăng nhập |
| GET | /api/auth/me | Thông tin user |
| GET | /api/projects | Danh sách project |
| POST | /api/projects | Tạo project |
| PUT | /api/projects/:id | Sửa project |
| DELETE | /api/projects/:id | Xóa project |
| GET | /api/tasks | Danh sách task (có filter) |
| POST | /api/tasks | Tạo task / sub-task |
| PUT | /api/tasks/:id | Sửa task |
| DELETE | /api/tasks/:id | Xóa task |
| PATCH | /api/tasks/:id/status | Cập nhật trạng thái |

---

## Xử lý lỗi thường gặp

**Lỗi: "Cannot connect to database"**
→ Kiểm tra MySQL đang chạy: vào Start Menu → tìm "Services" → tìm "MySQL80" → Start

**Lỗi: "Access denied for user root"**
→ Sai mật khẩu trong file `.env`, kiểm tra lại

**Lỗi: "Port 3000 already in use"**
→ Mở Task Manager → tìm Node.js → End task, rồi chạy lại `npm run dev`

**Frontend không kết nối được backend**
→ Kiểm tra backend đang chạy (terminal thấy "Server đang chạy tại http://localhost:3000")
→ Mở `frontend/js/api.js` dòng đầu, đảm bảo `API_URL = 'http://localhost:3000/api'`

---

## Chạy lại sau khi tắt máy

Mỗi lần muốn dùng lại:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
- Mở VS Code → click chuột phải vào `index.html` → Open with Live Server

----Lệnh Chạy DataBase
cd taskify/backend
npx prisma studio

