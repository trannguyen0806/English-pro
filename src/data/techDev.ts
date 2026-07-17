import { VocabItem } from '../types';

export const techDevWords: VocabItem[] = [
  {
    "id": "tech_01",
    "eng": "Synchronous",
    "type": "adjective",
    "ipa": "/ˈsɪŋ.krə.nəs/",
    "viet": "Đồng bộ (các tác vụ chạy tuần tự nối tiếp nhau)",
    "example": "In synchronous execution, the next line of code waits for the current one to finish.",
    "distractors": ["Bất đồng bộ", "Chạy song song", "Tạm dừng"]
  },
  {
    "id": "tech_02",
    "eng": "Deprecated",
    "type": "adjective",
    "ipa": "/ˈdep.rə.keɪ.tɪd/",
    "viet": "Bị lỗi thời, khuyên không nên dùng",
    "example": "This API has been deprecated and will be removed in future releases.",
    "distractors": ["Mới nhất", "Được đề xuất", "Bảo mật"]
  },
  {
    "id": "tech_03",
    "eng": "Query",
    "type": "noun",
    "ipa": "/ˈkwɪə.ri/",
    "viet": "Truy vấn (yêu cầu lấy dữ liệu từ cơ sở dữ liệu)",
    "example": "You can write a simple SQL query to retrieve all active users.",
    "distractors": ["Cập nhật", "Xóa bỏ", "Sắp xếp"]
  },
  {
    "id": "tech_04",
    "eng": "Algorithm",
    "type": "noun",
    "ipa": "/ˈæl.ɡə.rɪ.ðəm/",
    "viet": "Thuật toán (các bước giải quyết một bài toán cụ thể)",
    "example": "We need an efficient sorting algorithm for this large list.",
    "distractors": ["Biến số", "Cú pháp", "Giao diện"]
  },
  {
    "id": "tech_05",
    "eng": "Asynchronous",
    "type": "adjective",
    "ipa": "/eɪˈsɪŋ.krə.nəs/",
    "viet": "Bất đồng bộ (các tác vụ chạy độc lập, không cần chờ nhau)",
    "example": "Asynchronous programming prevents the user interface from freezing.",
    "distractors": ["Đồng bộ", "Chạy tuần tự", "Trực tiếp"]
  },
  {
    "id": "tech_06",
    "eng": "Compile",
    "type": "verb",
    "ipa": "/kəmˈpaɪl/",
    "viet": "Biên dịch (chuyển mã nguồn sang ngôn ngữ máy)",
    "example": "The compiler takes a few seconds to compile the TypeScript code.",
    "distractors": ["Thông dịch", "Chạy thử", "Chỉnh sửa"]
  },
  {
    "id": "tech_07",
    "eng": "Deploy",
    "type": "verb",
    "ipa": "/dɪˈplɔɪ/",
    "viet": "Triển khai (đưa ứng dụng lên môi trường chạy thực tế)",
    "example": "We are ready to deploy the website to production today.",
    "distractors": ["Phát triển", "Thiết kế", "Kiểm thử"]
  },
  {
    "id": "tech_08",
    "eng": "Inheritance",
    "type": "noun",
    "ipa": "/ɪnˈher.ɪ.təns/",
    "viet": "Tính kế thừa (lớp con kế thừa từ lớp cha trong OOP)",
    "example": "Inheritance allows code reuse by creating classes based on existing ones.",
    "distractors": ["Tính đa hình", "Tính đóng gói", "Tính trừu tượng"]
  },
  {
    "id": "tech_09",
    "eng": "Middleware",
    "type": "noun",
    "ipa": "/ˈmɪd.əl.weər/",
    "viet": "Phần mềm trung gian (xử lý yêu cầu trước khi đến controller)",
    "example": "We use a custom middleware to verify JWT tokens in Express.",
    "distractors": ["Giao diện", "Hệ quản trị CSDL", "Trình duyệt"]
  },
  {
    "id": "tech_10",
    "eng": "Refactor",
    "type": "verb",
    "ipa": "/riːˈfæk.tər/",
    "viet": "Tái cấu trúc mã nguồn (cải thiện code mà không đổi tính năng)",
    "example": "We need to refactor this complex function to make it easier to test.",
    "distractors": ["Viết mới hoàn toàn", "Xóa mã nguồn", "Sửa lỗi crash"]
  },
  {
    "id": "tech_11",
    "eng": "Framework",
    "type": "noun",
    "ipa": "/ˈfreɪm.wɜːk/",
    "viet": "Khung làm việc (cung cấp cấu trúc sẵn có để xây dựng ứng dụng)",
    "example": "React is a UI library, while Angular is a full-featured framework.",
    "distractors": ["Ngôn ngữ lập trình", "Trình biên dịch", "Cơ sở dữ liệu"]
  },
  {
    "id": "tech_12",
    "eng": "Optimize",
    "type": "verb",
    "ipa": "/ˈɒp.tɪ.maɪz/",
    "viet": "Tối ưu hóa (làm cho code chạy nhanh hơn hoặc tốn ít tài nguyên hơn)",
    "example": "We optimized the database queries to reduce loading time.",
    "distractors": ["Làm chậm lại", "Phân tích cấu trúc", "Mở rộng tính năng"]
  },
  {
    "id": "tech_13",
    "eng": "Variable",
    "type": "noun",
    "ipa": "/ˈveə.ri.ə.bəl/",
    "viet": "Biến số (vùng nhớ dùng để lưu trữ dữ liệu thay đổi)",
    "example": "You must declare a variable before using it in JavaScript.",
    "distractors": ["Hằng số", "Hàm số", "Lớp đối tượng"]
  },
  {
    "id": "tech_14",
    "eng": "Component",
    "type": "noun",
    "ipa": "/kəmˈpəʊ.nənt/",
    "viet": "Thành phần (khối mã nguồn độc lập dùng để xây dựng UI)",
    "example": "This React component handles the user login form.",
    "distractors": ["Trình duyệt", "Dịch vụ đám mây", "Mạng máy tính"]
  },
  {
    "id": "tech_15",
    "eng": "Parameter",
    "type": "noun",
    "ipa": "/pəˈræm.ɪ.tər/",
    "viet": "Tham số (biến được định nghĩa trong khai báo hàm)",
    "example": "The function accept two parameters: a string and a number.",
    "distractors": ["Giá trị trả về", "Cú pháp", "Tên hàm"]
  },
  {
    "id": "tech_16",
    "eng": "Exception",
    "type": "noun",
    "ipa": "/ɪkˈsep.ʃən/",
    "viet": "Ngoại lệ (lỗi xảy ra trong quá trình chạy chương trình)",
    "example": "You should use try-catch to handle network exceptions gracefully.",
    "distractors": ["Hàm đúng", "Biến toàn cục", "Quy trình chuẩn"]
  },
  {
    "id": "tech_17",
    "eng": "Interface",
    "type": "noun",
    "ipa": "/ˈɪn.tə.feɪs/",
    "viet": "Giao diện/Khai báo khuôn mẫu (định nghĩa các phương thức)",
    "example": "An interface defines the structure without implementing actual logic.",
    "distractors": ["Lớp đối tượng cụ thể", "Biến cục bộ", "Cơ sở dữ liệu"]
  },
  {
    "id": "tech_18",
    "eng": "Execute",
    "type": "verb",
    "ipa": "/ˈek.sɪ.kjuːt/",
    "viet": "Thực thi, chạy (chương trình, câu lệnh)",
    "example": "The server will execute the script once the trigger is activated.",
    "distractors": ["Biên dịch", "Dừng lại", "Xóa bỏ"]
  },
  {
    "id": "tech_19",
    "eng": "Database",
    "type": "noun",
    "ipa": "/ˈdeɪ.tə.beɪs/",
    "viet": "Cơ sở dữ liệu (nơi lưu trữ dữ liệu có cấu trúc)",
    "example": "We store all customer profiles in a secure relational database.",
    "distractors": ["Trình duyệt web", "Hệ điều hành", "Phần cứng máy tính"]
  },
  {
    "id": "tech_20",
    "eng": "Repository",
    "type": "noun",
    "ipa": "/rɪˈpɒz.ɪ.tər.i/",
    "viet": "Kho chứa (nơi lưu trữ mã nguồn, ví dụ trên GitHub)",
    "example": "Please push your local code changes to the remote repository.",
    "distractors": ["Máy chủ web", "Biến toàn cục", "Tệp thực thi"]
  },
  {
    "id": "tech_21",
    "eng": "Initialize",
    "type": "verb",
    "ipa": "/ɪˈnɪʃ.əl.aɪz/",
    "viet": "Khởi tạo (thiết lập giá trị ban đầu cho biến hoặc đối tượng)",
    "example": "Always initialize variables when you declare them.",
    "distractors": ["Hủy bỏ", "Giải phóng bộ nhớ", "Biên dịch"]
  },
  {
    "id": "tech_22",
    "eng": "Attribute",
    "type": "noun",
    "ipa": "/ˈæt.rɪ.bjuːt/",
    "viet": "Thuộc tính (đặc điểm của đối tượng hoặc thẻ HTML)",
    "example": "The 'src' attribute of an img tag specifies the image URL.",
    "distractors": ["Phương thức", "Cú pháp", "Sự kiện"]
  },
  {
    "id": "tech_23",
    "eng": "Inherit",
    "type": "verb",
    "ipa": "/ɪnˈher.ɪt/",
    "viet": "Kế thừa",
    "example": "The 'Cat' class inherits from the 'Animal' base class.",
    "distractors": ["Đóng gói", "Ghi đè", "Trừu tượng hóa"]
  },
  {
    "id": "tech_24",
    "eng": "Instance",
    "type": "noun",
    "ipa": "/ˈɪn.stəns/",
    "viet": "Thực thể/Đối tượng cụ thể được tạo ra từ một Class",
    "example": "You can create multiple instances of the 'User' class.",
    "distractors": ["Khuôn mẫu Class", "Tham số", "Biến tĩnh"]
  },
  {
    "id": "tech_25",
    "eng": "Deprecated",
    "type": "adjective",
    "ipa": "/ˈdep.rə.keɪ.tɪd/",
    "viet": "Không khuyến khích sử dụng, lỗi thời",
    "example": "Using old cryptographic algorithms is deprecated for security reasons.",
    "distractors": ["Được khuyến nghị", "Rất an toàn", "Phổ biến"]
  },
  {
    "id": "tech_26",
    "eng": "Debug",
    "type": "verb",
    "ipa": "/diːˈbʌɡ/",
    "viet": "Tìm và sửa lỗi trong chương trình",
    "example": "Developers spend hours debugging code before release.",
    "distractors": ["Viết code mới", "Biên dịch code", "Triển khai ứng dụng"]
  },
  {
    "id": "tech_27",
    "eng": "Implement",
    "type": "verb",
    "ipa": "/ˈɪm.plɪ.ment/",
    "viet": "Cụ thể hóa, triển khai viết mã nguồn cho phương thức",
    "example": "The developer implemented the interface to handle payment processing.",
    "distractors": ["Khai báo suông", "Thiết kế UI", "Phân tích yêu cầu"]
  },
  {
    "id": "tech_28",
    "eng": "Configure",
    "type": "verb",
    "ipa": "/kənˈfɪɡ.ər/",
    "viet": "Cấu hình, thiết lập các thông số hoạt động",
    "example": "You need to configure the database credentials in the .env file.",
    "distractors": ["Xóa thông tin", "Biên dịch", "Chạy thử"]
  },
  {
    "id": "tech_29",
    "eng": "Compatible",
    "type": "adjective",
    "ipa": "/kəmˈpæt.ə.bəl/",
    "viet": "Tương thích, phù hợp hoạt động cùng nhau",
    "example": "This software is compatible with both Windows and macOS.",
    "distractors": ["Xung đột", "Lỗi thời", "Độc lập"]
  },
  {
    "id": "tech_30",
    "eng": "Trigger",
    "type": "verb",
    "ipa": "/ˈtrɪɡ.ər/",
    "viet": "Kích hoạt, làm nổ ra (sự kiện, tác vụ tự động)",
    "example": "Clicking the submit button triggers a form validation check.",
    "distractors": ["Ngăn cản", "Dừng lại", "Xóa bỏ"]
  },
  {
    "id": "tech_31",
    "eng": "Component",
    "type": "noun",
    "ipa": "/kəmˈpəʊ.nənt/",
    "viet": "Cấu phần, thành phần độc lập trong hệ thống",
    "example": "Breaking the UI into smaller components makes it reusable.",
    "distractors": ["Toàn bộ hệ thống", "Cơ sở dữ liệu", "Hệ điều hành"]
  },
  {
    "id": "tech_32",
    "eng": "Syntax",
    "type": "noun",
    "ipa": "/ˈsɪn.tæks/",
    "viet": "Cú pháp (quy tắc viết code của ngôn ngữ lập trình)",
    "example": "A syntax error will prevent your application from compiling.",
    "distractors": ["Thuật toán", "Log lỗi", "Bộ nhớ đệm"]
  },
  {
    "id": "tech_33",
    "eng": "Deploy",
    "type": "verb",
    "ipa": "/dɪˈplɔɪ/",
    "viet": "Đưa ứng dụng lên máy chủ để người dùng truy cập",
    "example": "The team deploys new updates every Tuesday night.",
    "distractors": ["Gỡ cài đặt", "Sửa lỗi code", "Lập trình"]
  },
  {
    "id": "tech_34",
    "eng": "Framework",
    "type": "noun",
    "ipa": "/ˈfreɪm.wɜːk/",
    "viet": "Bộ khung phát triển ứng dụng tiêu chuẩn",
    "example": "Vue.js is an easy-to-learn JavaScript framework.",
    "distractors": ["Ngôn ngữ lập trình", "Cơ sở dữ liệu", "Phần cứng"]
  },
  {
    "id": "tech_35",
    "eng": "Parameter",
    "type": "noun",
    "ipa": "/pəˈræm.ɪ.tər/",
    "viet": "Tham số hình thức trong khai báo hàm",
    "example": "The API endpoint has a parameter for filtering by age.",
    "distractors": ["Giá trị trả về", "Cú pháp", "Đối số thực tế"]
  },
  {
    "id": "tech_36",
    "eng": "Refactor",
    "type": "verb",
    "ipa": "/riːˈfæk.tər/",
    "viet": "Sửa đổi code gọn đẹp hơn, không đổi hành vi",
    "example": "We should refactor this file to remove duplicated lines.",
    "distractors": ["Thêm tính năng", "Xóa tính năng", "Sửa lỗi crash"]
  },
  {
    "id": "tech_37",
    "eng": "Algorithm",
    "type": "noun",
    "ipa": "/ˈæl.ɡə.rɪ.ðəm/",
    "viet": "Giải thuật, thuật toán xử lý dữ liệu",
    "example": "A search engine uses complex algorithms to rank web pages.",
    "distractors": ["Thiết kế đồ họa", "Biến số", "Cú pháp"]
  },
  {
    "id": "tech_38",
    "eng": "Serialize",
    "type": "verb",
    "ipa": "/ˈsɪə.ri.ə.laɪz/",
    "viet": "Tuần tự hóa (chuyển đối tượng thành chuỗi byte để lưu trữ)",
    "example": "We need to serialize the object into JSON before sending it over HTTP.",
    "distractors": ["Giải nén", "Giải mã", "Phân tích cú pháp"]
  },
  {
    "id": "tech_39",
    "eng": "Argument",
    "type": "noun",
    "ipa": "/ˈɑːɡ.jə.mənt/",
    "viet": "Đối số (giá trị thực tế truyền vào hàm khi gọi)",
    "example": "In `sum(5, 10)`, the numbers 5 and 10 are the arguments.",
    "distractors": ["Tham số khai báo", "Tên hàm", "Cú pháp"]
  },
  {
    "id": "tech_40",
    "eng": "Optimize",
    "type": "verb",
    "ipa": "/ˈɒp.tɪ.maɪz/",
    "viet": "Tối ưu hiệu suất, dung lượng",
    "example": "Optimizing images can greatly improve page load speeds.",
    "distractors": ["Hủy bỏ cấu hình", "Làm chậm lại", "Phân tích thiết kế"]
  },
  {
    "id": "tech_41",
    "eng": "Inherit",
    "type": "verb",
    "ipa": "/ɪnˈher.ɪt/",
    "viet": "Thừa hưởng thuộc tính và phương thức (OOP)",
    "example": "The subclass inherits all public members of the superclass.",
    "distractors": ["Ghi đè", "Hủy bỏ", "Trừu tượng hóa"]
  },
  {
    "id": "tech_42",
    "eng": "Instance",
    "type": "noun",
    "ipa": "/ˈɪn.stəns/",
    "viet": "Một đối tượng cụ thể (Object) của Class",
    "example": "Each user profile is an instance of the User class.",
    "distractors": ["Khuôn mẫu lớp", "Biến tĩnh", "Hàm hủy"]
  },
  {
    "id": "tech_43",
    "eng": "Deprecated",
    "type": "adjective",
    "ipa": "/ˈdep.rə.keɪ.tɪd/",
    "viet": "Lỗi thời, không khuyên dùng",
    "example": "This component is deprecated; use the new responsive grid instead.",
    "distractors": ["Hợp quy chuẩn", "Nhanh nhất", "Mới ra mắt"]
  },
  {
    "id": "tech_44",
    "eng": "Trigger",
    "type": "verb",
    "ipa": "/ˈtrɪɡ.ər/",
    "viet": "Kích hoạt sự kiện tự động",
    "example": "Database triggers are automatically run on row insertion.",
    "distractors": ["Dừng đột ngột", "Xóa bản ghi", "Cập nhật thủ công"]
  },
  {
    "id": "tech_45",
    "eng": "Initialize",
    "type": "verb",
    "ipa": "/ɪˈnɪʃ.əl.aɪz/",
    "viet": "Khởi gán, khởi tạo giá trị",
    "example": "Do not forget to initialize the state hook in your React component.",
    "distractors": ["Hủy đối tượng", "Xóa tệp", "Đóng tiến trình"]
  },
  {
    "id": "tech_46",
    "eng": "Asynchronous",
    "type": "adjective",
    "ipa": "/eɪˈsɪŋ.krə.nəs/",
    "viet": "Chạy bất đồng bộ, phi tuần tự",
    "example": "Fetch API in JavaScript is asynchronous by design.",
    "distractors": ["Chạy tuần tự", "Tức thời", "Lỗi cú pháp"]
  },
  {
    "id": "tech_47",
    "eng": "Compilation",
    "type": "noun",
    "ipa": "/ˌkɒm.pɪˈleɪ.ʃən/",
    "viet": "Quá trình biên dịch mã nguồn",
    "example": "Compilation errors must be resolved before deploying.",
    "distractors": ["Giải nén file", "Quá trình chạy thử", "Gỡ lỗi"]
  },
  {
    "id": "tech_48",
    "eng": "Encapsulation",
    "type": "noun",
    "ipa": "/ɪnˌkæp.səˈleɪ.ʃən/",
    "viet": "Tính đóng gói (che giấu thông tin chi tiết trong OOP)",
    "example": "Encapsulation protects internal data using private modifiers.",
    "distractors": ["Tính kế thừa", "Tính đa hình", "Tính trừu tượng"]
  },
  {
    "id": "tech_49",
    "eng": "Attribute",
    "type": "noun",
    "ipa": "/ˈæt.rɪ.bjuːt/",
    "viet": "Thuộc tính, trường dữ liệu của thẻ/đối tượng",
    "example": "The 'href' attribute is essential for anchor tags.",
    "distractors": ["Phương thức xử lý", "Biến cục bộ", "Cú pháp"]
  },
  {
    "id": "tech_50",
    "eng": "Namespace",
    "type": "noun",
    "ipa": "/ˈneɪm.speɪs/",
    "viet": "Không gian tên (tránh trùng tên định danh)",
    "example": "Using namespaces helps organize massive code repositories.",
    "distractors": ["Thư mục dự án", "Tệp lưu trữ", "Biến toàn cục"]
  },
  {
    "id": "tech_51",
    "eng": "Callback",
    "type": "noun",
    "ipa": "/ˈkɔːl.bæk/",
    "viet": "Hàm gọi lại (hàm truyền làm đối số cho hàm khác)",
    "example": "A callback function is executed after an asynchronous operation finishes.",
    "distractors": ["Hàm khởi tạo", "Biến tĩnh", "Hàm đệ quy"]
  },
  {
    "id": "tech_52",
    "eng": "Constructor",
    "type": "noun",
    "ipa": "/kənˈstrʌk.tər/",
    "viet": "Hàm khởi tạo đối tượng trong Class",
    "example": "The constructor is called automatically when you use the 'new' keyword.",
    "distractors": ["Hàm hủy đối tượng", "Phương thức ghi đè", "Thuộc tính tĩnh"]
  },
  {
    "id": "tech_53",
    "eng": "Polymorphism",
    "type": "noun",
    "ipa": "/ˌpɒl.ɪˈmɔː.fɪ.zəm/",
    "viet": "Tính đa hình (các đối tượng khác nhau phản hồi cùng phương thức)",
    "example": "Polymorphism allows us to treat subclasses as their parent class type.",
    "distractors": ["Tính đóng gói", "Tính kế thừa", "Tính trừu tượng"]
  },
  {
    "id": "tech_54",
    "eng": "Abstraction",
    "type": "noun",
    "ipa": "/æbˈstræk.ʃən/",
    "viet": "Tính trừu tượng (chỉ tập trung vào giao diện bên ngoài)",
    "example": "Abstraction hides complex implementation details from the user.",
    "distractors": ["Tính đa hình", "Tính kế thừa", "Tính đóng gói"]
  },
  {
    "id": "tech_55",
    "eng": "Concurrency",
    "type": "noun",
    "ipa": "/kənˈkʌr.ən.si/",
    "viet": "Tính đồng thời (xử lý nhiều tác vụ cùng một khoảng thời gian)",
    "example": "Modern operating systems use concurrency to run many programs at once.",
    "distractors": ["Chạy tuần tự", "Chạy đơn luồng", "Đứng máy"]
  },
  {
    "id": "tech_56",
    "eng": "Metadata",
    "type": "noun",
    "ipa": "/ˈmet.əˌdeɪ.tə/",
    "viet": "Siêu dữ liệu (dữ liệu mô tả về dữ liệu khác)",
    "example": "HTML meta tags contain metadata about the webpage.",
    "distractors": ["Dữ liệu người dùng", "Mã nguồn", "Cơ sở dữ liệu"]
  },
  {
    "id": "tech_57",
    "eng": "Dependency",
    "type": "noun",
    "ipa": "/dɪˈpen.dən.si/",
    "viet": "Thư viện phụ thuộc (gói phần mềm cần thiết để chạy dự án)",
    "example": "Run 'npm install' to fetch all project dependencies.",
    "distractors": ["Tệp mã nguồn tự viết", "Trình duyệt", "Bộ biên dịch"]
  },
  {
    "id": "tech_58",
    "eng": "Serialization",
    "type": "noun",
    "ipa": "/ˌsɪə.ri.ə.laɪˈzeɪ.ʃən/",
    "viet": "Quá trình tuần tự hóa dữ liệu",
    "example": "Serialization converts live memory objects into database-friendly formats.",
    "distractors": ["Phân tích cú pháp", "Giải mã", "Chạy chương trình"]
  },
  {
    "id": "tech_59",
    "eng": "Deprecated",
    "type": "adjective",
    "ipa": "/ˈdep.rə.keɪ.tɪd/",
    "viet": "Lỗi thời, không còn được khuyến cáo",
    "example": "This component contains deprecated hooks; please update to v18.",
    "distractors": ["An toàn tuyệt đối", "Chuẩn hiện đại", "Có sẵn"]
  },
  {
    "id": "tech_60",
    "eng": "Asynchronous",
    "type": "adjective",
    "ipa": "/eɪˈsɪŋ.krə.nəs/",
    "viet": "Không đồng bộ, bất tuần tự",
    "example": "We make asynchronous API requests to keep the UI smooth.",
    "distractors": ["Đồng bộ", "Chạy tuần tự", "Khóa luồng"]
  },
  {
    "id": "tech_61",
    "eng": "Optimize",
    "type": "verb",
    "ipa": "/ˈɒp.tɪ.maɪz/",
    "viet": "Cải tiến để tăng hiệu năng",
    "example": "Caching database responses is an excellent way to optimize.",
    "distractors": ["Gỡ bỏ tối ưu", "Làm nặng thêm", "Xóa code"]
  },
  {
    "id": "tech_62",
    "eng": "Component",
    "type": "noun",
    "ipa": "/kəmˈpəʊ.nənt/",
    "viet": "Thành phần UI độc lập",
    "example": "Buttons, inputs, and cards are typical UI components.",
    "distractors": ["Máy chủ cơ sở", "Kết nối mạng", "Tệp nén"]
  },
  {
    "id": "tech_63",
    "eng": "Syntax",
    "type": "noun",
    "ipa": "/ˈsɪn.tæks/",
    "viet": "Quy tắc ngữ pháp của mã nguồn",
    "example": "Python has a clean, indent-based syntax.",
    "distractors": ["Thuật toán logic", "Mã máy", "Sơ đồ luồng"]
  },
  {
    "id": "tech_64",
    "eng": "Parameter",
    "type": "noun",
    "ipa": "/pəˈræm.ɪ.tər/",
    "viet": "Biến truyền vào phần định nghĩa hàm",
    "example": "Check the function signature for optional parameters.",
    "distractors": ["Giá trị trả về", "Cú pháp", "Tên biến"]
  },
  {
    "id": "tech_65",
    "eng": "Interface",
    "type": "noun",
    "ipa": "/ˈɪn.tə.feɪs/",
    "viet": "Khai báo kiểu/khuôn mẫu cho đối tượng",
    "example": "TypeScript uses interfaces for type-checking properties.",
    "distractors": ["Lớp cụ thể", "Biến số", "Cơ sở dữ liệu"]
  },
  {
    "id": "tech_66",
    "eng": "Execute",
    "type": "verb",
    "ipa": "/ˈek.sɪ.kjuːt/",
    "viet": "Chạy câu lệnh hoặc chương trình",
    "example": "We can execute database operations using clean SQL.",
    "distractors": ["Biên dịch", "Hủy bỏ", "Phân tích thiết kế"]
  },
  {
    "id": "tech_67",
    "eng": "Repository",
    "type": "noun",
    "ipa": "/rɪˈpɒz.ɪ.tər.i/",
    "viet": "Kho lưu trữ mã nguồn trực tuyến",
    "example": "GitHub is a cloud platform for Git repositories.",
    "distractors": ["Máy chủ web", "Bộ nhớ cục bộ", "Tệp thực thi"]
  },
  {
    "id": "tech_68",
    "eng": "Database",
    "type": "noun",
    "ipa": "/ˈdeɪ.tə.beɪs/",
    "viet": "Hệ thống cơ sở dữ liệu",
    "example": "MySQL and PostgreSQL are relational databases.",
    "distractors": ["Hệ điều hành", "Trình duyệt", "Trình biên tập code"]
  },
  {
    "id": "tech_69",
    "eng": "Framework",
    "type": "noun",
    "ipa": "/ˈfreɪm.wɜːk/",
    "viet": "Bộ mã nguồn nền tảng",
    "example": "Next.js is a React framework for server-rendered apps.",
    "distractors": ["Ngôn ngữ lập trình", "Cơ sở dữ liệu", "Phần cứng"]
  },
  {
    "id": "tech_70",
    "eng": "Exception",
    "type": "noun",
    "ipa": "/ɪkˈsep.ʃən/",
    "viet": "Lỗi ngoại lệ lúc runtime",
    "example": "The application caught a null pointer exception.",
    "distractors": ["Luồng chạy chuẩn", "Biến toàn cục", "Hằng số"]
  },
  {
    "id": "tech_71",
    "eng": "Compile",
    "type": "verb",
    "ipa": "/kəmˈpaɪl/",
    "viet": "Dịch code sang mã nhị phân/máy",
    "example": "C++ code needs to compile before it can be run.",
    "distractors": ["Giải mã", "Chạy thử", "Chỉnh sửa code"]
  },
  {
    "id": "tech_72",
    "eng": "Deploy",
    "type": "verb",
    "ipa": "/dɪˈplɔɪ/",
    "viet": "Phát hành phần mềm lên máy chủ",
    "example": "Docker simplifies how we deploy software across clouds.",
    "distractors": ["Gỡ bỏ", "Lập trình", "Thiết kế mẫu"]
  },
  {
    "id": "tech_73",
    "eng": "Deprecated",
    "type": "adjective",
    "ipa": "/ˈdep.rə.keɪ.tɪd/",
    "viet": "Đã lỗi thời, không khuyến cáo",
    "example": "The legacy security package is deprecated; use OAuth 2.",
    "distractors": ["Khuyên dùng", "Mới nhất", "Cực tốt"]
  },
  {
    "id": "tech_74",
    "eng": "Execute",
    "type": "verb",
    "ipa": "/ˈek.sɪ.kjuːt/",
    "viet": "Thực hiện lệnh hệ thống",
    "example": "Double-click the .exe file to execute the application.",
    "distractors": ["Biên dịch", "Dừng lại", "Xóa file"]
  },
  {
    "id": "tech_75",
    "eng": "Initialize",
    "type": "verb",
    "ipa": "/ɪˈnɪʃ.əl.aɪz/",
    "viet": "Khởi gán giá trị khởi đầu",
    "example": "The script will initialize the default settings on first load.",
    "distractors": ["Xóa bỏ", "Đóng chương trình", "Biên dịch"]
  },
  {
    "id": "tech_76",
    "eng": "Iterate",
    "type": "verb",
    "ipa": "/ˈɪt.ər.eɪt/",
    "viet": "Lặp lại (chạy vòng lặp qua danh sách)",
    "example": "We can use a for-of loop to iterate through the array elements.",
    "distractors": ["Khởi tạo", "Xóa bỏ", "Nhảy bước"]
  },
  {
    "id": "tech_77",
    "eng": "Instantiate",
    "type": "verb",
    "ipa": "/ɪnˈstæn.ʃi.eɪt/",
    "viet": "Tạo một thực thể đối tượng cụ thể từ Class",
    "example": "You instantiate an object using the 'new' operator in Java.",
    "distractors": ["Hủy đối tượng", "Khai báo lớp", "Biên dịch"]
  },
  {
    "id": "tech_78",
    "eng": "Overload",
    "type": "verb",
    "ipa": "/ˌəʊ.vəˈləʊd/",
    "viet": "Nạp chồng (nhiều hàm cùng tên nhưng khác tham số)",
    "example": "TypeScript supports function overloading to handle diverse inputs.",
    "distractors": ["Ghi đè", "Hủy bỏ hàm", "Gọi đệ quy"]
  },
  {
    "id": "tech_79",
    "eng": "Override",
    "type": "verb",
    "ipa": "/ˌəʊ.vəˈraɪd/",
    "viet": "Ghi đè (lớp con định nghĩa lại phương thức lớp cha)",
    "example": "The 'Dog' class overrides the 'makeSound' method from 'Animal'.",
    "distractors": ["Nạp chồng", "Kế thừa suông", "Xóa hàm"]
  },
  {
    "id": "tech_80",
    "eng": "Asynchronous",
    "type": "adjective",
    "ipa": "/eɪˈsɪŋ.krə.nəs/",
    "viet": "Bất đồng bộ, không chờ nhau",
    "example": "Node.js uses asynchronous I/O to maintain high scalability.",
    "distractors": ["Đồng bộ", "Chạy đơn luồng", "Bị chặn"]
  },
  {
    "id": "tech_81",
    "eng": "Asynchronous",
    "type": "adjective",
    "ipa": "/eɪˈsɪŋ.krə.nəs/",
    "viet": "Không đồng bộ",
    "example": "Asynchronous code runs without blocking the main event thread.",
    "distractors": ["Đồng bộ", "Chạy tuần tự", "Khóa cứng"]
  },
  {
    "id": "tech_82",
    "eng": "Inherit",
    "type": "verb",
    "ipa": "/ɪnˈher.ɪt/",
    "viet": "Kế thừa lớp cha",
    "example": "Derived classes inherit fields and methods from parent classes.",
    "distractors": ["Đóng gói", "Ghi đè", "Trừu tượng"]
  },
  {
    "id": "tech_83",
    "eng": "Instance",
    "type": "noun",
    "ipa": "/ˈɪn.stəns/",
    "viet": "Đối tượng cụ thể trong bộ nhớ",
    "example": "A single class can have thousands of instances at runtime.",
    "distractors": ["Khuôn mẫu", "Hàm hủy", "Biến cục bộ"]
  },
  {
    "id": "tech_84",
    "eng": "Deprecated",
    "type": "adjective",
    "ipa": "/ˈdep.rə.keɪ.tɪd/",
    "viet": "Không được đề nghị, đã lỗi thời",
    "example": "This component is marked as deprecated in version 2.0.",
    "distractors": ["Đề xuất", "Bảo mật", "Mới nhất"]
  },
  {
    "id": "tech_85",
    "eng": "Trigger",
    "type": "verb",
    "ipa": "/ˈtrɪɡ.ər/",
    "viet": "Kích hoạt hành vi tự động",
    "example": "Hovering over the menu triggers a dropdown slide animation.",
    "distractors": ["Ngăn cản", "Đóng lại", "Xóa bỏ"]
  },
  {
    "id": "tech_86",
    "eng": "Initialize",
    "type": "verb",
    "ipa": "/ɪˈnɪʃ.əl.aɪz/",
    "viet": "Khởi tạo thông số ban đầu",
    "example": "You must initialize database connections before starting the server.",
    "distractors": ["Hủy kết nối", "Tắt tiến trình", "Xóa tệp"]
  },
  {
    "id": "tech_87",
    "eng": "Compilation",
    "type": "noun",
    "ipa": "/ˌkɒm.pɪˈleɪ.ʃən/",
    "viet": "Quá trình biên dịch mã nguồn",
    "example": "The compilation failed because of a syntax error in your script.",
    "distractors": ["Giải mã", "Chạy chương trình", "Phân tích thiết kế"]
  },
  {
    "id": "tech_88",
    "eng": "Encapsulation",
    "type": "noun",
    "ipa": "/ɪnˌkæp.səˈleɪ.ʃən/",
    "viet": "Tính đóng gói dữ liệu an toàn",
    "example": "Good encapsulation helps avoid buggy, side-effect-prone scripts.",
    "distractors": ["Tính kế thừa", "Tính đa hình", "Tính trìu tượng"]
  },
  {
    "id": "tech_89",
    "eng": "Attribute",
    "type": "noun",
    "ipa": "/ˈæt.rɪ.bjuːt/",
    "viet": "Thuộc tính đại diện dữ liệu",
    "example": "Each user object has a username and email attribute.",
    "distractors": ["Hàm xử lý", "Kiểu dữ liệu", "Cú pháp"]
  },
  {
    "id": "tech_90",
    "eng": "Namespace",
    "type": "noun",
    "ipa": "/ˈneɪm.speɪs/",
    "viet": "Không gian tên quản lý danh tính",
    "example": "Declare a namespace to organize helper utilities cleanly.",
    "distractors": ["Đường dẫn tệp", "Máy chủ web", "Bộ nhớ cục bộ"]
  },
  {
    "id": "tech_91",
    "eng": "Refactor",
    "type": "verb",
    "ipa": "/riːˈfæk.tər/",
    "viet": "Cải tiến cấu trúc mã nguồn",
    "example": "Refactoring this module makes it easier to extend with new features.",
    "distractors": ["Thêm tính năng", "Xóa hoàn toàn", "Chạy thử"]
  },
  {
    "id": "tech_92",
    "eng": "Algorithm",
    "type": "noun",
    "ipa": "/ˈæl.ɡə.rɪ.ðəm/",
    "viet": "Thuật toán xử lý vấn đề",
    "example": "Sorting algorithms are a fundamental topic in computer science.",
    "distractors": ["Giao diện", "Lỗi cú pháp", "Biến số"]
  },
  {
    "id": "tech_93",
    "eng": "Array",
    "type": "noun",
    "ipa": "/əˈreɪ/",
    "viet": "Mảng (danh sách các phần tử liên tiếp nhau)",
    "example": "An array index starts from zero in almost all languages.",
    "distractors": ["Đối tượng", "Chuỗi chữ", "Hằng số"]
  },
  {
    "id": "tech_94",
    "eng": "Variable",
    "type": "noun",
    "ipa": "/ˈveə.ri.ə.bəl/",
    "viet": "Biến số chứa dữ liệu động",
    "example": "Change the variable value dynamically inside the loop.",
    "distractors": ["Hằng số", "Kiểu đối tượng", "Tên hàm"]
  },
  {
    "id": "tech_95",
    "eng": "Function",
    "type": "noun",
    "ipa": "/ˈfʌŋk.ʃən/",
    "viet": "Hàm (khối mã thực hiện một nhiệm vụ cụ thể)",
    "example": "Each function should ideally perform a single logical task.",
    "distractors": ["Biến số", "Cú pháp", "Giao diện"]
  },
  {
    "id": "tech_96",
    "eng": "Debug",
    "type": "verb",
    "ipa": "/diːˈbʌɡ/",
    "viet": "Rà soát lỗi hệ thống",
    "example": "The debugger helps you pause execution and inspect variables.",
    "distractors": ["Viết code", "Triển khai code", "Biên dịch code"]
  },
  {
    "id": "tech_97",
    "eng": "Inheritance",
    "type": "noun",
    "ipa": "/ɪnˈher.ɪ.təns/",
    "viet": "Tính kế thừa thuộc tính và hành vi",
    "example": "Inheritance establishes an 'is-a' relationship between classes.",
    "distractors": ["Tính đóng gói", "Tính đa hình", "Tính trừu tượng"]
  },
  {
    "id": "tech_98",
    "eng": "Library",
    "type": "noun",
    "ipa": "/ˈlaɪ.brər.i/",
    "viet": "Thư viện chứa các đoạn mã dùng sẵn",
    "example": "React is an extremely popular client-side JavaScript library.",
    "distractors": ["Hệ quản trị", "Hệ điều hành", "Biên dịch viên"]
  },
  {
    "id": "tech_99",
    "eng": "Thread",
    "type": "noun",
    "ipa": "/θred/",
    "viet": "Luồng xử lý (đơn vị chạy nhỏ nhất của CPU)",
    "example": "Multi-threading allows program execution on parallel CPUs.",
    "distractors": ["Tiến trình cha", "Mảng dữ liệu", "Hàm khởi tạo"]
  },
  {
    "id": "tech_100",
    "eng": "API",
    "type": "noun",
    "ipa": "/ˌeɪ.piːˈaɪ/",
    "viet": "Giao diện lập trình ứng dụng (cho các app giao tiếp với nhau)",
    "example": "The app fetches secure vocabulary data using our server-side API.",
    "distractors": ["Cơ sở dữ liệu", "Giao diện HTML", "Hệ điều hành"]
  },
  {
    "id": "tech_261",
    "eng": "Polymorphism",
    "type": "noun",
    "ipa": "/ˌpɒl.iˈmɔː.fɪ.zəm/",
    "viet": "Tính đa hình (khả năng một đối tượng có thể thực thi theo nhiều cách)",
    "example": "Polymorphism lets us call the 'Attack' method differently for Errol and Kaine.",
    "distractors": ["Tính đóng gói", "Tính kế thừa", "Sự khởi tạo"]
  },
  {
    "id": "tech_262",
    "eng": "Encapsulation",
    "type": "noun",
    "ipa": "/ɪnˌkæp.sjəˈleɪ.ʃən/",
    "viet": "Tính đóng gói (gom nhóm dữ liệu và hạn chế truy cập trực tiếp từ bên ngoài)",
    "example": "Using private variables with public properties is a key part of encapsulation.",
    "distractors": ["Sự kế thừa", "Sự giải mã", "Sự biên dịch"]
  },
  {
    "id": "tech_263",
    "eng": "Abstraction",
    "type": "noun",
    "ipa": "/æbˈstræk.ʃən/",
    "viet": "Tính trừu tượng (tập trung vào tính năng cốt lõi, ẩn chi tiết triển khai)",
    "example": "Abstraction helps us design a general 'Vehicle' class without choosing the engine type yet.",
    "distractors": ["Sự cụ thể hóa", "Sự cài đặt", "Sự lặp lại"]
  },
  {
    "id": "tech_264",
    "eng": "Delegate",
    "type": "noun/verb",
    "ipa": "/ˈdel.ɪ.ɡət/",
    "viet": "Con trỏ hàm (biến chứa tham chiếu đến một hoặc nhiều phương thức) / Ủy quyền",
    "example": "You can use a delegate to trigger a custom event when a player takes damage.",
    "distractors": ["Kiểu dữ liệu số", "Cú pháp vòng lặp", "Mảng một chiều"]
  },
  {
    "id": "tech_265",
    "eng": "Event",
    "type": "noun",
    "ipa": "/ɪˈvent/",
    "viet": "Sự kiện (tín hiệu gửi đi khi có một hành động cụ thể xảy ra trong game)",
    "example": "The 'OnHeroDeath' event is triggered when Kaine's health drops to zero.",
    "distractors": ["Hàm khởi tạo", "Biến cục bộ", "Cú pháp biên dịch"]
  },
  {
    "id": "tech_266",
    "eng": "Garbage",
    "type": "noun",
    "ipa": "/ˈɡɑː.bɪdʒ/",
    "viet": "Bộ nhớ rác (phần bộ nhớ đã cấp phát nhưng không còn được sử dụng)",
    "example": "Frequent instantiation of small objects will generate a lot of garbage.",
    "distractors": ["Bộ nhớ RAM trống", "Bộ nhớ đệm", "Mã nguồn chính"]
  },
  {
    "id": "tech_267",
    "eng": "Collection",
    "type": "noun",
    "ipa": "/kəˈlek.ʃən/",
    "viet": "Tập hợp, nhóm các đối tượng dữ liệu có cấu trúc (như List, Dictionary)",
    "example": "We can store all active active mobs in a generic List collection.",
    "distractors": ["Một biến đơn", "Kiểu số nguyên", "Hàm rỗng"]
  },
  {
    "id": "tech_268",
    "eng": "Profiler",
    "type": "noun",
    "ipa": "/ˈprəʊ.faɪ.lər/",
    "viet": "Bộ đo hiệu năng (công cụ theo dõi mức độ ngốn CPU, RAM của ứng dụng)",
    "example": "Open the Unity Profiler to find out why the frame rate is dropping on 8GB RAM.",
    "distractors": ["Trình chỉnh sửa code", "Trình duyệt web", "Bảng điều khiển"]
  },
  {
    "id": "tech_269",
    "eng": "Serialized",
    "type": "adjective",
    "ipa": "/ˈsɪə.ri.ə.laɪzd/",
    "viet": "Đã được tuần tự hóa (được chuyển đổi để có thể lưu trữ hoặc truyền đi)",
    "example": "The player's inventory data must be serialized before writing to a JSON file.",
    "distractors": ["Đã bị mã hóa", "Đã bị xóa bỏ", "Không đồng bộ"]
  },
  {
    "id": "tech_270",
    "eng": "Rigidbody",
    "type": "noun",
    "ipa": "/ˈrɪdʒ.ɪd.ˌbɒd.i/",
    "viet": "Thành phần vật lý vật thể rắn (điều khiển trọng lực, lực đẩy trong Unity)",
    "example": "Add a Rigidbody component to the custom block to make it fall naturally.",
    "distractors": ["Vân bề mặt", "Đoạn nhạc nền", "Hệ thống hạt"]
  },
  {
    "id": "tech_271",
    "eng": "Collider",
    "type": "noun",
    "ipa": "/kəˈlaɪ.dər/",
    "viet": "Thành phần tạo vùng va chạm ảo bao quanh đối tượng",
    "example": "The hero needs a Box Collider to detect when they hit a wall.",
    "distractors": ["Nguồn phát âm", "Trình biên dịch", "Nền đồ họa"]
  },
  {
    "id": "tech_272",
    "eng": "Trigger",
    "type": "noun/verb",
    "ipa": "/ˈtrɪɡ.ər/",
    "viet": "Vùng va chạm dạng cảm biến (không cản vật thể đi qua nhưng nhận biết va chạm)",
    "example": "Set the collider to be a trigger so the character can walk through the gate.",
    "distractors": ["Vật cản cứng", "Nút bấm thoát", "Cửa sổ gỡ lỗi"]
  },
  {
    "id": "tech_273",
    "eng": "Prefab",
    "type": "noun",
    "ipa": "/ˈpriː.fæb/",
    "viet": "Đối tượng mẫu được thiết kế sẵn để tái sử dụng nhiều lần trong Unity",
    "example": "Drag the monster model into the folder to create a reusable Prefab.",
    "distractors": ["Tập tin mã nguồn", "Cài đặt dự án", "Bản vẽ phác thảo"]
  },
  {
    "id": "tech_274",
    "eng": "Vector",
    "type": "noun",
    "ipa": "/ˈvek.tər/",
    "viet": "Véc-tơ (kiểu dữ liệu biểu diễn hướng và độ lớn hoặc tọa độ không gian 2D/3D)",
    "example": "Use a Vector3 variable to store the exact spawn position of the item.",
    "distractors": ["Kiểu chữ chuỗi", "Hằng số logic", "Hàm không trả về"]
  },
  {
    "id": "tech_275",
    "eng": "Quaternion",
    "type": "noun",
    "ipa": "/kwəˈtɜː.ni.ən/",
    "viet": "Hệ toán bốn chiều (kiểu dữ liệu dùng để biểu diễn phép xoay góc trong 3D)",
    "example": "Unity uses Quaternion instead of Euler angles to represent rotations.",
    "distractors": ["Tọa độ vị trí", "Tỉ lệ kích thước", "Hệ số ma sát"]
  },
  {
    "id": "tech_276",
    "eng": "Compile",
    "type": "verb",
    "ipa": "/kəmˈpaɪl/",
    "viet": "Biên dịch (chuyển đổi mã nguồn của lập trình viên sang ngôn ngữ máy)",
    "example": "You must compile the updated C# scripts before playing the game test.",
    "distractors": ["Chạy ứng dụng", "Gỡ lỗi dòng", "Xóa tệp tin"]
  },
  {
    "id": "tech_277",
    "eng": "Syntax",
    "type": "noun",
    "ipa": "/ˈsɪn.tæks/",
    "viet": "Cú pháp, các quy tắc ngữ pháp của ngôn ngữ lập trình",
    "example": "A syntax error will prevent your script from compiling successfully.",
    "distractors": ["Logic thuật toán", "Tài nguyên đồ họa", "Tập tin cấu hình"]
  },
  {
    "id": "tech_278",
    "eng": "Thread",
    "type": "noun",
    "ipa": "/θred/",
    "viet": "Luồng xử lý (chuỗi các câu lệnh được CPU thực thi tuần tự)",
    "example": "Running heavy calculations on a separate thread avoids freezing the game UI.",
    "distractors": ["Mảng dữ liệu", "Hàm khởi tạo", "Vùng lưu tạm"]
  },
  {
    "id": "tech_279",
    "eng": "Debugger",
    "type": "noun",
    "ipa": "/ˌdiːˈbʌɡ.ər/",
    "viet": "Trình gỡ lỗi (công cụ giúp chạy từng dòng code để tìm và sửa lỗi)",
    "example": "The debugger in VS Code is extremely helpful for tracking variable values.",
    "distractors": ["Trình biên dịch", "Phần mềm diệt virus", "Trình thiết kế 3D"]
  },
  {
    "id": "tech_280",
    "eng": "Dictionary",
    "type": "noun",
    "ipa": "/ˈdɪk.ʃən.ər.i/",
    "viet": "Bảng tra cứu, từ điển dữ liệu (tập hợp các cặp Khóa - Giá trị)",
    "example": "Use a Dictionary to map item IDs to their corresponding prefab templates.",
    "distractors": ["Mảng một chiều", "Hàm trả về thực thể", "Biến logic"]
  }
];
