# YÊU CẦU LẬP TRÌNH: GENERATE ENTITY FRAMEWORK CORE MODELS & DBCONTEXT
**Dự án:** LocalVibe (OTA Marketplace)
**Framework:** ASP.NET Core Web API (.NET 8/9)
**ORM:** Entity Framework Core (Code-First)
**Database:** SQL Server

## THÔNG TIN NGỮ CẢNH DÀNH CHO AI (SYSTEM CONTEXT)
Bạn là một Senior .NET Backend Developer. Nhiệm vụ của bạn là dựa vào cấu trúc Database Schema bên dưới để viết toàn bộ mã nguồn C# cho các file Models (Entities) và cấu hình `ApplicationDbContext` sử dụng Fluent API.

## QUY TẮC CODE BẮT BUỘC (CODING CONVENTIONS & RULES)
1.  **Navigation Properties:** BẮT BUỘC sử dụng kiểu dữ liệu `List<T>` cho tất cả các collection/quan hệ 1-N (One-to-Many). Khởi tạo sẵn danh sách rỗng (VD: `public List<Booking> Bookings { get; set; } = new List<Booking>();`) để tránh lỗi NullReferenceException. Không sử dụng Array `[]` hay `ICollection<T>`.
2.  **Khóa chính (Primary Key):** Các bảng chính sử dụng `Guid` (tương ứng với UNIQUEIDENTIFIER trong SQL Server). Khởi tạo tự động: `public Guid Id { get; set; } = Guid.NewGuid();`.
3.  **Data Annotations vs Fluent API:** Ưu tiên cấu hình quan hệ (Relationships) và các ràng buộc phức tạp (Composite Keys, Unique Index) bên trong method `OnModelCreating` của file `ApplicationDbContext` bằng Fluent API để class Model được "sạch" nhất.
4.  **Security:** Không lưu plain-text password. Password luôn đặt tên biến là `PasswordHash`.

---

## CẤU TRÚC DATABASE (DATABASE SCHEMA)

**1. Table `Users`**
- Id (Guid, PK)
- Email (string, Required, MaxLength 255, Unique)
- PasswordHash (string, Required)
- FullName (string, Required, MaxLength 100)
- PhoneNumber (string, MaxLength 20)
- Role (string, Required, MaxLength 20) // "GUEST", "HOST", "ADMIN"
- CreatedAt (DateTime, Default: DateTime.UtcNow)
- *Navigation:* List<Property>, List<Booking>, List<Review>

**2. Table `Properties`**
- Id (Guid, PK)
- HostId (Guid, FK to Users.Id)
- Title (string, Required, MaxLength 255)
- Description (string)
- Address (string, Required, MaxLength 500)
- City (string, Required, MaxLength 100) // Cần đánh Index
- PricePerNight (decimal 18,2, Required)
- MaxGuests (int, Required)
- Status (string, MaxLength 20)
- CreatedAt (DateTime)
- *Navigation:* List<PropertyImage>, List<PropertyAmenity>, List<Booking>

**3. Table `PropertyImages`**
- Id (int, PK, Tự tăng Identity)
- PropertyId (Guid, FK to Properties.Id)
- ImageUrl (string, Required)
- IsThumbnail (bool, Default: false)

**4. Table `PropertyAmenities`**
- PropertyId (Guid, FK to Properties.Id)
- AmenityName (string, MaxLength 100)
- *Note:* Composite Primary Key (PropertyId, AmenityName)

**5. Table `Bookings`**
- Id (Guid, PK)
- GuestId (Guid, FK to Users.Id)
- PropertyId (Guid, FK to Properties.Id)
- CheckInDate (DateOnly) // Cần đánh Index
- CheckOutDate (DateOnly) // Cần đánh Index
- TotalAmount (decimal 18,2, Required)
- Status (string, MaxLength 20)
- CreatedAt (DateTime)
- *Navigation:* List<Payment>, Review (1-1)

**6. Table `Payments`**
- Id (Guid, PK)
- BookingId (Guid, FK to Bookings.Id)
- Amount (decimal 18,2, Required)
- TransferContent (string, Required, MaxLength 100, Unique)
- ProviderTransactionId (string, MaxLength 100)
- Status (string, MaxLength 20)
- PaymentDate (DateTime)

**7. Table `Reviews`**
- Id (Guid, PK)
- BookingId (Guid, FK to Bookings.Id) // Unique (1-1 relationship with Booking)
- GuestId (Guid, FK to Users.Id)
- PropertyId (Guid, FK to Properties.Id)
- Rating (int, Range: 1-5)
- Comment (string)
- CreatedAt (DateTime)

---

## OUTPUT YÊU CẦU:
Hãy xuất ra các đoạn code C# riêng biệt:
1.  Tất cả các class Entities (Models).
2.  File `ApplicationDbContext.cs` bao gồm đầy đủ cấu hình `DbSet` và `OnModelCreating` bằng Fluent API theo đúng Schema trên.