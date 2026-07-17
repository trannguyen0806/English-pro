# ĐẶC TẢ KỸ THUẬT VÀ CHÍNH SÁCH BẢO MẬT DỮ LIỆU
## HỆ THỐNG ĐĂNG NHẬP & QUẢN TRỊ DỮ LIỆU NGƯỜI DÙNG EDTECH GAMIFICATION (VIỆT NAM)
**Chức danh biên soạn:** Senior Cybersecurity Architect & Chief Compliance Officer  
**Áp dụng:** Nền tảng Học tập Trực tuyến cho Học sinh Phổ thông (Khối 6-12)  
**Tiêu chuẩn tuân thủ:** OWASP Top 10, Nghị định 13/2023/NĐ-CP (Bảo vệ dữ liệu cá nhân - Việt Nam), GDPR (tương đương)

---

## PHẦN I: KIẾN TRÚC ĐĂNG NHẬP VÀ XÁC THỰC AN TOÀN (SECURE AUTHENTICATION)

Để giải quyết mâu thuẫn giữa tính tiện dụng của đối tượng học sinh (thường hay quên mật khẩu, chuộng sự đơn giản) và yêu cầu bảo mật thông tin nghiêm ngặt, hệ thống thiết lập kiến trúc xác thực đa nhân tố phối hợp:

### 1. Cơ chế Đăng nhập bằng Mật khẩu (Traditional Login)
*   **Chính sách độ mạnh mật khẩu (Password Policy) cho Học sinh:**
    *   Độ dài tối thiểu: **8 ký tự**.
    *   Yêu cầu cấu trúc: Phải chứa ít nhất một chữ viết hoa, một chữ số và không được chứa khoảng trắng hoặc ký tự đặc biệt quá phức tạp gây khó nhớ cho học sinh nhỏ tuổi.
    *   Hỗ trợ hiển thị "Ẩn/Hiện mật khẩu" tại màn hình đăng nhập để giảm thiểu tỷ lệ gõ sai.
*   **Thuật toán Mã hóa mật khẩu phía Backend:**
    *   **BẮT BUỘC** sử dụng thuật toán **Argon2id** (được khuyến nghị bởi OWASP và IETF RFC 9106) hoặc **bcrypt** với cấu hình độ khó (Work Factor/Cost Parameter) tối thiểu là `12` để chống lại các cuộc tấn công dò quét ngoại tuyến (Offline Bruteforce/Rainbow Table).
    *   **Cơ chế Salt:** Mỗi mật khẩu trước khi băm phải được ghép với một chuỗi ngẫu nhiên (Salt) có độ dài tối thiểu 16 byte được tạo bởi bộ sinh số ngẫu nhiên an toàn (Cryptographically Secure Pseudo-Random Number Generator - CSPRNG).
    *   **Mã nguồn minh họa (Node.js/bcrypt):**
    ```typescript
    import bcrypt from 'bcrypt';

    const SALT_ROUNDS = 12;

    export async function hashPassword(password: string): Promise<string> {
      // Tự động tạo Salt độc nhất và băm mật khẩu bảo mật
      return await bcrypt.hash(password, SALT_ROUNDS);
    }

    export async function verifyPassword(password: string, hash: string): Promise<boolean> {
      return await bcrypt.compare(password, hash);
    }
    ```

### 2. Đăng nhập qua bên thứ ba (Social Login - OAuth 2.0)
Học sinh Việt Nam rất chuộng đăng nhập nhanh qua tài khoản mạng xã hội để tránh phải nhớ thêm mật khẩu. Quy trình tích hợp an toàn:
*   **Các kênh tích hợp:** **Google OAuth 2.0** và **Facebook Login (Graph API)**.
*   **Quy chuẩn Scope dữ liệu tối thiểu (Principle of Least Privilege):**
    *   *Google Scope:* `openid`, `https://www.googleapis.com/auth/userinfo.email`, `https://www.googleapis.com/auth/userinfo.profile`
    *   *Facebook Scope:* `email`, `public_profile`
    *   *Ràng buộc bảo mật:* Tuyệt đối không yêu cầu các quyền nhạy cảm như danh sách bạn bè, danh sách trang quản trị hay quyền đăng bài hộ.
*   **Quy trình xử lý mã hóa tại Backend:**
    ```
    [Học sinh] ──► [Nhấn nút Đăng nhập Google] ──► [Xác thực tại Google Auth Server]
                                                                  │
    [Ghi nhận vào DB & Phát hành JWT] ◄── [Backend xác thực IdToken] ◄── [Trả về Authorization Code/IdToken]
    ```

### 3. Quản lý Phiên đăng nhập (Session & Token Management)
Hệ thống sử dụng cơ chế **Token song song (Double-Token Pattern)** dựa trên nền tảng JWT để vừa tối ưu hóa hiệu năng, vừa bảo đảm khả năng kiểm soát phiên làm việc từ xa:

*   **Access Token (JWT):**
    *   *Thời gian sống (TTL):* **15 phút**.
    *   *Vị trí lưu trữ:* Bộ nhớ tạm ứng dụng (In-Memory State - React Context/Zustand). Tuyệt đối không lưu vào `localStorage` hay `sessionStorage` để ngăn ngừa tấn công đánh cắp mã độc qua XSS (Cross-Site Scripting).
*   **Refresh Token (JWT/Session ID):**
    *   *Thời gian sống (TTL):* **30 ngày** (cho phép ghi nhớ đăng nhập).
    *   *Vị trí lưu trữ:* **HttpOnly, Secure, SameSite=Strict Cookie**.
    *   *Ý nghĩa bảo mật:* Trình duyệt không thể đọc được Cookie này bằng JavaScript (chặn đứng XSS), Cookie chỉ tự động gửi lên cổng `/api/auth/refresh` thông qua giao thức bảo mật HTTPS để cấp lại Access Token mới.
*   **Cơ chế Thu hồi Token và Đăng xuất từ xa (Revocation):**
    *   Backend duy trì một danh sách đen (Blacklist/Revocation list) trong bộ nhớ đệm RAM tốc độ cao (Redis). Khi học sinh nhấn nút "Đăng xuất" hoặc khi Admin ra lệnh "Đăng xuất tất cả thiết bị", ID của Refresh Token (jti) sẽ bị đẩy vào Redis Blacklist với thời gian hết hạn tương đương thời gian sống của Token.

---

## PHẦN II: BẢO VỆ DỮ LIỆU TOÀN DIỆN (DATA PROTECTION PIPELINE)

Bảo vệ dữ liệu toàn vẹn ở mọi trạng thái là xương sống của kiến trúc bảo mật trong hệ thống EdTech Gamification:

### 1. Dữ liệu đang truyền tải (Data-in-Transit)
*   **Cấu hình HTTPS bắt buộc:** 
    *   Sử dụng giao thức mã hóa **TLS 1.3** làm tiêu chuẩn cao nhất (chỉ cho phép tương thích ngược tối thiểu tới TLS 1.2). Vô hiệu hóa toàn bộ các thuật toán mã hóa lỗi thời như SSLv3, TLS 1.0, TLS 1.1.
    *   Kích hoạt cờ **HSTS (HTTP Strict Transport Security)** với tham số `max-age=31536000; includeSubDomains; preload` để ép trình duyệt luôn kết nối qua HTTPS ngay từ lần gọi đầu tiên.
*   **Bảo mật kết nối thời gian thực (WSS - WebSocket Secure):**
    *   Toàn bộ luồng dữ liệu của tính năng PvP Arena hay Chat nhóm lớp bắt buộc phải chạy qua giao thức bảo mật `wss://` thay vì `ws://` thông thường.
    *   Khi thiết lập kết nối WebSocket, Client phải gửi Access Token hợp lệ qua tham số Query hoặc Header phụ để Backend xác thực định danh trước khi nâng cấp (Upgrade) kết nối.

### 2. Dữ liệu đang lưu trữ (Data-at-Rest)
*   **Mã hóa cấp Cơ sở dữ liệu (TDE):** Kích hoạt tính năng Transparent Data Encryption trên các phân vùng đĩa cứng lưu trữ Database của máy chủ Cloud.
*   **Mã hóa cấp Ứng dụng (Application-Level Encryption - ALE):**
    *   Đối với các thông tin định danh cá nhân đặc biệt nhạy cảm của học sinh, hệ thống tiến hành mã hóa bằng thuật toán đối xứng **AES-256-GCM** trực tiếp ở tầng Backend trước khi thực hiện ghi xuống PostgreSQL/Firestore.
    *   **Phân loại mức độ nhạy cảm của dữ liệu:**

| Nhóm Dữ liệu | Các trường dữ liệu cụ thể | Phương pháp bảo mật áp dụng |
| :--- | :--- | :--- |
| **Nhóm 1: Bảo mật Tuyệt đối (Credentials)** | Mật khẩu tài khoản | Băm một chiều bằng **bcrypt** / **Argon2id** kèm Salt ngẫu nhiên. |
| **Nhóm 2: Nhạy cảm Cá nhân (PII)** | Số điện thoại, Email, Địa chỉ, Tên thật | Mã hóa đối xứng hai chiều bằng **AES-256-GCM**, quản lý khóa qua Cloud KMS. |
| **Nhóm 3: Thông tin Học tập & Đấu trường** | Điểm số, Lịch sử PvP, Lượt giải bài tập | Lưu trữ thuần (Plaintext), lập chỉ mục (Index) tăng tốc độ truy vấn. |
| **Nhóm 4: Hồ sơ Công khai** | Username, Biệt danh, Trường học, Khối lớp | Lưu trữ thuần, cho phép Index và tìm kiếm gần đúng (Fuzzy Search). |

### 3. Cơ chế Phân quyền chặt chẽ (RBAC Authorization)
Hệ thống triển khai phân quyền kiểm soát truy cập dựa trên vai trò thông qua Middleware chuyên dụng ở Backend:

```
                  ┌──► [Học sinh (STUDENT)]: Xem điểm cá nhân, làm bài, chat bạn bè.
                  │
[API Request] ───┼──► [Giáo viên (TEACHER)]: Xem báo cáo lớp học, phê duyệt lời giải lỗi.
                  │
                  └──► [Quản trị viên (ADMIN)]: Quản lý hệ thống, cấu hình tham số bảo mật.
```

*   *Ràng buộc môi trường Development:* Tuyệt đối cấm sử dụng dữ liệu thực của học sinh trên môi trường Production để thử nghiệm (Development/Staging). Cơ sở dữ liệu thử nghiệm phải được thay thế hoàn toàn bằng dữ liệu giả lập (Data Masking/Anonymized Data).

---

## PHẦN III: PHÒNG CHỐNG CÁC DẠNG TẤN CÔNG PHỔ BIẾN (OWASP TOP 10 PROTECTION)

Nền tảng EdTech Gamification áp dụng các chiến lược phòng thủ chiều sâu để triệt tiêu các nguy cơ tấn công mạng phổ biến:

### 1. Brute Force Attack (Tấn công dò mật khẩu liên tục)
*   **Cơ chế Rate Limiting:**
    *   Giới hạn tối đa **5 lần đăng nhập sai liên tiếp** cho một địa chỉ IP hoặc một tài khoản người dùng cụ thể trong vòng **15 phút**.
    *   Sử dụng cấu trúc bộ đếm Sliding Window lưu trong **Redis** để đảm bảo tốc độ phản hồi nhanh và chính xác.
*   **Tích hợp Hệ thống CAPTCHA tàng hình:**
    *   Sử dụng **Cloudflare Turnstile** hoặc **reCAPTCHA v3** để tự động phân tích điểm hành vi của người dùng ngay từ lúc tải trang đăng nhập. Nếu điểm uy tín (Reputation score) thấp hơn 0.5, hệ thống sẽ tự động kích hoạt thử thách CAPTCHA buộc người dùng thực hiện.

### 2. SQL Injection & XSS (Tấn công mã độc)
*   **SQL Injection:**
    *   Tuyệt đối cấm cộng chuỗi SQL thủ công.
    *   **BẮT BUỘC** sử dụng các thư viện ánh xạ đối tượng ORM (Drizzle, Sequelize, TypeORM) hoặc sử dụng tính năng **Prepared Statements** khi thực hiện truy vấn trực tiếp vào cơ sở dữ liệu.
*   **Cross-Site Scripting (XSS):**
    *   Áp dụng bộ lọc và chuẩn hóa dữ liệu đầu vào (Input Sanitization) bằng cách sử dụng thư viện **DOMPurify** hoặc các helper mã hóa ký tự HTML đặc biệt (`&` thành `&amp;`, `<` thành `&lt;`) trước khi hiển thị lên giao diện (đặc biệt là tên hiển thị, bio hồ sơ và tin nhắn trong chat PvP).
    *   Thiết lập Header bảo mật **Content Security Policy (CSP)** nghiêm ngặt để chặn đứng các kịch bản chạy mã JS lạ ngoài danh sách cho phép.

### 3. Cấu hình CORS (Cross-Origin Resource Sharing)
*   Backend cấu hình nghiêm ngặt chỉ chấp nhận các yêu cầu từ tên miền chính thức của ứng dụng (ví dụ: `https://antigravity-edtech.vn`).
*   Tuyệt đối cấm sử dụng cấu hình lỏng lẻo `Access-Control-Allow-Origin: *` đối với các API liên quan đến thông tin cá nhân và đăng nhập của học sinh.

---

## PHẦN IV: TUÂN THỦ PHÁP LÝ & QUYỀN RIÊNG TƯ TRẺ EM (COMPLIANCE & PRIVACY BY DESIGN)

Nghị định 13/2023/NĐ-CP của Việt Nam đặt ra những yêu cầu rất khắt khe đối với việc bảo vệ dữ liệu cá nhân của trẻ em (người dưới 16 tuổi). Nền tảng EdTech được thiết kế tuân thủ tuyệt đối:

### 1. Cơ chế Đồng ý của Cha mẹ / Người giám hộ (Consent Management for Children)
Để đáp ứng điều khoản bảo vệ dữ liệu trẻ em theo pháp luật Việt Nam:
*   **Đối với học sinh từ 7 đến dưới 16 tuổi:** Khi đăng ký tài khoản, hệ thống yêu cầu học sinh cung cấp Email hoặc Số điện thoại của cha mẹ/người giám hộ hợp pháp. Hệ thống sẽ gửi một mã xác nhận (OTP) hoặc một liên kết kích hoạt (Consent activation link) kèm nội dung Điều khoản bảo mật đến cha mẹ. Tài khoản của học sinh chỉ được kích hoạt chính thức sau khi cha mẹ nhấn nút chấp thuận.
*   **Đối với trẻ dưới 7 tuổi (nếu có):** Hệ thống không cho phép tự đăng ký tài khoản mà phải do cha mẹ trực tiếp đăng ký và đứng tên quản trị.

### 2. Các quyền tối thượng của Chủ thể dữ liệu (Data Subject Rights)
*   **Quyền được lãng quên (Right to be Forgotten):** 
    *   Tích hợp tính năng **"Xóa tài khoản vĩnh viễn"** ngay trong trang Cấu hình cá nhân.
    *   Khi người dùng xác nhận xóa tài khoản, hệ thống sẽ thực hiện lệnh xóa vật lý (Hard Delete) toàn bộ các dữ liệu định danh (Email, SĐT, Tên) và tiến hành ẩn danh hóa (Anonymize) các bản ghi lịch sử PvP học tập để không làm ảnh hưởng đến tính toàn vẹn số liệu thống kê chung của hệ thống.
*   **Mặc định bảo mật quyền riêng tư (Privacy by Default):**
    *   Khi tài khoản mới được tạo, các thông tin nhạy cảm như Email, Số điện thoại cá nhân và Trường học sẽ được thiết lập ở trạng thái **ẨN** (Private) trên toàn hệ thống.
    *   Hồ sơ công khai tìm kiếm bạn bè chỉ hiển thị duy nhất Biệt danh tự chọn và Cấp độ học tập (Gamification Level).

---

## PHẦN V: GIÁM SÁT VÀ ỨNG PHÓ SỰ CỐ (AUDIT LOG & INCIDENT RESPONSE)

### 1. Nhật ký bảo mật (Security Logging)
Hệ thống thiết lập một máy chủ lưu trữ nhật ký độc lập (Centralized Logging Server) để ghi nhận lại toàn bộ các sự kiện bảo mật trọng yếu:
*   *Các sự kiện cần ghi log:* Đăng nhập thành công/thất bại, thay đổi mật khẩu, yêu cầu cấp lại mật khẩu, thay đổi quyền hạn người dùng của Admin, hành vi báo cáo lời giải lỗi của học sinh.
*   *Ràng buộc thông tin:* Log tuyệt đối không chứa mật khẩu dạng plaintext, thông tin thẻ thanh toán, hay khóa bí mật JWT.
*   *Tính toàn vẹn:* Log được lưu trữ dưới dạng chỉ cho phép ghi thêm (Append-Only) và được lưu trữ an toàn trong tối thiểu **12 tháng** để phục vụ công tác điều tra số khi có sự cố xảy ra.

### 2. Kế hoạch Ứng phó Sự cố rò rỉ dữ liệu (Incident Response Plan - 72 Hours Gold Zone)

```
[Phát hiện bất thường / Tấn công]
               │
               ▼
 [BƯỚC 1: CÔ LẬP HỆ THỐNG] ──► (Tạm ngắt kết nối database bị ảnh hưởng, thu hồi các token nghi ngờ)
               │
               ▼
 [BƯỚC 2: PHÂN TÍCH & SỬA LỖI] ──► (Xác định lỗ hổng, vá mã nguồn và khôi phục hệ thống an toàn)
               │
               ▼
 [BƯỚC 3: THÔNG BÁO QUY ĐỊNH] ──► (Báo cáo Bộ Công an & Gửi thông báo đến cha mẹ học sinh trong vòng 72 giờ)
```

1.  **Cô lập tức thời:** Khi phát hiện có dấu hiệu xâm nhập (ví dụ: số lượng truy vấn trái phép tăng vọt trên các API nhạy cảm), hệ thống DevSecOps lập tức kích hoạt tường lửa ngăn chặn địa chỉ IP đó, đồng thời thu hồi hiệu lực toàn bộ các Refresh Token đang hoạt động tại khu vực nghi ngờ.
2.  **Khắc phục lỗ hổng:** Tiến hành vá mã nguồn, cập nhật bản vá bảo mật và khôi phục dữ liệu sạch từ phân vùng sao lưu độc lập (Backup storage).
3.  **Thông báo đúng thời hạn pháp lý (72 giờ):** Theo quy định của Nghị định 13/2023/NĐ-CP, trong vòng **72 giờ** kể từ khi phát hiện hành vi vi phạm dữ liệu cá nhân, hệ thống sẽ thực hiện báo cáo bằng văn bản gửi Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (A05 - Bộ Công an) đồng thời gửi email thông báo chi tiết danh mục dữ liệu bị ảnh hưởng kèm theo các biện pháp ứng phó khẩn cấp tới cha mẹ của các học sinh có liên quan.

---

Tài liệu Đặc tả và Chính sách Bảo mật này đã được phê duyệt và chính thức áp dụng làm kim chỉ nam vận hành cho toàn bộ vòng đời phát triển sản phẩm (SDLC) của dự án.
