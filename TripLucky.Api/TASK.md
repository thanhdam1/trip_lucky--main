# [SYSTEM INSTRUCTION] THỰC THI TASK 2.7, 2.8, 2.9 - DỰ ÁN LOCALVIBE (TRIPLUCKY)

## 1. NGỮ CẢNH (CONTEXT)
Tiếp tục phát triển hệ thống OTA Marketplace LocalVibe (ASP.NET Core Web API 8/9 + EF Core + React TypeScript). 
Nhiệm vụ của bạn trong phiên làm việc này là thực thi 3 module nâng cao dành cho Guest:
- Task 2.7: Wishlist (Danh sách yêu thích).
- Task 2.8: Review & Rating System (Đánh giá & Xếp hạng).
- Task 2.9: Voucher & Promo Code (Khuyến mãi).

## 2. YÊU CẦU THỰC THI (TASKS)
Vui lòng viết code hoàn chỉnh cho cả Backend và Frontend theo thứ tự dưới đây:

### Bước 1: Cập nhật Database Schema (EF Core)
Tạo/Cập nhật các Entity và cấu hình Fluent API trong `ApplicationDbContext`:
1. **Entity `Wishlist`**: `GuestId` (Guid), `PropertyId` (Guid), `CreatedAt`. Composite key (`GuestId`, `PropertyId`).
2. **Entity `Review`**: Đã có, nhưng cần đảm bảo quan hệ 1-1 với `Booking`. (Chỉ được review 1 lần trên 1 đơn hàng).
3. **Entity `Voucher`**: `Id` (Guid), `Code` (string, Unique), `DiscountType` (Enum: FixedAmount, Percentage), `DiscountValue` (decimal), `MaxDiscountAmount` (decimal - dùng cho Percentage), `ExpiryDate` (DateTime), `UsageLimit` (int), `UsedCount` (int), `IsActive` (bool).
4. **Cập nhật `Booking`**: Thêm nullable cột `VoucherId` và `DiscountAmount` (decimal) để lưu số tiền được giảm.

### Bước 2: Viết Backend APIs (Controllers & Services)
Viết các endpoint sau (áp dụng `[Authorize]` phù hợp):
1. **Wishlist API:** 
   - `POST /api/wishlists/{propertyId}` (Toggle: Thêm nếu chưa có, xóa nếu đã có).
   - `GET /api/wishlists` (Lấy danh sách các Properties mà Guest đang đăng nhập đã thích).
2. **Review API:** 
   - `POST /api/reviews`: Kiểm tra logic BẮT BUỘC -> BookingId phải thuộc về Guest đang đăng nhập, và Booking có Status là `COMPLETED` (hoặc `PAID` và ngày CheckOutDate đã qua). Nếu không thỏa mãn, trả về 400 Bad Request.
   - `GET /api/properties/{id}/reviews`: Lấy danh sách review của phòng kèm tính toán điểm trung bình (Average Rating).
3. **Voucher API:**
   - `POST /api/vouchers/apply`: Nhận `Code` và `TotalAmount` ban đầu. Kiểm tra Code hợp lệ (còn hạn, chưa vượt quá UsageLimit, IsActive). Trả về `DiscountAmount` và `NewTotalAmount`.

### Bước 3: Viết Frontend Components (React + TS)
Sử dụng Tailwind CSS và Axios:
1. **Wishlist Component:** Thêm nút "Heart Icon" (trái tim) trên thẻ `PropertyCard`. Khi click, gọi API toggle. Tim sẽ đỏ nếu đã thích, xám nếu chưa.
2. **Review Component:** Xây dựng một UI Form (hiển thị sao từ 1-5 và text area) trong trang quản lý đơn hàng của Guest (chỉ hiện nút "Viết đánh giá" cho đơn đã hoàn thành). Cập nhật trang `PropertyDetail` để hiển thị danh sách Review.
3. **Voucher Component:** Trong bước `Checkout` (Luồng đặt phòng), thêm một input nhập mã Voucher và nút "Áp dụng". Gọi API apply voucher, nếu thành công thì gạch ngang giá cũ, hiển thị giá mới (màu đỏ/xanh nổi bật) và cập nhật state để chuẩn bị đẩy lên API tạo Booking.

## 3. QUY TẮC BẮT BUỘC (RULES)
- **Data Integrity:** Tại API tạo Booking (Task luồng đặt phòng), nếu Client có truyền `VoucherCode`, Backend PHẢI validate lại Voucher đó một lần nữa và tự tính toán lại tiền, tuyệt đối KHÔNG tin tưởng `TotalAmount` do Frontend truyền lên.
- **Clean Code:** Chia nhỏ file (Interfaces, Services, Controllers). 
- Code Frontend dùng TypeScript strict mode.
- Trình bày code Backend trước, Frontend sau. Hãy hỏi tôi "Bạn có muốn tiếp tục xuất code cho bước tiếp theo không?" nếu response quá dài.