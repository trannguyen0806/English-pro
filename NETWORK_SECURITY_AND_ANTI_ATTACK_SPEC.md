# ĐẶC TẢ KIẾN TRÚC AN NINH HẠ TẦNG VÀ PHÒNG CHỐNG TẤN CÔNG MẠNG
## NỀN TẢNG EDTECH GAMIFICATION: CHỐNG SPAM AI SOLVER & BOT GIAN LẬN PVP
**Chức danh biên soạn:** Principal DevSecOps Engineer & Infrastructure Security Architect  
**Phiên bản:** 1.0.0  
**Đối tượng áp dụng:** Hệ thống Server, Cổng bảo mật WAF (Cloudflare), và Đội ngũ lập trình viên Backend/WebSockets.

---

## PHẦN I: BẢO MẬT ĐƯỜNG TRUYỀN DỮ LIỆU (TRANSMISSION SECURITY)

Đối với một hệ thống tích hợp cả các tác vụ xử lý nặng như AI Camera Solver và giao tiếp thời gian thực độ trễ thấp như PvP Arena, việc mã hóa đường truyền phải cân bằng giữa tính an toàn tối đa và hiệu năng tối ưu.

### 1. Cấu hình SSL/TLS Tiêu chuẩn cao (Nginx Server Configuration)
Hệ thống **BẮT BUỘC** áp dụng chuẩn mã hóa hiện đại TLS 1.3 và TLS 1.2, chặn đứng hoàn toàn các phiên bản cũ có lỗ hổng (TLS 1.0, 1.1, SSLv3).

**File cấu hình Nginx mẫu tối ưu bảo mật:**
```nginx
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name antigravity-edtech.vn;

    # Chứng chỉ SSL và Khóa bí mật
    ssl_certificate /etc/letsencrypt/live/antigravity-edtech.vn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/antigravity-edtech.vn/privkey.pem;

    # Giao thức bảo mật (Chỉ cho phép TLS 1.2 và 1.3)
    ssl_protocols TLSv1.2 TLSv1.3;
    
    # Cipher Suites hỗ trợ Perfect Forward Secrecy (PFS) cực mạnh
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers on;

    # Cấu hình SSL Session Cache để giảm tải CPU bắt tay (Handshake)
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    # Kích hoạt OCSP Stapling để kiểm tra thu hồi chứng chỉ nhanh
    ssl_stapling on;
    ssl_stapling_verify on;
    resolver 1.1.1.1 8.8.8.8 valid=300s;
    resolver_timeout 5s;

    # Kích hoạt HSTS (HTTP Strict Transport Security) - Ép trình duyệt luôn dùng HTTPS
    # Thời gian 1 năm (31536000 giây), áp dụng cho toàn bộ Subdomain và Preload
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    # Các Security Headers khác
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https://images.unsplash.com; connect-src 'self' wss://antigravity-edtech.vn; font-src 'self' https://fonts.gstatic.com;" always;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 2. Bảo mật kết nối Thời gian thực (Secure WebSockets - WSS)
*   **Quy trình bắt tay xác thực (Handshake Auth Workflow):**
    *   Trình duyệt không cho phép gửi Custom Headers qua giao thức `new WebSocket(url)`. Do đó, hệ thống sử dụng cơ chế cấp một **Ticket kết nối dùng 1 lần (One-time connection token)** thông qua API HTTPS trước, sau đó gửi Ticket này qua tham số Query của WebSocket URL.
    *   *Thời gian sống của Ticket:* **30 giây**. Ticket sau khi được WebSocket Server xác thực và nâng cấp (Upgrade) thành công sẽ bị xóa vĩnh viễn khỏi Redis để tránh bị replay attack.
*   **Mã nguồn xác thực Handshake (Node.js/ws):**
    ```typescript
    import url from 'url';
    import { verifyToken } from './auth';
    import { redisClient } from './redis';

    export async function handleWebSocketConnection(socket: any, request: any) {
      const parsedUrl = url.parse(request.url, true);
      const ticket = parsedUrl.query.ticket as string;

      if (!ticket) {
        socket.close(4001, "Missing connection ticket");
        return;
      }

      // Kiểm tra sự tồn tại và tính hợp lệ của Ticket trong Redis
      const userId = await redisClient.get(`ws_ticket:${ticket}`);
      if (!userId) {
        socket.close(4003, "Invalid or expired ticket");
        return;
      }

      // Xóa ticket ngay lập tức (Chống tấn công Replay)
      await redisClient.del(`ws_ticket:${ticket}`);

      // Gán định danh người dùng vào socket session
      socket.userId = userId;
      console.log(`User ${userId} connected successfully via secure WSS`);
    }
    ```
*   **Cơ chế chống giả mạo & Connection Flooding:**
    *   Giới hạn tối đa **1 kết nối WSS đồng thời/1 tài khoản người dùng**. Nếu tài khoản đăng nhập trên thiết bị thứ hai, kết nối cũ sẽ tự động bị ngắt (gửi mã close code 4009).
    *   Giới hạn tần suất kết nối tối đa từ 1 địa chỉ IP: **Tối đa 15 kết nối WSS/phút**.

---

## PHẦN II: PHÒNG CHỐNG TẤN CÔNG PHỔ BIẾN (OWASP TOP 10 MITIGATION)

### 1. Triệt tiêu hoàn toàn SQL Injection (SQLi) và NoSQL Injection
*   **Nguyên tắc cốt lõi:** Tuyệt đối không bao giờ sử dụng phép cộng chuỗi trực tiếp để cấu trúc câu truy vấn.
*   **Giải pháp kỹ thuật:** 100% các truy vấn vào PostgreSQL phải sử dụng **Drizzle ORM** (với cơ chế tham số hóa dữ liệu - Parameterized queries tự động dưới tầng thư viện).
*   **Mã nguồn kiểm soát đầu vào:**
    ```typescript
    // KHÔNG AN TOÀN (Vulnerable)
    // const query = `SELECT * FROM user_profiles WHERE display_name = '${userInput}'`;

    // AN TOÀN (Secure via ORM)
    import { db } from './db';
    import { userProfiles } from './db/schema';
    import { eq } from 'drizzle-orm';

    export async function getProfile(displayName: string) {
      return await db.select()
        .from(userProfiles)
        .where(eq(userProfiles.displayName, displayName)); // Sử dụng placeholders dưới Driver
    }
    ```

### 2. Phòng ngừa Tấn công Cross-Site Scripting (XSS)
Tính năng PvP Chat và Đổi tên hiển thị (Display name) là hai khu vực có nguy cơ bị tấn công tiêm mã độc mã nguồn JS (Stored XSS).
*   **Làm sạch dữ liệu đầu vào (Input Sanitization):** Sử dụng thư viện **DOMPurify** phối hợp với các hàm chuyển đổi thực thể HTML (HTML Entity Encoding) ở Backend trước khi ghi nhận vào DB.
*   **Mã nguồn xử lý:**
    ```typescript
    import createDOMPurify from 'dompurify';
    import { JSDOM } from 'jsdom';

    const window = new JSDOM('').window;
    const DOMPurify = createDOMPurify(window as any);

    export function sanitizeUserInput(input: string): string {
      // 1. Làm sạch triệt để các thẻ nguy hiểm như <script>, <iframe>, onerror, onload
      const cleanHtml = DOMPurify.sanitize(input);
      
      // 2. Chuyển đổi ký tự đặc biệt sang thực thể an toàn
      return cleanHtml
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;");
    }
    ```

### 3. Chống Tấn công giả mạo yêu cầu (CSRF - Cross-Site Request Forgery)
*   **Cookie cấu hình nghiêm ngặt:** Toàn bộ Refresh Token Cookie phải được cấu hình với thuộc tính `SameSite=Strict` và `Secure`. Điều này ngăn không cho trình duyệt tự động đính kèm cookie đăng nhập khi người dùng nhấn vào một liên kết từ trang web lạ (Third-party websites).
*   **Xác thực nguồn gốc CORS:** Chỉ chấp nhận các API Request có Header `Origin` hoặc `Referer` trùng khớp với tên miền chính của trang web.

---

## PHẦN III: CHỐNG GIAN LẬN, BOT/SCRIPT VÀ GIỚI HẠN TẦN SUẤT (RATE LIMITING)

Học sinh trung học Việt Nam rất sáng tạo và thường xuyên viết các mã script tự động (Python, Node.js) để cào (scrape) câu hỏi hoặc spam API giải bài tập bằng ảnh để tiết kiệm thời gian học. Do đó, hệ thống xây dựng cơ chế Rate Limiting đa tầng bằng Redis.

### 1. Thuật toán Token Bucket trên Redis cho từng API Endpoint

```
  [Request đến API]
          │
          ▼
   [Redis Token Bucket] ──► (Kiểm tra còn Token?)
          │
     ┌────┴────┐
    CÓ        KHÔNG
     │         │
     ▼         ▼
[Cho phép]  [HTTP 429 Too Many Requests]
```

Chúng ta thiết lập các ngưỡng hạn mức (Thresholds) cực kỳ nghiêm ngặt dựa trên mức độ hao tổn tài nguyên hệ thống:

| API Endpoint | Mục tiêu bảo vệ | Giới hạn tần suất tối đa (Threshold) | Cơ chế xử lý khi vượt ngưỡng |
| :--- | :--- | :--- | :--- |
| `/api/auth/login` | Chống dò mật khẩu (Brute-force) | Tối đa **5 yêu cầu/phút** trên mỗi IP. | Khóa đăng nhập IP đó trong 15 phút, yêu cầu giải CAPTCHA. |
| `/api/ai/solve` | Chống spam AI (Tốn tiền API) | Tối đa **3 yêu cầu/phút** trên mỗi User. | Trả về mã lỗi 429 kèm thông báo: *"Bình tĩnh nào bạn ơi, AI đang mệt, chờ tẹo nhé!"* |
| `/api/pvp/answer` | Chống bot tự động nộp bài nhanh | Tối đa **1 yêu cầu/giây** trên mỗi User. | Loại bỏ đáp án, nghi ngờ gian lận (Xem mục 2). |

**Mã nguồn triển khai Middleware Rate Limiting bằng Redis & Node.js:**
```typescript
import { Request, Response, NextFunction } from 'express';
import { redisClient } from './redis';

interface RateLimitConfig {
  keyPrefix: string;
  maxTokens: number;
  refillRatePerSec: number;
}

export function createRateLimiter(config: RateLimitConfig) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const identifier = (req as any).user?.id || req.ip; // Định danh bằng User ID hoặc IP
    const redisKey = `ratelimit:${config.keyPrefix}:${identifier}`;
    const now = Math.floor(Date.now() / 1000);

    const data = await redisClient.hgetall(redisKey);
    
    let tokens = config.maxTokens;
    let lastRefill = now;

    if (data && data.tokens) {
      lastRefill = parseInt(data.lastRefill, 10);
      const elapsed = now - lastRefill;
      // Hồi phục token theo thời gian trôi qua
      const regenerated = elapsed * config.refillRatePerSec;
      tokens = Math.min(config.maxTokens, parseFloat(data.tokens) + regenerated);
    }

    if (tokens < 1) {
      // Ghi log cảnh báo xâm nhập / spam
      console.warn(`[RATE LIMIT EXCEEDED] ${req.method} ${req.path} by ${identifier}`);
      return res.status(429).json({
        success: false,
        error: "QUÁ TẢI YÊU CẦU",
        message: "Bạn đang thao tác quá nhanh! Vui lòng nghỉ ngơi vài giây để hệ thống phục hồi nhiên liệu nhé."
      });
    }

    // Trừ đi 1 token cho yêu cầu hiện tại
    tokens = tokens - 1;
    await redisClient.hset(redisKey, {
      tokens: String(tokens),
      lastRefill: String(now)
    });
    // Đặt TTL cho key trong Redis để dọn dẹp bộ nhớ tự động (1 ngày)
    await redisClient.expire(redisKey, 86400);

    next();
  };
}
```

### 2. Thuật toán Anti-Cheat & Anti-Bot trong Đấu Trường PvP
Học sinh thường viết các script can thiệp vào mã nguồn Client để đọc nhanh đáp án đúng hoặc tự động click đáp án ngay lập tức khi câu hỏi vừa hiển thị (Response time < 100ms).

*   **Cơ chế Delta-Time Verification (Xác thực chênh lệch thời gian):**
    *   Khi câu hỏi được phát ra qua WebSocket, Backend sẽ lưu lại nhãn thời gian phát hành câu hỏi đó (`question_sent_at` dạng Epoch ms) vào Redis Session của phòng đấu.
    *   Khi học sinh nộp đáp án lên qua API `/api/pvp/answer`, Backend lấy thời điểm hiện tại (`answer_received_at`) trừ đi `question_sent_at`.
    *   **Quy chuẩn xử lý gian lận:**
        *   Nếu khoảng thời gian $\Delta t = t_{\text{nhận}} - t_{\text{gửi}} < \mathbf{200\text{ms}}$: Hệ thống lập tức đánh dấu đây là hành vi sử dụng **Bot tự động** (Vì phản xạ của con người bao gồm đọc đề, nhận biết và click chuột tối thiểu là 250ms - 400ms).
        *   Đáp án gửi lên quá nhanh này sẽ bị coi là **SAI** (bất kể đúng hay sai trên logic) và hệ thống cộng dồn 1 điểm cảnh báo gian lận (`cheat_warnings`) cho tài khoản đó.

### 3. Cấu hình Luật bảo vệ Cloudflare WAF (Web Application Firewall)
Hệ thống thiết lập các quy tắc tường lửa thông minh trên Cloudflare để giảm tải tấn công DDOS trước khi chạm tới cổng máy chủ ứng dụng:

```
[Mạng Internet] ──► [Cloudflare WAF] ──► [Nginx Gateway] ──► [Express Server]
                         │
                  (Chặn DDoS, Bot,
                 JS Hidden Challenge)
```

*   **Quy tắc CF-1: Chặn đứng Scraper tự động**
    *   *Điều kiện:* Toàn bộ các yêu cầu GET có `User-Agent` chứa các chuỗi như `python-requests`, `node-fetch`, `curl`, `postman`, `axios` gọi trực tiếp vào kho dữ liệu `/api/vocab/*`.
    *   *Hành động:* **Block (Chặn đứng)** hoặc kích hoạt thử thách **JS Challenge**.
*   **Quy tắc CF-2: Ngăn chặn Spam Đăng ký & Login**
    *   *Điều kiện:* Tần suất vượt quá 50 requests/10 giây từ một dải IP (Subnet `/24`).
    *   *Hành động:* Kích hoạt thử thách **Managed Challenge** (buộc giải đố tương tác).

---

## PHẦN IV: GIÁM SÁT AN NINH VÀ PHẢN ỨNG SỰ CỐ (MONITORING & ALERTING)

### 1. Phát hiện bất thường & Cảnh báo tự động (Anomaly Detection & Webhook)
Hệ thống thiết lập một tiến trình nền chạy định kỳ giám sát các hoạt động bất thường để gửi cảnh báo trực tiếp về kênh Discord của Đội ngũ quản trị (DevSecOps Alert Channel) qua Webhook.

**Mã nguồn tự động gửi Alert khi phát hiện bot PvP:**
```typescript
import fetch from 'node-fetch';

const DISCORD_WEBHOOK_URL = process.env.SECURITY_ALERTS_WEBHOOK;

export async function alertSecurityAnomalies(eventData: {
  userId: string;
  username: string;
  action: string;
  details: string;
  severity: 'INFO' | 'WARN' | 'CRITICAL';
}) {
  if (!DISCORD_WEBHOOK_URL) return;

  const colorMap = {
    INFO: 3066993,      // Xanh lục
    WARN: 15105570,     // Vàng cam
    CRITICAL: 15158332  // Đỏ rực
  };

  const payload = {
    embeds: [{
      title: `🚨 CẢNH BÁO AN NINH HỆ THỐNG - MỨC ĐỘ ${eventData.severity}`,
      color: colorMap[eventData.severity],
      fields: [
        { name: "Tài khoản vi phạm", value: `@${eventData.username} (ID: ${eventData.userId})`, inline: true },
        { name: "Hành vi", value: eventData.action, inline: true },
        { name: "Chi tiết phát hiện", value: eventData.details },
        { name: "Thời gian", value: new Date().toISOString() }
      ],
      footer: { text: "Antigravity DevSecOps Automated Agent" }
    }]
  };

  try {
    await fetch(DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error("Failed to push alert to Discord secure channel", err);
  }
}
```

### 2. Cơ chế Tự động Khóa (Auto-Banning Logic)
Khi phát hiện hành vi phá hoại hoặc hack điểm PvP có hệ thống, Backend thực thi quy trình khóa tài khoản tự động mà không cần sự can thiệp thủ công từ quản trị viên:

1.  **Ghi nhận Warning:** Khi tài khoản tích lũy đủ 3 cảnh báo gian lận (`cheat_warnings >= 3`) trong vòng 1 ngày.
2.  **Thực thi khóa (Auto-Ban):**
    *   Hệ thống chuyển đổi trạng thái tài khoản trong cơ sở dữ liệu sang `status = 'BANNED'`.
    *   Đẩy ID tài khoản đó vào Redis Blacklist `banned_users:{userId}` với thời gian sống vô hạn để chặn mọi yêu cầu API tiếp theo ngay từ tầng kiểm soát Middleware.
    *   Tự động ngắt (force close) tất cả các WebSocket connection đang mở của tài khoản đó.
    *   Gửi thông báo cảnh cáo ra Client: *"Tài khoản của bạn đã bị tạm khóa do phát hiện hành vi can thiệp trái phép vào hệ thống đấu trường."*

---

Tài liệu Đặc tả này đã hoàn thiện đầy đủ các khía cạnh an ninh mạng và hạ tầng, được ký duyệt chính thức để đưa vào triển khai thực tế trên hệ thống.
