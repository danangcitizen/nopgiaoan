# PROJECT CONTEXT — Hệ thống Quản lý & Nộp Giáo án Lữ đoàn 575

## 1. Tổng quan

Web app nội bộ (LAN, không internet) giúp Lữ đoàn 575 số hóa quy trình:

* Giao hạn nộp giáo án
* Nộp và quản lý giáo án huấn luyện
* Ký duyệt giáo án
* Quản lý kế hoạch huấn luyện
* Tự động tạo lịch huấn luyện từ biểu mẫu kế hoạch
* Theo dõi tiến độ thực hiện theo cấu trúc phân cấp:

```
LỮ ĐOÀN
 └── TIỂU ĐOÀN
      └── ĐẠI ĐỘI
           └── TRUNG ĐỘI
```

---

# 2. Tech stack

## Backend

* NestJS 11
* TypeORM 0.3
* SQL server
* JWT Authentication

  * Access token: 15 phút
  * Refresh token: 30 ngày
* class-validator
* Multer xử lý upload file

## Frontend

* React 19
* Vite 7
* TailwindCSS 3
* react-router-dom v7
* axios
* react-hot-toast

## Xử lý file

* adm-zip / jszip / archiver:

  * xử lý file ZIP giáo án

* mammoth:

  * đọc nội dung DOCX

* pdf-lib / pdf-parse:

  * đọc PDF
  * kiểm tra nội dung ký duyệt

* Parser DOCX/XLSX:

  * đọc kế hoạch huấn luyện
  * trích xuất thông tin bài học
  * tạo dữ liệu lịch huấn luyện tự động

---

# 3. Domain model chính

## Nhóm hệ thống hiện có

### units

Quản lý cây tổ chức:

```
LỮ ĐOÀN
TIỂU ĐOÀN
ĐẠI ĐỘI
TRUNG ĐỘI
```

Fields chính:

* id
* name
* type
* parentId

---

### users

Quản lý tài khoản:

* username
* password
* role

  * ADMIN
  * MOD
  * USER
* unitId
* forceChangePassword
* lastLoginAt
* digitalSignature

---

### deadlines

Quản lý hạn nộp:

* week
* month
* year
* dueDate
* unitId
* assignedBy
* assignedByUnitId
* requiredCount
* createdById

---

### lesson_plans

Quản lý giáo án đã nộp:

* unitId
* submittedById
* deadlineId
* groupId
* status
* type
* filePath
* fileName

---

### digital_signatures

Quản lý chữ ký số:

* userId
* signatureUrl
* isActive

---

# 4. Module kế hoạch huấn luyện (triển khai mới)

## Sprint 1 — Core Training Schedule

Mục tiêu:

Xây dựng nền tảng quản lý danh mục huấn luyện và lịch huấn luyện.

### training_objects

Đối tượng huấn luyện:

Ví dụ:

* Chiến sĩ mới
* Phân đội
* Cán bộ

---

### lesson_categories

Danh mục bài học:

Ví dụ:

* Chính trị
* Quân sự
* Hậu cần
* Kỹ thuật

---

### training_lessons

Danh sách bài học:

Thông tin:

* tên bài học
* nội dung
* thời lượng
* categoryId
* objectId

---

### training_locations

Địa điểm huấn luyện:

Ví dụ:

* Hội trường
* Bãi tập
* Thao trường

---

### training_schedules

Lịch huấn luyện:

Lưu:

* bài học
* đơn vị
* thời gian
* địa điểm
* người phụ trách
* trạng thái

---

# Sprint 2 — Quản lý giáo án và tài liệu

Mục tiêu:

Liên kết kế hoạch huấn luyện với file giáo án thực tế.

## lesson_plan_files

Quản lý file giáo án:

* DOCX
* PDF
* XLSX

Thông tin:

* lessonId
* filePath
* fileName
* uploadedBy
* status

---

## training_materials

Quản lý tài liệu huấn luyện:

Ví dụ:

* giáo trình
* hình ảnh
* video
* tài liệu tham khảo

---

## lesson_plan_materials

Bảng liên kết:

```
training_lessons
        |
        |
lesson_plan_materials
        |
        |
training_materials
```

---

# Sprint 3 — Import kế hoạch và tự động hóa

Mục tiêu:

Tự động tiếp nhận biểu mẫu kế hoạch huấn luyện và sinh dữ liệu.

## training_plan_imports

Lưu thông tin lần import:

* file gốc
* người import
* thời gian import
* trạng thái xử lý

---

## training_plan_import_details

Chi tiết dữ liệu sau khi đọc file:

* ngày học
* bài học
* đơn vị
* địa điểm
* thời lượng
* trạng thái mapping

---

## Parser DOCX/XLSX

Chức năng:

* Upload kế hoạch huấn luyện
* Đọc nội dung file
* Nhận diện:

  * ngày tháng
  * tên bài học
  * đối tượng
  * địa điểm
  * thời gian

Sau khi parser thành công:

```
DOCX/XLSX
      |
      |
 Parser
      |
      |
training_plan_import_details
      |
      |
training_schedules
```

---

## Tự động tạo training_schedules

Sau khi import:

Hệ thống tự sinh lịch:

* ngày huấn luyện
* bài học
* địa điểm
* đơn vị
* người phụ trách

Giảm nhập liệu thủ công.

---

## Cơ chế thông báo

### Thông báo trước 14 ngày

Hệ thống tự kiểm tra:

```
training_schedules.startDate - currentDate <= 14 ngày
```

Nếu đúng:

→ tạo notification nhắc chuẩn bị giáo án.

---

## Bỏ qua thông báo nếu giáo án đã được duyệt

Điều kiện:

```
training_schedule
        |
        |
lesson_plan_file
        |
        |
status = APPROVED
```

Nếu giáo án đã được duyệt:

* Không gửi nhắc
* Không tạo notification

---

# 5. Business rules quan trọng

* Lữ đoàn không tự nộp giáo án, chỉ giao hạn.

* Quyền giao hạn:

  * LỮ ĐOÀN → TIỂU ĐOÀN / ĐẠI ĐỘI
  * TIỂU ĐOÀN → ĐẠI ĐỘI / TRUNG ĐỘI
  * ĐẠI ĐỘI → TRUNG ĐỘI

* Khi nộp ZIP:

  * backend tự bung file
  * quét DOCX/PDF
  * kiểm tra dấu hiệu ký duyệt
  * cập nhật trạng thái

* Giáo án chưa đủ ký:

  * yêu cầu xác nhận nộp cưỡng ép

* Giáo án đã nộp:

  * chỉ được xoá trong 24 giờ
  * chỉ người nộp được xoá

---

# 6. Kiến trúc thư mục

```
backend/src/

auth/
users/
units/
deadlines/
lesson-plans/
digital-signatures/
notification/
dashboard/
audit-logs/

training/
 ├── training-objects
 ├── lesson-categories
 ├── training-lessons
 ├── training-locations
 ├── training-schedules
 ├── lesson-plan-files
 ├── training-materials
 ├── imports
 └── parsers
```

---

# 7. Quy trình phát triển

## Hoàn thành

### Hệ thống nền

* Authentication
* Phân quyền
* Đơn vị
* Deadline
* Upload giáo án
* Chữ ký số

---

## Đang triển khai

### Sprint 1

* training_objects
* lesson_categories
* training_lessons
* training_locations
* training_schedules

### Sprint 2

* lesson_plan_files
* training_materials
* lesson_plan_materials

### Sprint 3

* training_plan_imports
* training_plan_import_details
* Parser DOCX/XLSX
* Tự động tạo training_schedules
* Thông báo trước 14 ngày
* Bỏ qua thông báo khi giáo án đã được duyệt

---

# 8. Nguyên tắc phát triển

* Giữ nguyên kiến trúc NestJS module hiện tại.

* Mỗi domain có:

  * module
  * entity
  * dto
  * service
  * controller

* Không phá vỡ các module:

  * users
  * units
  * deadlines
  * lesson-plans

* Toàn bộ UI tiếng Việt.

* Theme Tailwind tối.

* API prefix `/api`.

* File upload có giới hạn dung lượng và kiểm tra định dạng.
