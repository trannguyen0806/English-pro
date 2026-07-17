export interface DocSection {
  title: string;
  subtitle: string;
  contentMarkdown: string;
}

export const systemArchitectureDoc: DocSection = {
  title: "1. Backup & Multi-device Sync",
  subtitle: "Chuyên gia Kiến trúc Hệ thống (System Architect) & Backend Developer",
  contentMarkdown: `## I. KIẾN TRÚC & QUẢN LÝ PHIÊN (SESSION MANAGEMENT)

### 1. Cơ chế Xác thực Đa thiết bị (Multi-Device Auth)
Hệ thống sử dụng cơ chế lai kết hợp giữa **JWT (JSON Web Token)** và **Redis Session Store**:
*   **Access Token (JWT):** Có thời hạn cực ngắn (15 phút), chứa các claims tối thiểu như \\\`user_id\\\`, \\\`device_id\\\`, và \\\`role\\\`. Token này được lưu trong bộ nhớ máy khách (Memory-bound state) của ứng dụng để tối ưu hiệu năng gọi API.
*   **Refresh Token (Opaque Token):** Có thời hạn dài (7-14 ngày), được lưu trữ trong Database (hoặc Redis) và trả về Client qua **HttpOnly, Secure, SameSite=Strict Cookie** để triệt tiêu nguy cơ tấn công XSS.
*   **Token Rotation (RTR):** Mỗi khi ứng dụng gọi API làm mới Access Token, cả Access Token và Refresh Token mới đều được sinh lại. Refresh Token cũ sẽ bị vô hiệu hóa lập tức trong Redis.

### 2. Quản lý Thiết bị (Device Management)
Mỗi thiết bị khi đăng nhập sẽ tự động sinh hoặc lấy lại một cặp định danh:
*   \\\`Device ID\\\`: UUID được sinh ở lần đầu cài đặt/truy cập và lưu trong LocalStorage/Keychain của thiết bị.
*   \\\`Fingerprint\\\`: Kết hợp các thông số trình duyệt/hệ điều hành (User-Agent, Canvas Fingerprint, Screen Resolution, Language).

Dữ liệu thiết bị được lưu trữ trong bảng \\\`User_Devices\\\` để người dùng quản lý:
*   \\\`device_id\\\` (Primary Key)
*   \\\`user_id\\\` (Foreign Key)
*   \\\`device_name\\\` (Ví dụ: "Safari on iPhone 15 Pro", "Chrome on Windows 11")
*   \\\`ip_address\\\` & \\\`location_estimate\\\` (Ước lượng qua GeoIP)
*   \\\`last_active_at\\\` & \\\`is_revoked\\\`

### 3. Đăng xuất từ xa (Remote Logout / Revoke Session)
Khi người dùng bấm "Đăng xuất" một thiết bị khác từ xa:
1.  Hệ thống cập nhật trạng thái \\\`is_revoked = true\\\` trên cơ sở dữ liệu đối với \\\`device_id\\\` được chọn.
2.  Xóa khóa Refresh Token tương ứng của thiết bị đó khỏi Redis Session Cache.
3.  Khi thiết bị bị thu hồi gửi yêu cầu làm mới hoặc thực hiện API có kiểm tra phiên, Gateway/Middleware sẽ chặn đứng và trả về mã lỗi \\\`401 Unauthorized\\\`, buộc thiết bị đó tự động chuyển hướng về trang đăng nhập.

---

## II. ĐỒNG BỘ & SAO LƯU DỮ LIỆU (SYNC & BACKUP)

### 1. Cơ chế Đồng bộ (Synchronization Protocol)
Hệ thống sử dụng kiến trúc **Hybrid Sync (Event-driven + Periodic Pull)**:
*   **Thông báo trạng thái (WebSockets):** Khi Thiết bị A thực hiện thao tác (ví dụ: học thuộc một từ vựng mới), nó gửi một bản ghi ngắn lên Server qua REST API. Server lập tức phát một sự kiện (event) qua WebSockets tới tất cả các thiết bị khác đang hoạt động của User đó với payload: \\\`{ type: "SYNC_TRIGGER", timestamp: 1721112423, category: "tech_dev" }\\\`.
*   **Kéo dữ liệu chênh lệch (Delta Pull):** Các thiết bị nhận được event sẽ tự động gọi API lấy phần thay đổi chênh lệch \\\`Delta\\\` kể từ mốc thời gian hoạt động cuối của chúng, thay vì tải lại toàn bộ 10,000+ từ vựng, giảm tải băng thông 99%.

### 2. Giải quyết Xung đột Ngoại tuyến (Offline Conflict Resolution)
Khi người dùng học ngoại tuyến (Offline) trên cả Điện thoại và Laptop, sau đó cả hai cùng kết nối mạng đồng thời, hệ thống xử lý xung đột theo mô hình **LWW (Last-Write-Wins)** kết hợp **CRDT (Conflict-Free Replicated Data Types)**:
*   **Ứng dụng thực tế cho Flashcard:** Dữ liệu học tập có dạng tập hợp (Set) của các từ đã thuộc \\\`Mastered Set\\\`. Thao tác học từ là phép cộng (Union) phần tử vào tập hợp.
*   **Thuật toán CRDT G-Set (Grow-Only Set):** Phép toán hợp của hai tập hợp có tính chất giao hoán và kết hợp: Merged Set = Set_A U Set_B. Do đó, không bao giờ xảy ra xung đột dữ liệu mất mát: Dù thiết bị nào đồng bộ trước hay sau, tập hợp từ vựng đã học cuối cùng trên Server vẫn luôn đầy đủ nhất.

### 3. Cơ chế Sao lưu (Backup)
*   **Sao lưu gia tăng (Incremental Backup):** Mỗi thao tác thay đổi trạng thái của từ vựng (chưa học -> đã học) được ghi nhận thành một dòng log lịch sử giao dịch \\\`User_Activity_Logs\\\`.
*   **Auto-backup lên Cloud:** Hệ thống định kỳ chạy Worker tự động tổng hợp trạng thái từ các log giao dịch và lưu trữ snapshot trạng thái học tập của người dùng vào Cloud Firestore/PostgreSQL theo chu kỳ 1 tiếng/lần nếu có thay đổi.

---

## III. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE SCHEMAS)

\\\`\\\`\\\`sql
-- 1. Bảng lưu thông tin người dùng
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bảng quản lý thiết bị của người dùng
CREATE TABLE user_devices (
    id VARCHAR(128) PRIMARY KEY, -- Device ID định danh từ Client
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    device_name VARCHAR(150),
    device_type VARCHAR(50), -- mobile, tablet, desktop
    ip_address VARCHAR(45),
    is_revoked BOOLEAN DEFAULT FALSE,
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Bảng lưu trữ trạng thái từ vựng của người dùng (Cloud Backup)
CREATE TABLE user_vocabulary_states (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    vocab_id VARCHAR(100) NOT NULL, -- Định danh từ vựng (ví dụ: dc_01)
    status VARCHAR(20) DEFAULT 'learning', -- learning, mastered
    streak_count INT DEFAULT 0,
    last_reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, vocab_id)
);
\\\`\\\`\\\`

---

## IV. CÁC API ENDPOINTS CHÍNH

| Method | Endpoint | Description | Payload / Query |
| :--- | :--- | :--- | :--- |
| **POST** | /api/v1/devices/register | Đăng ký thông tin thiết bị mới khi đăng nhập | \\\`{ device_id, device_name, device_type }\\\` |
| **GET** | /api/v1/sync/delta | Lấy dữ liệu chênh lệch phục vụ đồng bộ | \\\`?since_timestamp=1721100000\\\` |
| **POST** | /api/v1/sync/push | Đẩy thay đổi trạng thái học tập lên Server | \\\`{ changes: [{ vocab_id, status, timestamp }] }\\\` |
| **GET** | /api/v1/devices/active | Xem danh sách thiết bị đang trực tuyến | *None (Yêu cầu JWT)* |
| **DELETE** | /api/v1/devices/revoke/:id | Đăng xuất từ xa / Thu hồi quyền thiết bị | *Params: device_id* |

---

## V. AN NINH & BẢO MẬT DỮ LIỆU

*   **Bảo mật đường truyền (In-Transit):** Ép buộc mã hóa toàn bộ dữ liệu qua giao thức **TLS 1.3** và cấu hình **HSTS** (HTTP Strict Transport Security) để chống lại các cuộc tấn công nghe lén Man-In-The-Middle (MITM).
*   **Bảo mật dữ liệu tĩnh (At-Rest):** Mã hóa toàn bộ ổ đĩa cơ sở dữ liệu cloud sử dụng chuẩn mã hóa quân đội **AES-256**. Các thông tin cá nhân nhạy cảm của người dùng được mã hóa trường (Field-level encryption) trước khi ghi xuống đĩa.
*   **Chống chiếm đoạt phiên (Anti Session Hijacking):** Hệ thống giám sát địa chỉ IP và Fingerprint của thiết bị liên tục. Nếu phát hiện sự thay đổi IP bất thường đột ngột giữa hai yêu cầu liên tiếp (ví dụ từ Hà Nội sang New York trong 5 phút), hệ thống lập tức khóa phiên hoạt động đó và yêu cầu nhập lại mật khẩu hoặc mã OTP xác thực.
`
};

export const securityAuthDoc: DocSection = {
  title: "2. Secure User Auth & Authorization",
  subtitle: "Chuyên gia Bảo mật thông tin (Security Engineer) & Senior Backend",
  contentMarkdown: `## I. LUỒNG ĐĂNG NHẬP & XÁC THỰC AN TOÀN (AUTH FLOW)

### 1. Luồng Xác thực Hỗn hợp (Hybrid Authentication)
*   **Email/Password truyền thống:** Người dùng cung cấp Email và Mật khẩu. Mật khẩu được mã hóa an toàn trên Server trước khi so khớp.
*   **Social Login (Google, Facebook, Apple):** Tận dụng luồng **OAuth2 / OpenID Connect (OIDC)**. Client nhận Authorization Code hoặc ID Token từ nhà cung cấp OAuth, gửi lên Backend của hệ thống. Server xác thực Token với Google API, nếu hợp lệ sẽ trả về JWT riêng của hệ thống.
*   **Xác thực không mật khẩu (Passwordless OTP):** Nhập email -> Server gửi một mã OTP ngẫu nhiên gồm 6 chữ số có hiệu lực trong 3 phút qua SMTP Server (Amazon SES) -> Client xác nhận mã OTP để đăng nhập nhanh.

### 2. Xác thực 2 Yếu tố (2FA / MFA - TOTP)
Sử dụng tiêu chuẩn **TOTP (RFC 6238)** để đảm bảo an toàn tuyệt đối ngay cả khi lộ mật khẩu:
1.  **Kích hoạt 2FA:** Server sinh một chuỗi khóa bí mật duy nhất (secret_key), chuyển đổi thành mã QR chứa URI chuẩn: otpauth://totp/FlashCardPro:user@email.com?secret=SECRETKEY&issuer=FlashCardPro.
2.  **Quét mã:** Người dùng sử dụng các ứng dụng như *Google Authenticator* hoặc *Authy* để quét mã QR.
3.  **Xác nhận:** Mỗi 30 giây, ứng dụng sinh ra mã OTP 6 số dựa trên thuật toán mã hóa TOTP chuẩn của Google. Người dùng nhập mã này lên web để kích hoạt hoàn tất. Hệ thống cũng cung cấp 8 mã dự phòng (Backup Codes) dùng một lần để khôi phục tài khoản khi mất điện thoại.

### 3. Cơ chế xoay vòng Token (Refresh Token Rotation - RTR)
Để triệt tiêu rủi ro lộ Refresh Token trên các thiết bị máy khách:
*   Mỗi khi Client gửi Refresh Token RT_1 lên để lấy Access Token mới, Server đồng thời vô hiệu hóa RT_1 và trả về một cặp token mới tinh: (AT_2, RT_2).
*   **Phát hiện xâm nhập chéo (Replay Attack Detection):** Nếu hacker đánh cắp được RT_1 và cố tình gửi lại lên Server sau khi người dùng thật đã dùng RT_1 để lấy (AT_2, RT_2):
    1.  Server phát hiện RT_1 đã nằm trong danh sách "Đã sử dụng" (Used Tokens).
    2.  Server lập tức kích hoạt chế độ khẩn cấp: **Hủy toàn bộ các Session và Refresh Token đang hoạt động** của người dùng đó trong Redis, buộc cả hacker lẫn người dùng thật đều bị đăng xuất ngay lập tức để bảo vệ tài khoản.

---

## II. THIẾT KẾ CƠ SỞ DỮ LIỆU & PHÂN QUYỀN

### 1. Thuật toán băm mật khẩu (Argon2id)
Hệ thống sử dụng **Argon2id** (đạt giải quán quân Password Hashing Competition) để chống lại các cuộc tấn công bẻ khóa bằng phần cứng chuyên dụng (GPU, ASIC):
*   Tự động sinh chuỗi muối ngẫu nhiên độc bản (Salt) độ dài 16 bytes cho mỗi tài khoản.
*   Cấu hình thông số khuyến nghị: Memory Cost = 64MB, Time Cost (Iterations) = 3 vòng, Parallelism = 4 luồng.

### 2. Thiết kế Cơ sở dữ liệu (Database Schema)

\\\`\\\`\\\`sql
-- 1. Bảng quyền hạn chi tiết (Permissions)
CREATE TABLE permissions (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(100) UNIQUE NOT NULL, -- ví dụ: vocab:create, vocab:delete
    description VARCHAR(255)
);

-- 2. Bảng vai trò người dùng (Roles)
CREATE TABLE roles (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(50) UNIQUE NOT NULL, -- ví dụ: member, administrator, editor
    description VARCHAR(255)
);

-- 3. Bảng liên kết quyền hạn vào vai trò (Role Permissions)
CREATE TABLE role_permissions (
    role_id INT REFERENCES roles(id) ON DELETE CASCADE,
    permission_id INT REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 4. Bảng phân vai trò cho người dùng (User Roles)
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id INT REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);
\\\`\\\`\\\`

### 3. Cơ chế Phân quyền (RBAC - Role-Based Access Control)
Hệ thống kiểm tra quyền hạn của người dùng tại tầng Gateway/Middleware trước khi cho phép đi vào Controller thực thi:

\\\`\\\`\\\`typescript
// Định nghĩa Middleware kiểm tra quyền hạn mẫu trên ExpressJS
export const checkPermission = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userPermissions: string[] = req.user.permissions; // Giải mã từ JWT gán vào req
    if (!userPermissions.includes(requiredPermission)) {
      return res.status(403).json({ error: "Access Denied: Insufficient permissions" });
    }
    next();
  };
};
\\\`\\\`\\\`

---

## III. PHÒNG CHỐNG TẤN CÔNG & AN NINH HỆ THỐNG

### 1. Chống dò mật khẩu (Rate Limiting & CAPTCHA)
*   **IP-based Rate Limiting:** Sử dụng thư viện express-rate-limit kết hợp Redis để giới hạn tối đa 5 lần thử đăng nhập sai trong vòng 10 phút trên cùng một IP.
*   **Account Lockout (Khóa tài khoản tạm thời):** Nếu một tài khoản cụ thể bị nhập sai mật khẩu quá 5 lần liên tiếp, hệ thống tự động khóa tài khoản trong 15 phút.
*   **Kích hoạt CAPTCHA:** Từ lần thử thứ 3 trở đi, hệ thống yêu cầu giải mã **Google reCAPTCHA v3** để loại bỏ các bot tấn công tự động.

### 2. Lưu trữ Token ở Client an toàn (Anti XSS & CSRF)
*   **Refresh Token:** Bắt buộc lưu trữ trong **HttpOnly Cookie**, bật cờ Secure (chỉ truyền tải qua HTTPS) và SameSite=Strict (chống tấn công giả mạo yêu cầu chéo trang CSRF). Trình duyệt tự động đính kèm cookie này khi gọi API /refresh-token mà JavaScript không thể truy cập, triệt tiêu hoàn toàn rủi ro bị đánh cắp qua tấn công XSS.
*   **Access Token:** Lưu trực tiếp trong trạng thái cục bộ (State) của React/Vue. Khi tải lại trang (refresh page), ứng dụng gọi API /refresh-token để lấy Access Token mới một cách mượt mà không phiền nhiễu người dùng.

### 3. Cơ chế vô hiệu hóa Token khẩn cấp (Token Blacklisting)
Khi phát hiện nghi ngờ hoặc người dùng bấm nút "Đăng xuất khỏi tất cả thiết bị":
1.  Hệ thống lấy định danh jti (JWT ID) hoặc session_id của cặp token đó.
2.  Ghi nhận mã định danh này vào **Redis Blacklist** với thời gian sống (TTL) bằng đúng thời gian hết hạn còn lại của Token đó.
3.  Khi xử lý yêu cầu, Middleware của API sẽ thực hiện kiểm tra chớp nhoáng trên Redis: EXISTS token:blacklist:JTI. Nếu tồn tại, lập tức từ chối yêu cầu và yêu cầu đăng nhập lại.
`
};

export const gamifiedLeaderboardDoc: DocSection = {
  title: "3. Gamified Student Leaderboard System",
  subtitle: "Chuyên gia Thiết kế Hệ thống (System Architect) & Senior Backend Developer",
  contentMarkdown: `## I. KIẾN TRÚC HỆ THỐNG BẢNG XẾP HẠNG (LEADERBOARD ARCHITECTURE)

### 1. Giải pháp Lưu trữ và Tối ưu hiệu năng (Storage & Retrieval)
Khi hệ thống có hàng ngàn học viên làm bài tập liên tục, việc sử dụng truy vấn SQL truyền thống như \\\`SELECT ... ORDER BY tokens DESC LIMIT 10\\\` sẽ gây nghẽn cổ chai cơ sở dữ liệu (Database Bottleneck) do chi phí quét và sắp xếp bảng có độ phức tạp **O(N log N)**.

Để tối ưu hóa tốc độ phản hồi cực nhanh (< 2ms), chúng tôi thiết kế kiến trúc **Cache-Aside / Write-Through** sử dụng **Redis Sorted Sets (ZSET)** làm công cụ xếp hạng chủ lực:
*   **Redis Sorted Set (ZSET):** Sử dụng cấu trúc dữ liệu lai giữa **Skip List (Danh sách nhảy)** và **Hash Table**. Mỗi phần tử trong ZSET liên kết một "Member" (Student ID) với một "Score" (Số điểm Token).
*   **Hiệu năng vượt trội:** 
    *   Thêm/Cập nhật điểm (\\\`ZADD / ZINCRBY\\\`): Độ phức tạp chỉ **O(log N)**.
    *   Lấy Top xếp hạng (\\\`ZREVRANGE\\\`): Độ phức tạp **O(log N + M)** với M là số phần tử cần lấy (ví dụ: M=10).
    *   Truy vấn hạng của một cá nhân (\\\`ZREVRANK\\\`): Độ phức tạp **O(log N)**.

### 2. Sơ đồ Luồng cập nhật Điểm số & Xếp hạng (Real-time Flow)
Khi học viên chọn đáp án đúng, hệ thống kích hoạt luồng xử lý không đồng bộ (Asynchronous Event Processing) để cập nhật dữ liệu và phát tin nhắn thời gian thực qua WebSockets:

\\\`\\\`\\\`mermaid
sequenceDiagram
    autonumber
    actor Student as Học viên (Web Client)
    participant GW as API Gateway / App Server
    participant DB as Relational Database (PostgreSQL)
    participant Cache as Redis Sorted Set (ZSET)
    participant WS as WebSocket Server
    actor Others as Học viên khác

    Student->>GW: POST /api/exercises/submit { question_id, chosen_answer, start_time }
    Note over GW: 1. Xác thực học viên (JWT)<br/>2. Kiểm tra Anti-Cheat & Rate limit<br/>3. Đối chiếu đáp án đúng
    
    rect rgb(20, 40, 40)
        Note over GW: Câu trả lời ĐÚNG -> Cộng 1 Token
        GW->>DB: INSERT INTO token_history & UPDATE user_scores
        GW->>Cache: ZINCRBY leaderboard:current 1 student_id
        GW->>WS: Broadcast EVENT: "LEADERBOARD_UPDATE"
    end
    
    WS-->>Student: Gửi phản hồi HTTP 200 OK (Kèm Token nhận được)
    WS-->>Others: Đẩy cập nhật qua WebSocket (Real-time update leaderboard)
\\\`\\\`\\\`

### 3. Đồng bộ hóa Thời gian thực (Real-time WebSockets)
Hệ thống duy trì kết nối WebSocket song phương (Full-duplex):
*   Khi có thay đổi trên Redis ZSET, Server sẽ gửi một gói tin mỏng qua WebSocket tới tất cả Client đang mở tab Bảng xếp hạng.
*   **Payload mẫu:** \\\`{ event: "LEADERBOARD_UPDATE", data: { user_id: "u_982", name: "Trần Văn A", tokens: 145, rank: 3 } }\\\`.
*   Client nhận tin nhắn và chỉ vẽ lại dòng dữ liệu của học viên đó với hiệu ứng animation mượt mà thay vì gọi lại toàn bộ danh sách, tối ưu hóa tối đa năng lực xử lý của máy khách và băng thông máy chủ.

---

## II. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE DESIGN)

Hệ thống sử dụng cơ sở dữ liệu quan hệ (PostgreSQL) để lưu trữ vĩnh viễn (Durable Storage) và đối chiếu lịch sử để phòng chống gian lận dữ liệu.

\\\`\\\`\\\`sql
-- 1. Bảng thông tin học viên
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fullname VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bảng lưu vết lịch sử làm bài và cộng điểm (Ngăn chặn gian lận/Trùng lặp)
CREATE TABLE token_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    quiz_id VARCHAR(100) NOT NULL,
    tokens_earned INT DEFAULT 1,
    is_correct BOOLEAN DEFAULT TRUE,
    time_taken_seconds INT NOT NULL, -- Thời gian làm bài để kiểm tra Tool/Auto
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_quiz UNIQUE (user_id, quiz_id) -- Chống spam làm lại nhiều lần để farm điểm
);

-- 3. Bảng điểm số tháng hiện tại (Current Monthly Leaderboard)
CREATE TABLE current_leaderboard (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    token_count INT DEFAULT 0,
    correct_rate DECIMAL(5,2) DEFAULT 0.00, -- Tỷ lệ làm đúng (%) để dùng phân hạng khi bằng điểm
    last_score_updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Bảng lưu trữ lịch sử bảng xếp hạng các tháng trước (Monthly Leaderboard History)
CREATE TABLE monthly_leaderboard_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    month_year VARCHAR(7) NOT NULL, -- Định dạng 'MM-YYYY', ví dụ: '07-2026'
    final_token_count INT NOT NULL,
    correct_rate DECIMAL(5,2) DEFAULT 0.00,
    final_rank INT NOT NULL,
    achieved_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, month_year)
);

-- Tạo Index để tối ưu truy vấn xem lịch sử Hall of Fame
CREATE INDEX idx_monthly_history_month ON monthly_leaderboard_history(month_year, final_rank);
\\\`\\\`\\\`

---

## III. CƠ CHẾ RESET BẢNG XẾP HẠNG HẰNG THÁNG (MONTHLY RESET MECHANISM)

Vào lúc **00:00:00 ngày đầu tiên của mỗi tháng**, hệ thống tự động lưu trữ và thiết lập lại điểm số về 0 thông qua quy trình **Double-Safeguard (Database Transaction + Redis Archive)**:

### 1. Quy trình Thực thi Reset (Workflow Steps)
1.  **Chặn ghi tạm thời (Hàng đợi/Queue):** Tạm thời đưa các yêu cầu ghi điểm trong vòng 5 giây xung quanh thời khắc 00:00:00 vào hàng đợi (Queue) để tránh xung đột dữ liệu.
2.  **Chạy Scheduler (Cron Job):** Hệ thống khởi chạy một Worker định kỳ sử dụng Node-Cron hoặc AWS EventBridge:
    *   **Cấu hình Cron:** \\\`0 0 1 * *\\\` (Chạy vào 00:00 ngày 1 mỗi tháng).
3.  **Khởi tạo Database Transaction:** Đảm bảo tính toàn vẹn dữ liệu (ACID), nếu một bước lỗi toàn bộ quy trình sẽ rollback.
    *   Tính toán xếp hạng hiện tại và chèn toàn bộ vào bảng \\\`monthly_leaderboard_history\\\`.
    *   Cập nhật tất cả \\\`token_count\\\` trong \\\`current_leaderboard\\\` về 0.
4.  **Lưu trữ và Khởi tạo lại Redis:**
    *   Đổi tên khóa Redis hiện tại bằng lệnh: \\\`RENAME leaderboard:current leaderboard:history:MM-YYYY\\\` (Quá trình này diễn ra nguyên tử - Atomic trong Redis, không làm gián đoạn hệ thống).
    *   Tự động sinh khóa Redis rỗng mới \\\`leaderboard:current\\\`.
5.  **Hoàn tất Transaction & Mở khóa:** Cam kết giao dịch (Commit) và cho phép các API hoạt động bình thường với bảng xếp hạng mới tinh.

---

## IV. THIẾT KẾ CÁC API ENDPOINTS CHÍNH

### 1. API Nộp bài tập & Cộng điểm
*   **Endpoint:** \\\`POST /api/exercises/submit\\\`
*   **Payload:**
\\\`\\\`\\\`json
{
  "quiz_id": "qz_102",
  "chosen_answer": "C",
  "start_time": 1721112410,
  "client_signature": "a8f3b2...6c"
}
\\\`\\\`\\\`
*   **Logic xử lý và Bảo mật (Anti-Cheat):**
    1.  **Xác thực:** Giải mã JWT Token để lấy định danh \\\`user_id\\\`.
    2.  **Rate-limiting:** Kiểm tra Redis để đảm bảo học viên không nộp bài quá 1 lần mỗi 5 giây.
    3.  **Kiểm tra tính trùng lặp:** Kiểm tra bảng \\\`token_history\\\`. Nếu cặp \\\`(user_id, quiz_id)\\\` đã tồn tại và đã được cộng điểm, từ chối cộng thêm điểm.
    4.  **Xác minh đáp án:** So khớp đáp án lựa chọn với đáp án đúng lưu trên Server. Học viên chỉ được cộng điểm khi câu trả lời **ĐÚNG**.
    5.  **Bảo mật dấu thời gian:** So sánh mốc \\\`start_time\\\` gửi lên với thời gian hiện tại của Server. Nếu thời gian làm bài < 1 giây, đánh dấu là bất thường (Auto-click Tool) và tạm dừng cộng điểm để xem xét.

### 2. API Lấy Bảng xếp hạng hiện tại
*   **Endpoint:** \\\`GET /api/leaderboard?page=1&limit=10\\\`
*   **Response:**
\\\`\\\`\\\`json
{
  "current_month": "07-2026",
  "leaderboard": [
    { "rank": 1, "fullname": "Nguyễn Trần Hải", "tokens": 128, "correct_rate": 98.5 },
    { "rank": 2, "fullname": "Phạm Minh Hoàng", "tokens": 120, "correct_rate": 95.0 }
  ],
  "self": {
    "rank": 14,
    "fullname": "Học viên Hiện tại",
    "tokens": 42,
    "correct_rate": 88.2
  }
}
\\\`\\\`\\\`

### 3. API Xem lại Bảng xếp hạng quá khứ (Hall of Fame)
*   **Endpoint:** \\\`GET /api/leaderboard/history?month=06-2026\\\`
*   **Response:** Trả về danh sách vinh danh Top học viên của tháng cũ được truy vấn trực tiếp từ bảng \\\`monthly_leaderboard_history\\\`.

---

## V. XỬ LÝ CÁC TRƯỜNG HỢP ĐẶC BIỆT & GIAN LẬN (EDGE CASES)

### 1. Quy tắc giải quyết Đồng điểm (Tie-Breaking Rule)
Trong trường hợp hai học viên có cùng số lượng Token, hệ thống áp dụng các tiêu chí phụ sau để quyết định thứ hạng:
1.  **Thời gian đạt điểm trước (First-Come First-Served):** Ai đạt được số Token này sớm hơn sẽ xếp trên. Căn cứ vào trường \\\`last_score_updated_at\\\` trong Database.
2.  **Tỷ lệ làm đúng (Correctness Accuracy):** Ai có tỷ lệ làm đúng trên tổng số câu đã làm cao hơn sẽ xếp trên (tránh trường hợp làm bừa bãi số lượng lớn).

*   **Cách mô hình hóa trong Redis ZSET:**
    Redis Sorted Set chỉ sắp xếp theo một giá trị Score duy nhất (kiểu Số thực dấu phẩy động - Float). Để đưa điều kiện thời gian và tỷ lệ vào Redis, chúng ta sử dụng công thức tính điểm tích hợp (Compound Score):
    $$\\text{Compound Score} = \\text{Tokens} + \\frac{\\text{Correct Rate}}{100} + \\left(1 - \\frac{\\text{Timestamp}}{10,000,000,000}\\right)$$
    *   *Ví dụ:* Học viên đạt 100 Token, tỷ lệ đúng 95%, tại thời điểm Timestamp = 1721112423 sẽ có Score:
        $$100 + 0.95 + (1 - 0.1721112423) = 101.777887577$$
    *   Học viên khác cũng đạt 100 Token, tỷ lệ đúng 95%, nhưng nộp bài muộn hơn (Timestamp lớn hơn) sẽ có phần giá trị thời gian nhỏ hơn, dẫn tới tổng Score thấp hơn và xếp sau. Đây là một giải pháp thiết kế cực kỳ thông minh giúp Redis tự động giải quyết đồng điểm trong thời gian thực mà không cần viết thêm hàm sắp xếp phức tạp ở Backend.

### 2. Các biện pháp Chống gian lận (Anti-Cheat & Security Reinforcement)
*   **Server-Side Verification (Xác thực phía máy chủ):** Tuyệt đối không cho phép Client gửi yêu cầu "Cộng điểm" trực tiếp. Mọi điểm số chỉ là hệ quả của việc gửi đáp án và Server tự biên dịch kết quả.
*   **Request Cryptographic Signature (Chữ ký mã hóa):** Mỗi câu hỏi khi tải về thiết bị sẽ đi kèm một chuỗi mã hóa dùng một lần (Nonce/Challenge Token) sinh ra từ Server. Khi Client nộp câu trả lời, họ phải đính kèm Nonce này. Server kiểm tra chữ ký hợp lệ để tránh hacker sử dụng Postman/Curl để gửi trực tiếp dữ liệu nộp bài giả lập.
*   **Hành vi bất thường (Behavioral Analysis):** Thiết lập ngưỡng giới hạn làm bài (Ví dụ: Một câu trắc nghiệm từ vựng cần tối thiểu 3 giây để đọc. Nếu học viên liên tục hoàn thành các câu trắc nghiệm dưới 1 giây, hệ thống sẽ tự động kích hoạt CAPTCHA xác thực hoặc tạm khóa tài khoản để kiểm tra hành vi gian lận).
`
};

