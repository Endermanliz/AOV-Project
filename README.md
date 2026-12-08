# Liên Quân Meta Hub (Next.js + Prisma + AI Patch Pipeline)

Nền tảng tra cứu thông số **Tướng, Trang bị, Bảng ngọc, Phù hiệu**, mô phỏng chỉ số thực tế (**Build Simulator**) và pipeline tự động phát hiện + bóc tách **Patch Note** từ trang chủ Garena bằng AI chờ duyệt 1-click.

## Kiến trúc dự án

- `src/app/` — Next.js App Router (Trang chủ, `/heroes`, `/heroes/[slug]`, `/items`, `/arcana`, `/enchantments`, `/simulator`, `/admin`)
- `src/lib/data.ts` — Lớp truy cập dữ liệu (tự dùng PostgreSQL qua Prisma khi có `DATABASE_URL`, hoặc fallback sang `src/data/seed-data.ts` ở chế độ preview)
- `src/lib/stats-calculator.ts` — Bộ tính chỉ số tướng Lv.1–15 + 6 trang bị + 30 ngọc
- `prisma/schema.prisma` & `prisma/seed.ts` — Schema PostgreSQL và script khởi tạo dữ liệu mẫu
- `scripts/sync-patch-notes.mjs` — Script quét tin tức Patch Note từ `lienquan.garena.vn` + dùng Gemini API bóc tách JSON gửi về `/api/admin/drafts`
- `.github/workflows/sync-patch-notes.yml` — GitHub Actions Cron chạy hằng ngày

## Hướng dẫn chạy trong Visual Studio Code

1. **Cài Node.js (LTS v20+)** nếu máy chưa có.
2. Mở Terminal trong VS Code (`Ctrl + ~`) và chạy:
   ```bash
   npm install
   npm run dev
   ```
   Mở `http://localhost:3000` để xem ngay ở **Local Preview Mode** (chưa cần cài DB vẫn chạy full giao diện & Simulator).

3. **Kết nối PostgreSQL thật (Supabase / Neon / Local Postgres):**
   ```bash
   cp .env.example .env
   # Điền DATABASE_URL và ADMIN_API_SECRET vào .env
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

4. **Bật tự động cập nhật Patch Note (GitHub Actions):**
   Push repo lên GitHub và thêm các **Repository Secrets**:
   - `APP_BASE_URL` (URL web đã deploy lên Vercel, vd `https://lienquan-hub.vercel.app`)
   - `ADMIN_API_SECRET` (khớp với `.env` trên Vercel)
   - `GEMINI_API_KEY` (API key Gemini để đọc bài Patch Note ra JSON)
   - `DISCORD_WEBHOOK_URL` *(tùy chọn)* — nhận thông báo mỗi khi có Patch Draft mới.

   Test thử script local trước khi push:
   ```bash
   node scripts/sync-patch-notes.mjs --dry-run
   ```
