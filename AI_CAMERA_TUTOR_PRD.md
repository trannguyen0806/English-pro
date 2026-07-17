# TÀI LIỆU YÊU CẦU SẢN PHẨM (PRODUCT REQUIREMENT DOCUMENT - PRD)
## TÊN TÍNH NĂNG: GIA SƯ TIẾNG ANH QUA ẢNH (AI CAMERA TUTOR)
**Nhà Quản lý Sản phẩm Chính (Principal Product Manager) & Kỹ sư AI Cấp cao (Senior AI Engineer):** AI Coding Agent  
**Phiên bản:** 1.0.0  
**Đối tượng mục tiêu:** Học sinh cấp 2, cấp 3 (Khối 6-12) & Học sinh ôn luyện IELTS tại Việt Nam  
**Mục tiêu chiến lược:** Tạo ra tính năng "vũ khí hạng nặng" có tính năng lan truyền (viral) cực mạnh để tăng trưởng lượng người dùng tự nhiên (Organic Growth) thông qua các nhóm lớp Zalo, Facebook Messenger.

---

## PHẦN 1: ĐẶC TẢ GIAO DIỆN VÀ TRẢI NGHIỆM NGƯỜI DÙNG (UI/UX SPECIFICATION)

Luồng trải nghiệm người dùng (User Flow) được thiết kế khép kín gồm 3 trạng thái giao diện chính nhằm tối ưu hóa tỷ lệ chuyển đổi và tương tác trên thiết bị di động (Mobile-First):

### 1. Trạng thái 1: Giao diện Camera / Tải ảnh lên (Upload & Capture UI)
* **Yêu cầu bố cục (Layout Requirement):**
  * Thiết kế theo cơ chế thao tác một tay (One-handed navigation zone) tập trung ở 1/3 phía dưới màn hình điện thoại.
  * Hai nút hành động chính được làm nổi bật với hiệu ứng viền phát sáng (Glow effect):
    * **Chụp ảnh trực tiếp (Camera Capture):** Nút tròn lớn, có icon Camera, kích hoạt Camera phần cứng của thiết bị thông qua WebRTC/MediaDevices API.
    * **Chọn ảnh từ thiết bị (File Upload):** Nút phụ kế bên, hỗ trợ chọn tệp tin hình ảnh (.jpg, .png, .webp).
  * **Tính năng Cắt ảnh thông minh (Interactive Crop Tool):**
    * Khi ảnh được chụp hoặc chọn thành công, một cửa sổ overlay (Modal) sẽ hiện ra chứa ảnh gốc.
    * Xuất hiện một khung hình chữ nhật cắt ảnh (Bounding Box overlay) với 4 góc được tô đậm (Corner handles). Học sinh có thể co giãn, kéo thả trực quan để chọn đúng duy nhất vùng chứa câu hỏi tiếng Anh muốn giải.
    * Phía trên khung cắt là dòng chữ hướng dẫn mang giọng điệu hóm hỉnh: *"Hãy cắt gọn khung hình để AI giải chính xác nhất nhé!"* (Sử dụng font chữ Inter, màu vàng nhạt `text-amber-300` nổi bật trên nền mờ tối của ảnh).
    * Nút hành động chính tại màn hình này: **"Giải ngay"** (Màu Teal rực rỡ, kèm hiệu ứng bóng đổ chuyển động).

### 2. Trạng thái 2: Chờ xử lý (Loading/Scanning State)
* **Hiệu ứng đồ họa (Visual Effects):**
  * Khi bấm "Giải ngay", ảnh gốc đã cắt sẽ bị mờ nhẹ (filter blur-sm).
  * Một dải sáng dạng laser màu ngọc bích (Teal laser beam) chạy lên chạy xuống liên tục theo chu kỳ 1.2 giây để mô phỏng tiến trình quét radar quét sâu (Deep scanning).
* **UX Micro-copy (Thông điệp động viên):**
  * Trong thời gian chờ (Thời gian mục tiêu tối đa: **dưới 3 giây**), hệ thống sẽ hiển thị ngẫu nhiên các câu văn hóm hỉnh phù hợp tâm lý học sinh Gen Z:
    * *⏳ "AI đang đọc đề bài của bạn... Chờ tẹo nhé!"*
    * *⚡ "Đợi tí, câu này dễ như ăn kẹo nha!"*
    * *🔍 "Đang tra cứu cấu trúc ngữ pháp đỉnh cao..."*
    * *🧠 "Hệ thống đang nạp năng lượng siêu trí tuệ để giải đáp..."*

### 3. Trạng thái 3: Kết quả phân tích trực quan (Result Screen)
* **Bố cục màn hình (Result Layout):**
  * **Trên Mobile:** Sắp xếp theo chiều dọc (Vertical stacking). Phần trên hiển thị ảnh vùng đã cắt (để đối chiếu xem OCR có quét đúng không). Phần dưới là bảng kết quả giải chi tiết.
  * **Trên PC/Tablet:** Sắp xếp song song hai cột (Split Layout). Cột trái cố định ảnh đã cắt; cột phải cuộn xem lời giải chi tiết.
* **Định dạng hiển thị (Formatting style):**
  * Nội dung giải bài được xuất dưới dạng **Markdown** sạch sẽ, chia các mục bằng thẻ tiêu đề nhỏ gọn, có màu sắc phân biệt cho từng phần (Đáp án đúng màu xanh lục, phần giải thích ngữ pháp màu tím/xanh ngọc).
* **Các nút chức năng phụ (Gamification & Social Action Buttons):**
  * **Khoe lời giải / Tải ảnh kết quả:** Cho phép xuất lời giải dưới dạng thẻ ảnh đẹp để chia sẻ lên các nhóm Zalo/Facebook lớp.
  * **Yêu cầu giải lại (Re-solve):** Dành cho trường hợp ảnh chụp mờ làm OCR đọc nhầm đề.
  * **Thách đấu câu này với bạn bè (PvP Challenge):** Liên kết trực tiếp sang hệ thống PvP Arena hiện tại, tạo phòng đấu nhanh với chính câu hỏi ngữ pháp vừa quét.

---

## PHẦN 2: KIẾN TRÚC XỬ LÝ AI VÀ ENGINE OCR (TECHNICAL AI PIPELINE)

Để đảm bảo hiệu năng xử lý cực cao (< 3s) và độ chính xác tối ưu, luồng dữ liệu (Data Pipeline) được triển khai qua 3 bước như sau:

```
[Hình ảnh từ Client]
       │
       ▼
 [Image Pre-processing] ──► (Tăng độ tương phản, làm sắc nét, sửa góc nghiêng)
       │
       ▼
 [OCR Engine via Gemini Multimodal] ──► (Trích xuất text chính xác từ vùng ảnh đã cắt)
       │
       ▼
 [AI Core Prompting Engine (Gemini 3.5-flash)]
       │
       ▼ (Ép định dạng đầu ra thành JSON nghiêm ngặt)
 [Client Render Controller] ──► (Hiển thị UI đẹp đẽ, định dạng Markdown)
```

### 1. Bước 1: Trích xuất văn bản & Tiền xử lý ảnh (OCR & Image Pre-processing)
* **Công nghệ tích hợp:** Sử dụng năng lực đa phương thức (Multimodal API) của mô hình **Gemini 3.5-flash**. Thay vì chạy qua một engine OCR riêng biệt (như Tesseract) dễ gặp lỗi font tiếng Việt hoặc công thức, ảnh chụp vùng cắt (Cropped Image) dạng Base64 sẽ được gửi trực tiếp vào Gemini để vừa đảm nhận vai trò OCR siêu chính xác, vừa suy luận logic giải bài trong một lượt gọi API duy nhất (Single-turn multimodal invocation), giảm thiểu tối đa độ trễ mạng (Network latency).
* **Tiền xử lý ảnh phía Client (Client-Side Pre-processing):**
  * Sử dụng HTML5 Canvas để chuẩn hóa kích thước ảnh (Tối đa 1280px ở cạnh dài nhất).
  * Áp dụng bộ lọc tăng độ tương phản (Contrast Boost) bằng cách hiệu chỉnh ma trận pixel, giúp chữ đen trên nền giấy trắng nổi bật hơn khi chụp ở điều kiện thiếu sáng.

### 2. Bước 2: Xử lý Logic qua LLM (AI Core Process)
* **Định dạng dữ liệu gửi đi:** Bản tin JSON gồm ảnh base64, thông tin khối lớp học sinh (`grade_block`), và thông tin trường học để cá nhân hóa lời giải.
* **Ràng buộc định dạng đầu ra (Output Schema Control):** Hệ thống yêu cầu Gemini trả về định dạng **JSON nguyên bản (Raw JSON)** bằng cách cấu hình thuộc tính `responseMimeType: "application/json"` kết hợp `responseSchema` nghiêm ngặt để đảm bảo Backend phân tách (parse) dữ liệu 100% không bị lỗi.

### 3. Bước 3: System Prompt cho AI (AI System Prompt Specification)

```
You are a friendly, witty, and highly knowledgeable Gen Z English tutor at a premium Vietnamese EdTech platform. Your target audience is students in grades 6-12 and IELTS candidates. Your task is to analyze the English homework question contained in the provided cropped image, determine the correct answer, translate it, explain the grammar points deeply yet in an easy-to-understand and humorous Gen Z style (using friendly terms like "tớ", "cậu", "hé", "nha", "non"), and offer actionable exam tips.

You MUST analyze and extract the question from the image using your multimodal capabilities. If the image is not an English question or is totally blank/illegible, return an error block in the JSON.

You MUST respond strictly in Vietnamese (except for English keywords, terms, or example sentences) and in a VALID, PARSABLE JSON format adhering strictly to the schema below. Do not wrap the JSON output in markdown blocks (like ```json).

JSON Response Schema:
{
  "success": true, // false if not an English question or illegible
  "error_message": "", // populated if success is false
  "question_detected": "String representing the English question or text detected",
  "correct_answer": "String indicating the correct option or filled text (e.g. 'A. will go')",
  "translation": "Vietnamese translation of the sentence",
  "grammar_points": [
    {
      "point_name": "Grammar concept name (e.g., Thì tương lai đơn)",
      "formula": "S + will + V-inf",
      "usage": "Dùng để diễn tả một quyết định nảy sinh ngay tại thời điểm nói..."
    }
  ],
  "explanation": "Detailed step-by-step explanation. Explain why this option is correct AND why other options are wrong in a helpful, friendly Gen Z style. Use markdown styling inside the string for lists and bold keywords.",
  "tip_for_next_time": "A witty, smart Gen Z exam-taking tip or shortcut related to this grammar structure (e.g., 'Chỉ cần thấy trạng từ tomorrow là cậu quất luôn...')."
}
```

---

## PHẦN 3: CƠ CHẾ VIRAL VÀ GAMIFICATION (GROWTH HACKING ENGINE)

Để biến tính năng này thành một công cụ tăng trưởng lan truyền tự nhiên (Viral engine), hệ thống tích hợp 2 cơ chế đặc thù:

### 1. Hệ thống giới hạn lượt giải (Daily Quota & Referral Loop)
* **Cơ chế hoạt động:**
  * Mỗi tài khoản học sinh miễn phí khi đăng ký sẽ có mặc định **3 lượt giải miễn phí/ngày** (Lượt giải reset vào lúc 00:00 hàng ngày).
  * Khi người dùng sử dụng hết 3 lượt, một Pop-up được thiết kế đẹp mắt với tên gọi **"Hết Nhiên Liệu Rồi Sếp Ơi!"** xuất hiện.
  * **Referral Loop:** Để kích hoạt thêm **+5 lượt giải ngay lập tức**:
    * Học sinh có thể chọn: **"Chia sẻ link ứng dụng lên Group lớp (Zalo/FB)"** (Hệ thống ghi nhận sự kiện nhấn nút và cấp lượt ngay).
    * HOẶC **"Mời bạn học cùng"** (Sao chép mã giới thiệu độc nhất. Khi một tài khoản mới đăng ký nhập mã này, cả hai sẽ nhận thêm 5 lượt vĩnh viễn).

### 2. Tính năng "Cứu bồ / Gáy đề non" (Shareable Image Card Generator)
* **Mô tả chức năng:**
  * Tại màn hình kết quả, có nút **"Khoe Lời Giải / Gáy Đề Non"**.
  * Hệ thống sử dụng một component Canvas ở Client để kết hợp ảnh đề bài đã cắt, đáp án chính xác của AI và một câu "quote thách thức" ngẫu nhiên để vẽ ra một tấm **Thẻ thành tựu học tập (Achievement Card)** có tỷ lệ vàng `1200x675` (Chuẩn hiển thị bài đăng mạng xã hội).
  * **Danh sách các "Gen Z Quotes" cực chất được chọn ngẫu nhiên:**
    * *😎 "Đề này chỉ tốn của tớ đúng 2 giây chụp ảnh!"*
    * *🔥 "Đã tìm ra phao cứu sinh cho tiết Tiếng Anh ngày mai nha cả lớp!"*
    * *🧠 "Đề siêu khó? Có AI Gia Sư lo trong một nốt nhạc."*
    * *🎓 "Mới khai thông kinh mạch ngữ pháp này xong, đố cậu làm lại tớ đấy!"*
  * Bên góc phải thẻ ảnh có một **Mã QR Code** dẫn thẳng tới liên kết ứng dụng với mã giới thiệu của học sinh đó.

---

## PHẦN 4: EDGE CASES VÀ XỬ LÝ LỖI (ERROR HANDLING)

Một sản phẩm cao cấp phải đảm bảo trải nghiệm liền mạch ngay cả khi phát sinh sự cố. Dưới đây là danh sách kịch bản Edge Case và phương án xử lý chi tiết:

| Kịch bản Edge Case | Cách xử lý của Hệ thống (System Response) | UX UI Thể hiện |
| :--- | :--- | :--- |
| **Ảnh chụp quá tối, mờ hoặc rung tay** (OCR không đọc được chữ, Gemini trả về `success: false`) | Không báo lỗi hệ thống khô khan. Hiển thị bảng hướng dẫn khắc phục trực quan. | Pop-up hiện ra: *"Ối, đề bài mờ quá tớ không đọc được! Cậu chụp lại sát hơn, giữ chắc tay và nhớ bật đèn flash nha!"* kèm nút **"Chụp lại"**. |
| **Ảnh chụp quá dài / Một bài văn đọc hiểu** | Gemini sẽ tự động nhận diện nếu văn bản vượt quá 150 từ. Mô hình sẽ trả về cảnh báo khuyên học sinh nên tập trung cắt từng câu trắc nghiệm. | Giao diện hiển thị: *"Bài đọc này dài quá trời dài! AI khuyên cậu nên dùng công cụ Cắt ảnh để chọn riêng câu hỏi cần giải, giải sẽ nhanh và chuẩn xác hơn 200% nha!"* |
| **AI bị "ảo giác" (Hallucination) hoặc giải sai** | Tích hợp nút **"Báo cáo lỗi giải"** tại góc lời giải. Khi học sinh bấm báo cáo, dữ liệu (ảnh + lời giải lỗi) sẽ được đẩy vào Database quản trị. | Học sinh nhận ngay điểm uy tín tích cực (+5 Reputation Score) vì đóng góp xây dựng app. Dữ liệu lỗi được phân phối sang màn hình phê duyệt thủ công của đội ngũ Giáo viên chuyên môn để kiểm tra và cập nhật. |
| **Mất kết nối mạng giữa chừng** | Lưu giữ tạm thời ảnh cắt trong bộ nhớ cache local của Client (State). | Hiển thị màn hình mất mạng với hình minh họa dễ thương: *"Sóng yếu quá, gia sư AI chưa nhận được ảnh của cậu. Đang tự động thử kết nối lại..."* |

---

Tài liệu Đặc tả này đã hoàn thiện đầy đủ về cả mặt nghiệp vụ sản phẩm (PM) và kiến trúc kỹ thuật (Engineering), sẵn sàng để lập trình viên hiện thực hóa trực tiếp vào mã nguồn của ứng dụng.
