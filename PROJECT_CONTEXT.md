# PROJECT CONTEXT — Hệ thống Quản lý & Nộp Giáo án Lữ đoàn 575
repo: https://github.com/danangcitizen/nopgiaoan
## 1. Tổng quan
Web app nội bộ (LAN, không internet) giúp Lữ đoàn 575 số hóa quy trình giao hạn – nộp – 
ký duyệt giáo án huấn luyện theo cấu trúc phân cấp quân sự:

  LỮ ĐOÀN → TIỂU ĐOÀN → ĐẠI ĐỘI → TRUNG ĐỘI

## 2. Tech stack
- Backend: NestJS 11 + TypeORM 0.3 + SQL Server, JWT (access 15m/refresh 30d), class-validator
- Frontend: React 19 + Vite 7 + TailwindCSS 3, react-router-dom v7, axios, react-hot-toast
- File xử lý: adm-zip / archiver / jszip (zip giáo án), mammoth (đọc .docx), 
  pdf-lib/pdf-parse (đọc .pdf) để tự động quét chữ ký trong file nộp
- Chữ ký số: ảnh chữ ký cấp phát bởi ADMIN (upload hoặc ký tay qua canvas), lưu trong 
  bảng digital_signatures, liên kết 1-1 với User
- Dùng gotenberg để convertDocxToPdf, g.a lưu song song docx, pdf
- 
- Có dùng fastApi - python qua image-service
## 3. Domain model chính (bảng DB)
- `Unit` (units): id, name, type (enum LU_DOAN/TIEU_DOAN/DAI_DOI/TRUNG_DOI), parentId (self-ref tree)
- `User` (users): username, password (bcrypt), role (ADMIN/MOD/USER), unitId, forceChangePassword,
  lastLoginAt/IP, digitalSignature (1-1)
- `Deadline` (deadlines): week/month/year, dueDate, unitId (đơn vị NHẬN), assignedBy (enum cấp GIAO),
  assignedByUnitId (đơn vị giao cụ thể), requiredCount (định mức số bài), createdById
- `LessonPlan` (lesson_plans): file giáo án đã nộp — unitId, submittedById, deadlineId, groupId
  (nhóm các file cùng 1 lần nộp ZIP), status (DA_KY/CHUA_KY), type (SUBMISSION/TEMPLATE), filePath/fileName
- `DigitalSignature` (digital_signatures): userId, signatureUrl, isActive
- `Notification`, `AuditLog` (RESET_PASSWORD/CREATE_USER/DELETE_USER/SWAP_UNIT)

## 4. Business rules quan trọng
- LỮ ĐOÀN không tự nộp giáo án, chỉ giao hạn.
- Quyền giao hạn: LU_DOAN → TIEU_DOAN/DAI_DOI; TIEU_DOAN → DAI_DOI/TRUNG_DOI; DAI_DOI → TRUNG_DOI.
- Khi nộp ZIP, backend tự động bung file, quét .docx/.pdf tìm dấu hiệu đã ký (ảnh + từ khóa 
  "PHÊ DUYỆT"/"KẾT LUẬN"/"ĐẠI ĐỘI TRƯỞNG") để gắn status DA_KY/CHUA_KY; nếu chưa đủ ký thì 
  yêu cầu FE xác nhận "nộp cưỡng ép" (forceUpload).
- Chỉ được xoá (gỡ) giáo án đã nộp trong vòng 24h và chỉ người nộp mới được xoá.
- Trạng thái deadline tính động: CHƯA NỘP / ĐANG NỘP / ĐÃ NỘP / NỘP TRỄ / QUÁ HẠN dựa trên
  submitted vs requiredCount vs dueDate.
- Hoán đổi (swap) chỉ áp dụng cho ĐẠI ĐỘI hoặc TRUNG ĐỘI, cùng cấp, ghi AuditLog.
- Xoá Trung đội sẽ xoá luôn account gắn với đơn vị đó.
- ForceChangePasswordGuard chặn toàn bộ API trừ whitelist (login/refresh/change-password/me/security/
  notifications) khi user.forceChangePassword = true.

## 5. Kiến trúc thư mục
backend/src/
  auth/ (JWT strategy, guards: JwtAuthGuard, RolesGuard, ForceChangePasswordGuard, SkipAuth/Public decorators)
  users/, units/, deadlines/, lesson-plans/, digital-signatures/, notification/, dashboard/, audit-logs/
frontend/src/
  api/ (axiosClient với interceptor tự refresh token khi 401)
  context/AuthContext.tsx (quản lý accessToken/user, auto-load /auth/me)
  pages/upload/ (UploadTab, DeadlineTab, SetDeadlineTab, HistoryTab, TemplateTab, SubordinateLessonsTab)
  pages/admin/ (AdminUsers, UnitSwapLogs, AdminRoute)
  components/ (Sidebar, Topbar, NotificationBell/Dropdown, ProtectedRoute)

## 6. Quy ước code hiện có (để giữ nhất quán khi sửa)
- Toàn bộ text UI bằng tiếng Việt, có dùng emoji trong label/toast.
- API prefix `/api`, dùng Bearer token, axiosClient tự retry 1 lần khi 401 bằng refreshToken.
- File upload luôn giới hạn .zip <100MB, dùng multer diskStorage riêng cho từng loại 
  (lesson-plan.storage.ts, template.storage.ts).
- Style Tailwind theo theme tối (bg-[#0b1422], bg-gray-800/900, accent sky/emerald/purple).
- Một số file còn code thử nghiệm/debug (console.log, comment block cũ) — không phải chuẩn để copy.

## 7. Các điểm cần lưu ý / nợ kỹ thuật đã thấy trong code
- `AuthContext.tsx` có `if(location.pathname = "helps")` — lỗi gán thay vì so sánh (bug tiềm ẩn).
- `archiver("zip","rar", ...)` trong lesson-plans.service.ts — archiver chỉ nhận 1 format, tham số thứ 2 thừa.
- Một số route trùng lặp/giữa chừng (AuditLogDetail gọi getMyAuditLogs thay vì API theo id cụ thể).
- CORS origin hard-code IP LAN cụ thể trong main.ts — cần đổi khi đổi mạng.
- `.gitignore` backend có conflict marker chưa merge (<<<<<<< HEAD).

## 8. Ngữ cảnh làm việc với Minh Hòa
- Đang đồng thời phát triển hệ thống này VÀ soạn báo cáo sáng kiến (văn bản hành chính chính thức)
  mô tả hệ thống — cần văn phong tiếng Việt hành chính/quân đội, không dùng bullet, viết liền mạch.
- Ưu tiên trả lời ngắn gọn, tự suy luận theo ngữ cảnh thay vì hỏi lại nhiều.