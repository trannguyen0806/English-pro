# ĐẶC TẢ KỸ THUẬT: HỆ THỐNG LƯU TRỮ TÀI KHOẢN & ĐỊNH DANH (GLOBAL FRIENDSHIP SYSTEM)
**Vai trò:** Senior Backend Engineer & Database Architect  
**Phiên bản:** 1.0.0  
**Mục tiêu:** Thiết kế một hệ thống định danh người dùng duy nhất, hỗ trợ tìm kiếm hiệu năng cao (quy mô 100,000+ CCU) và quản lý mối quan hệ bạn bè đa chiều (Many-to-Many) với độ trễ tối thiểu (< 50ms).

---

## PHẦN I: THIẾT KẾ CƠ SỞ DỮ LIỆU TÀI KHOẢN (USER DATABASE DESIGN)

Để đảm bảo hiệu năng tối ưu, tính toàn vẹn dữ liệu và bảo mật tuyệt đối, chúng ta chia thực thể thành 2 cấu trúc logic chính:
1. **Private/Auth Data (Dữ liệu bảo mật):** Lưu trữ trong bảng `users` gốc, hạn chế quyền truy cập tối đa để tuân thủ GDPR/OWASP.
2. **Public Profile Data (Dữ liệu công khai):** Đồng bộ hóa sang một View hoặc lưu trực tiếp tại các trường được lập chỉ mục (Indexed Columns) để phục vụ tính năng kết bạn và tìm kiếm không giới hạn.

### 1. Database Schema (PostgreSQL)

```sql
-- Kích hoạt tiện ích mở rộng để tạo UUID ngẫu nhiên
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- Kích hoạt tiện ích mở rộng hỗ trợ tìm kiếm không dấu/trùng âm tiếng Việt
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- BẢNG 1: THÔNG TIN TÀI KHOẢN GỐC & BẢO MẬT (users)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(15) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Định danh độc nhất toàn hệ thống (Tag ID / Username)
    -- Viết liền, không dấu, chữ thường, dùng để tìm kiếm chính xác
    username VARCHAR(30) UNIQUE NOT NULL,
    
    -- Trạng thái tài khoản
    status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL CHECK (status IN ('ACTIVE', 'BANNED', 'PENDING_VERIFICATION')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- BẢNG 2: HỒ SƠ CÔNG KHAI (user_profiles)
CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(100) NOT NULL, -- Tên hiển thị (Hỗ trợ tiếng Việt có dấu, cho phép trùng)
    avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' NOT NULL,
    
    -- Metadata Học tập phục vụ gợi ý kết bạn thông minh (Social Recommendation)
    grade_block VARCHAR(10) CHECK (grade_block IN ('6', '7', '8', '9', '10', '11', '12', 'IELTS')),
    school_name VARCHAR(255) NOT NULL,
    province_city VARCHAR(100) NOT NULL,
    
    -- Chỉ số gamification & danh vọng kết bạn
    reputation_score INT DEFAULT 100 NOT NULL,
    streak_count INT DEFAULT 0 NOT NULL,
    user_level INT DEFAULT 1 NOT NULL,
    
    -- Trường chuẩn hóa không dấu phục vụ Fuzzy Search cực nhanh
    search_vector tsvector,
    display_name_unaccent VARCHAR(100) NOT NULL
);
```

---

## PHẦN II: LOGIC TÌM KIẾM NGƯỜI DÙNG TOÀN HỆ THỐNG (GLOBAL SEARCH LOGIC)

### 1. Cơ chế 1: Tìm kiếm chính xác (Exact Match)
* **Kịch bản:** Người dùng nhập chính xác Username (ví dụ: `@baotran2026`).
* **Kỹ thuật tối ưu:** Đánh chỉ mục dạng `B-Tree` mặc định trên trường `users.username`. Do trường này có thuộc tính `UNIQUE`, PostgreSQL sẽ tạo sẵn một B-Tree Index giúp việc truy xuất diễn ra trong mức **O(log N)** (Dưới 1ms đối với bảng chứa hàng triệu dòng).

**Câu lệnh truy vấn mẫu:**
```sql
SELECT 
    u.id, 
    u.username, 
    p.display_name, 
    p.avatar_url, 
    p.school_name, 
    p.user_level
FROM users u
JOIN user_profiles p ON u.id = p.user_id
WHERE u.username = LOWER(TRIM(LEADING '@' FROM :search_query)) -- Loại bỏ kí tự @ nếu người dùng gõ thêm
AND u.status = 'ACTIVE';
```

### 2. Cơ chế 2: Tìm kiếm gần đúng (Fuzzy Search/Partial Match)
* **Thử thách:** Tìm kiếm không dấu/có dấu tiếng Việt (ví dụ: gõ "Tran" hay "Trân" đều phải hiện ra "Bảo Trân", "Minh Trân").
* **Giải pháp Architect:**
  1. Sử dụng hàm `unaccent()` để chuyển toàn bộ dữ liệu lưu trữ `display_name` sang dạng không dấu (`display_name_unaccent`) khi người dùng cập nhật hồ sơ (hoặc dùng Database Trigger).
  2. Sử dụng chỉ mục **Trigram Index (pg_trgm)** trên trường không dấu này để hỗ trợ toán tử `LIKE %keyword%` hoặc so khớp độ tương đồng văn bản (Fuzzy Similarity).

**Thiết lập Index:**
```sql
-- Tạo chỉ mục Trigram để tăng tốc tìm kiếm gần đúng gấp 100 lần
CREATE INDEX idx_profiles_display_name_trgm ON user_profiles USING gin (display_name_unaccent gin_trgm_ops);
```

**Câu lệnh truy vấn mẫu (Accents-Insensitive & Fuzzy Search):**
```sql
SELECT 
    u.id, 
    u.username, 
    p.display_name, 
    p.avatar_url, 
    p.school_name, 
    p.user_level,
    similarity(p.display_name_unaccent, unaccent(LOWER(:search_query))) AS match_score
FROM users u
JOIN user_profiles p ON u.id = p.user_id
WHERE 
    (p.display_name_unaccent ILIKE '%' || unaccent(LOWER(:search_query)) || '%' 
     OR u.username ILIKE '%' || LOWER(:search_query) || '%')
    AND u.status = 'ACTIVE'
ORDER BY match_score DESC, p.reputation_score DESC
LIMIT 15;
```

---

## PHẦN III: THIẾT KẾ MỐI QUAN HỆ KẾT BẠN (MANY-TO-MANY RELATIONSHIP)

### 1. Thiết kế bảng trung gian `user_connections`

Để lưu trữ mối quan hệ kết bạn đa hướng với hiệu năng cao nhất, ta sử dụng một bảng liên kết duy nhất nhưng được quản lý trạng thái chặt chẽ.

```sql
CREATE TABLE user_connections (
    -- ID người gửi lời mời
    requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    -- ID người nhận lời mời
    addressee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Trạng thái quan hệ
    status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'ACCEPTED', 'BLOCKED')),
    
    -- ID của người thực hiện hành động BLOCKED (nếu trạng thái là BLOCKED)
    action_by_id UUID,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Ràng buộc: Một cặp người dùng chỉ tồn tại tối đa một dòng quan hệ duy nhất
    PRIMARY KEY (requester_id, addressee_id),
    CONSTRAINT check_self_friendship CHECK (requester_id <> addressee_id)
);

-- Đảm bảo truy vấn từ cả hai phía đều cực nhanh bằng Composite Index
CREATE INDEX idx_connections_addressee_status ON user_connections(addressee_id, status);
CREATE INDEX idx_connections_requester_status ON user_connections(requester_id, status);
```

### 2. Các câu lệnh truy vấn mẫu (SQL Queries)

#### Tác vụ A: Lấy danh sách tất cả bạn bè đã chấp nhận (`ACCEPTED`) của một User `User_X`
Vì quan hệ bạn bè là đối xứng (User_X có thể là `requester_id` hoặc `addressee_id`), ta sử dụng mệnh đề `UNION ALL` để tối ưu hóa việc quét Index (Index Scan) thay vì sử dụng phép toán `OR` chậm chạp.

```sql
WITH friend_ids AS (
    -- Trường hợp User_X là người gửi lời mời và đã được chấp nhận
    SELECT addressee_id AS friend_id 
    FROM user_connections 
    WHERE requester_id = :user_x_id AND status = 'ACCEPTED'
    
    UNION ALL
    
    -- Trường hợp User_X là người nhận lời mời và đã chấp nhận
    SELECT requester_id AS friend_id 
    FROM user_connections 
    WHERE addressee_id = :user_x_id AND status = 'ACCEPTED'
)
SELECT 
    f.friend_id,
    u.username,
    p.display_name,
    p.avatar_url,
    p.school_name,
    p.user_level,
    p.reputation_score
FROM friend_ids f
JOIN users u ON f.friend_id = u.id
JOIN user_profiles p ON f.friend_id = p.user_id
ORDER BY p.reputation_score DESC;
```

#### Tác vụ B: Kiểm tra nhanh mối quan hệ hiện tại giữa User A và User B
Truy vấn này trả về chính xác trạng thái hiện tại (Đã là bạn bè? Ai đang chờ đồng ý? Ai bị chặn?).

```sql
SELECT requester_id, addressee_id, status, action_by_id
FROM user_connections
WHERE 
    (requester_id = :user_a_id AND addressee_id = :user_b_id)
    OR 
    (requester_id = :user_b_id AND addressee_id = :user_a_id);
```

---

## PHẦN IV: TỐI ƯU HIỆU NĂNG & MỞ RỘNG (PERFORMANCE & SCALABILITY)

### 1. Indexing Strategy (Chiến lược Đánh chỉ mục)
* **B-Tree Indexes:**
  * `users(username)`: Đảm bảo tìm kiếm chính xác tức thời.
  * `users(email)`: Phục vụ đăng nhập bảo mật nhanh.
* **GIN Indexes:**
  * `user_profiles(display_name_unaccent gin_trgm_ops)`: Cho phép truy vấn Fuzzy Search không dấu đạt tốc độ cực hạn, tối ưu hóa bộ nhớ đệm RAM.
* **Composite Indexes (Chỉ mục phức hợp):**
  * `user_connections(requester_id, status)` và `user_connections(addressee_id, status)`: Tối ưu hóa việc lọc danh sách bạn bè và lời mời đang chờ xử lý.

### 2. Caching Strategy (Chiến lược lưu trữ Redis Cache)

**Có nên sử dụng Redis để lưu trạng thái trực tuyến (Online State) và danh sách bạn bè không?**
> **CỰC KỲ KHUYẾN NGHỊ.** Việc truy vấn cơ sở dữ liệu SQL liên tục để lấy danh sách bạn bè trực tuyến khi người dùng di chuyển giữa các trang sẽ tạo nút thắt cổ chai cực lớn lên hệ thống cơ sở dữ liệu (I/O Bottleneck).

#### Cơ chế hoạt động của Redis Cache:

```
[Client] ---> (Gửi Heartbeat mỗi 30s) ---> [Express Server] ---> (Cập nhật TTL 45s) ---> [Redis]
                                                                                            |
[Client] <--- (Lọc trạng thái Live) <--- [Express Server] <--- (MGET trạng thái bạn bè) <----+
```

1. **Lưu trữ trạng thái trực tuyến (Online Presence):**
   * Sử dụng cấu trúc **Redis String** với Key là `user:presence:{user_id}` và Value là `'online'`.
   * Đặt thời gian hết hạn (**TTL**) là **45 giây**.
   * Định kỳ mỗi 30 giây, Client sẽ gửi một gói tin nhỏ (Heartbeat/Ping) lên server để duy trì Key này. Nếu quá 45 giây không có ping, Redis tự động xóa Key -> Người dùng được coi là Offline.

2. **Lưu cache danh sách ID bạn bè (Friendship List Caching):**
   * Sử dụng cấu trúc **Redis Set (SADD)** với Key là `user:friends:{user_id}`.
   * Khi kết bạn thành công, thêm ID của đối phương vào Set của cả hai người.
   * **Truy vấn cực nhanh:** Khi lấy danh sách bạn bè online, Server chỉ cần gọi lệnh `SMEMBERS user:friends:{user_id}` để lấy danh sách ID, sau đó dùng lệnh `MGET` để kiểm tra những ID nào đang có Key `user:presence:{id}` tương ứng tồn tại.
   * **Giải thuật tối ưu hóa:** Toàn bộ tiến trình so khớp diễn ra hoàn toàn trên RAM với độ phức tạp **O(N)**, không cần chạm tới ổ đĩa cứng của SQL DB.
