# PROJECT REQUIREMENT DOCUMENT (PRD) - LOCALVIBE (OTA MARKETPLACE)

## 1. TỔNG QUAN DỰ ÁN (PROJECT OVERVIEW)
- **Tên dự án:** LocalVibe
- **Tên codebase hiện tại:** TripLucky (giữ nguyên phạm vi/định hướng như PRD này).
- **Mô hình:** Online Travel Agency (OTA) Marketplace - Kết nối Guest (Khách du lịch) và Host (Chủ nhà/Dịch vụ địa phương).
- **Điểm đặc biệt:** Tích hợp AI để gợi ý hành trình và tối ưu hóa trải nghiệm người dùng.
- **Mục tiêu:** Xây dựng hệ thống đặt phòng có khả năng chịu tải cao, xử lý concurrency tốt và UI/UX hiện đại.

## 2. PHẠM VI DỰ ÁN (PROJECT SCOPE)
- Quản lý đặt phòng (Booking System) đa luồng.
- Quản lý lịch trống (Calendar Management) theo thời gian thực.
- Tích hợp thanh toán tự động qua tài khoản ngân hàng / cổng thanh toán (Sepay/PayOS).
- Hệ thống tìm kiếm và bộ lọc đa tiêu chí.
- Bảng điều khiển (Dashboard) dành riêng cho Host và Admin.
- Tích hợp AI Chatbot và AI Recommendation.

## 3. KIẾN TRÚC KỸ THUẬT (TECHNICAL STACK)
- **Frontend:** React.js + TypeScript (Sử dụng Tailwind CSS cho UI/UX, Axios gọi API).
- **Backend:** ASP.NET Core Web API (Xử lý logic nghiệp vụ, Entity Framework Core).
- **Database:** SQL Server (Lưu trữ dữ liệu quan hệ) & Redis (Caching và quản lý khóa tồn kho).
- **Infrastucture:** Nginx (Reverse Proxy & Load Balancer), Docker.
- **Công nghệ then chốt:** Redis Lua Script để xử lý Race Condition khi khách hàng cùng lúc đặt phòng.

## 4. DANH SÁCH MODULE VÀ FEATURE TASKS

### 4.0. Module (hiện trạng triển khai trong codebase)
- **Auth Module (Guest/Host/Admin):** API đăng ký/đăng nhập + JWT; UI Login/Register; client tự attach Bearer token khi gọi API.
- **Properties Module:** Tìm kiếm/phân trang + trang chi tiết; quản lý ảnh tiện nghi; phục vụ hiển thị gallery (bao gồm ảnh upload từ backend).
- **Bookings Module:** Tạo booking (Pending) + cập nhật trạng thái theo thanh toán; truy xuất booking theo user/host.
- **Payments & Webhooks Module:** Nhận webhook thanh toán (hiện dùng PayOS) để verify + update booking thành Paid và ghi Payment record.
- **Host Module:** Listing Wizard (step-by-step), Host Layout, Host Calendar, Host Dashboard.
- **Admin Module:** Quản trị cơ bản (quản lý/duyệt) theo vai trò Admin.
- **AI Module:** AI Chatbot UI + AI Agent API để parse nhu cầu và gọi tìm kiếm nội bộ.

### Phase 1: Core Architecture & Infrastructure
- **Task 1.1 - Setup Project Base:** Khởi tạo project ASP.NET Core Web API và React + TypeScript. Thiết lập cấu trúc thư mục chuẩn.
- **Task 1.2 - Authentication & Authorization:** Triển khai xác thực người dùng bằng JWT (JSON Web Token) trong ASP.NET. Phân quyền Role-based (Guest, Host, Admin).
- **Task 1.3 - Database Schema:** Dùng EF Core Code-First thiết kế các bảng Users, Properties, Bookings, Reviews, Payments.
- **Task 1.4 - System Config:** Cấu hình Nginx làm Reverse Proxy, kết nối Redis vào project ASP.NET.

### Phase 2: Guest Portal (Frontend React+TS & ASP.NET API)
- **Task 2.1 - API & UI Tìm kiếm nâng cao:** Xây dựng endpoint ASP.NET xử lý query tìm kiếm theo địa điểm, ngày check-in/out, số lượng khách. Giao diện React hiển thị danh sách dạng lưới, tích hợp phân trang và bộ lọc (giá, loại phòng, tiện nghi).
- **Task 2.2 - Trang chi tiết chỗ ở:** API lấy dữ liệu chi tiết phòng từ SQL Server. Frontend hiển thị thư viện ảnh (Image Gallery), bản đồ vị trí, thông tin Host và danh sách đánh giá/bình luận.
- **Task 2.3 - Luồng đặt phòng (Booking Flow):** Form chọn ngày động trên React. Gọi API ASP.NET để kiểm tra lịch trống (Availability Check). Tính toán tổng tiền (giá phòng + phí nền tảng) và tạo đơn hàng lưu vào Database với trạng thái "Pending".
- **Task 2.4 - Tích hợp thanh toán (Sepay/PayOS):** Generate thông tin thanh toán (QR/link/chuyển khoản) hiển thị lên UI bao gồm số tiền và nội dung tham chiếu theo ID/OrderCode đơn hàng.
- **Task 2.5 - Xử lý Webhook thanh toán (Sepay/PayOS):** Xây dựng API Webhook trong ASP.NET để verify signature/payload từ nhà cung cấp. Khi thanh toán thành công, tự động update trạng thái đơn hàng thành "Paid" và ghi nhận giao dịch vào bảng Payments.
- **Task 2.6 - Payment Result Pages:** Trang "PaymentSuccess" / "PaymentCancel" để điều hướng sau thanh toán và hiển thị trạng thái cho Guest.

### Phase 3: Host & Admin Management
- **Task 3.1 - Host Listing Management (Quản lý phòng):** Xây dựng form đăng phòng step-by-step cho Host (Nhập thông tin cơ bản -> Chọn tiện ích -> Upload hình ảnh lên Cloud/Server -> Set giá mặc định). Các thao tác CRUD phòng.
- **Task 3.2 - Host Calendar & Pricing (Lịch & Giá):** UI lịch tương tác cho phép Host xem các ngày đã được đặt. Cung cấp chức năng block/unblock ngày thủ công và cấu hình giá tùy chỉnh cho các ngày lễ/cuối tuần.
- **Task 3.3 - Host Dashboard:** Giao diện thống kê doanh thu theo tháng, danh sách các đơn đặt phòng sắp tới và công cụ nhắn tin trực tiếp với Guest.
- **Task 3.4 - Admin Moderation:** Bảng điều khiển cho Admin phê duyệt các chỗ ở mới đăng, quản lý tài khoản người dùng, xử lý khiếu nại và xem báo cáo tổng doanh thu nền tảng.

### Phase 4: High-Performance & AI Integration
- **Task 4.1 - Race Condition Handling:** Viết Lua Script trên Redis. Khi user bấm "Thanh toán", dùng Lua Script để lock phòng tạm thời (Hold Inventory) trong 15 phút, tránh việc 2 người cùng thanh toán cho 1 phòng.
- **Task 4.2 - Caching layer:** Sử dụng Redis Cache trong ASP.NET để lưu kết quả của các truy vấn tìm kiếm phổ biến, giảm tải cho SQL Server.
- **Task 4.3 - AI Agent:** Tích hợp API của AI (OpenAI/Gemini) vào backend. Frontend có giao diện Chatbot để khách hàng nhập nhu cầu ("Tôi muốn tìm villa ở Đà Lạt cho 4 người"), AI sẽ parse thông tin và gọi API tìm kiếm nội bộ để trả về danh sách phòng phù hợp.

## 5. CÁC QUY TẮC PHÁT TRIỂN (DEVELOPMENT RULES)
- **Code Convention:** Biến, hàm, class sử dụng tiếng Anh chuẩn (camelCase cho TS, PascalCase cho C#). Interface trong TS bắt buộc định nghĩa kiểu dữ liệu rõ ràng (không dùng type `any`).
- **Data Integrity:** Mọi thay đổi dữ liệu liên quan đến Booking và Payment phải đặt trong Transaction của EF Core.
- **UI/UX:** Component React tái sử dụng cao. Giao diện ưu tiên Mobile-first.
- **Security:** Mã hóa mật khẩu bằng BCrypt, chống SQL Injection (dùng Parameterized Queries qua EF Core) và XSS.

## 6. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA)
- Chạy ổn định luồng tìm kiếm -> chọn phòng -> đặt phòng -> hiển thị thông tin thanh toán (QR/link/chuyển khoản).
- Webhook thanh toán (Sepay/PayOS) nhận request và cập nhật chính xác trạng thái đơn hàng trong SQL Server dưới 5 giây.
- Hệ thống chịu được nhiều request đặt phòng cùng một thời điểm vào cùng một căn nhà mà không bị Overbooking.