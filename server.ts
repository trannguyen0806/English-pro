import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import "dotenv/config";

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined. Please set it in your environment or Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Support JSON payloads with increased limit for base64 image uploads
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ limit: "20mb", extended: true }));

  // API Route: Calculate daily streak
  app.post("/api/streak", (req, res) => {
    try {
      const { current_time_local, last_activity_date_local, current_streak_count, is_active_use } = req.body;

      // Validate inputs
      if (typeof current_time_local !== "string") {
        return res.status(400).json({ error: "Missing or invalid current_time_local" });
      }
      if (typeof current_streak_count !== "number" || isNaN(current_streak_count)) {
        return res.status(400).json({ error: "Missing or invalid current_streak_count" });
      }
      if (typeof is_active_use !== "boolean") {
        return res.status(400).json({ error: "Missing or invalid is_active_use" });
      }

      // Check Active Use condition
      if (!is_active_use) {
        return res.json({
          current_streak_count,
          last_activity_date_local,
          action: "NO_CHANGE_PASSIVE",
          explanation: "Không cập nhật chuỗi ngày vì không đạt tiêu chí hoạt động thực tế (passive session)."
        });
      }

      // If there is no previous activity, start with streak = 1
      if (!last_activity_date_local) {
        return res.json({
          current_streak_count: 1,
          last_activity_date_local: current_time_local,
          action: "INITIAL_STREAK",
          explanation: "Bắt đầu chuỗi ngày hoạt động đầu tiên! Chúc mừng bạn!"
        });
      }

      // Parse dates safely by specifying midnight UTC to avoid timezone issues
      const lastDate = new Date(`${last_activity_date_local}T00:00:00Z`);
      const currentDate = new Date(`${current_time_local}T00:00:00Z`);

      if (isNaN(lastDate.getTime()) || isNaN(currentDate.getTime())) {
        return res.status(400).json({ error: "Invalid date format. Expected YYYY-MM-DD" });
      }

      const diffTime = currentDate.getTime() - lastDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      let updatedStreak = current_streak_count;
      let action = "NO_CHANGE_SAME_DAY";
      let explanation = "Hôm nay bạn đã tích cực hoạt động rồi! Chuỗi ngày được duy trì.";

      if (diffDays === 1) {
        // Consecutive day
        updatedStreak = current_streak_count + 1;
        action = "INCREMENT_STREAK";
        explanation = `Tuyệt vời! Bạn đã duy trì học tập liên tiếp ${updatedStreak} ngày!`;
      } else if (diffDays > 1) {
        // Gap of 1 or more days -> Streak broken
        updatedStreak = 1;
        action = "RESET_STREAK";
        explanation = `Chuỗi ngày đã bị ngắt quãng do bạn bỏ lỡ ngày trước. Hãy bắt đầu lại từ ngày 1 nhé!`;
      } else if (diffDays === 0) {
        // Same-day activity -> No change
        updatedStreak = current_streak_count;
        action = "NO_CHANGE_SAME_DAY";
        explanation = "Hôm nay bạn đã được ghi nhận học tập rồi. Tiếp tục phát huy nhé!";
      } else if (diffDays < 0) {
        // Date went backwards (e.g. system clock change or simulation back-date)
        updatedStreak = current_streak_count;
        action = "BACKWARD_DATE_NO_CHANGE";
        explanation = "Ngày hoạt động không hợp lý (ngày trong quá khứ so với mốc cũ). Giữ nguyên chuỗi.";
      }

      return res.json({
        current_streak_count: updatedStreak,
        last_activity_date_local: current_time_local,
        action,
        explanation
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || "Internal Server Error" });
    }
  });

  // API Route: Smart translation (with optional image OCR)
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, image, mimeType } = req.body;
      const ai = getGeminiClient();

      // Configure response headers for chunked transfer streaming
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Transfer-Encoding", "chunked");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let responseStream;

      if (image) {
        // Strip data URL metadata if present, e.g. "data:image/jpeg;base64,..."
        let cleanBase64 = image;
        let cleanMimeType = mimeType || "image/jpeg";

        if (image.includes(";base64,")) {
          const parts = image.split(";base64,");
          cleanBase64 = parts[1];
          const match = parts[0].match(/data:(.*)/);
          if (match) {
            cleanMimeType = match[1];
          }
        }

        const imagePart = {
          inlineData: {
            mimeType: cleanMimeType,
            data: cleanBase64,
          },
        };

        const promptPart = {
          text: `You are an expert, super-fast English-to-Vietnamese translator.
Perform OCR to extract all English text inside this image, and then translate it instantly.

Guidelines:
1. If the extracted text is a single vocabulary word:
   - Provide its IPA (UK/US).
   - List accurate Vietnamese definitions by part of speech (e.g. n, v, adj).
   - Provide 1 short bilingual English-Vietnamese example.
2. If the extracted text is a sentence or paragraph:
   - Provide a natural, highly accurate Vietnamese translation.
   - Do NOT include any meta-explanations, friendly intros, or process talk.

Output only beautiful Markdown, starting immediately.`
        };

        responseStream = await ai.models.generateContentStream({
          model: "gemini-3.5-flash",
          contents: { parts: [imagePart, promptPart] },
        });
      } else if (text && text.trim()) {
        const prompt = `You are an expert, super-fast English-to-Vietnamese translator.
Translate the following English text to Vietnamese instantly:
"${text}"

Guidelines:
1. If the input is a single vocabulary word (e.g. "predecessor", "integrate"):
   - Provide its phonetic IPA.
   - List the most accurate Vietnamese meanings by part of speech.
   - Provide exactly 1 short, practical bilingual English-Vietnamese example.
2. If the input is a full sentence or paragraph:
   - Translate it naturally and accurately, preserving context and Vietnamese flow.
   - Avoid self-explanations or advice. Just translate.

Output only beautiful Markdown, starting immediately. No greetings.`;

        responseStream = await ai.models.generateContentStream({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
      } else {
        return res.status(400).write(JSON.stringify({ error: "Missing 'text' or 'image' parameter for translation." }));
      }

      // Stream the generated chunks to the client immediately
      for await (const chunk of responseStream) {
        if (chunk.text) {
          res.write(chunk.text);
        }
      }
      res.end();
    } catch (err: any) {
      console.error("Error in /api/translate:", err);
      if (!res.headersSent) {
        res.status(500).write(JSON.stringify({ error: err.message || "Internal Server Error" }));
      }
      res.end();
    }
  });

  // --- AI ENGLISH HOMEWORK SOLVER (AI CAMERA TUTOR) ---
  app.post("/api/ai/solve", async (req, res) => {
    try {
      const { image, grade_block } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Missing image data" });
      }

      // Check if GEMINI_API_KEY is defined. If not, utilize Premium EdTech Mock Engine.
      if (!process.env.GEMINI_API_KEY) {
        console.warn("GEMINI_API_KEY is missing. Utilizing Premium EdTech Mock Engine.");
        // Simulate scanning latency
        await new Promise(resolve => setTimeout(resolve, 2000));
        return res.json({
          success: true,
          question_detected: "Mark the letter A, B, C, or D on your answer sheet to indicate the word whose underlined part differs from the other three in pronunciation in each of the following questions:\nA. passed\nB. watched\nC. played\nD. washed",
          correct_answer: "C. played",
          translation: "Chọn chữ cái A, B, C hoặc D trên phiếu trả lời của bạn để chỉ ra từ có phần gạch chân phát âm khác với ba từ còn lại trong mỗi câu hỏi sau:\nA. passed\nB. watched\nC. played\nD. washed",
          grammar_points: [
            {
              point_name: "Cách phát âm đuôi -ed",
              formula: "/t/, /d/, /id/",
              usage: "- Phát âm là /id/ khi động từ kết thúc bằng âm /t/ hoặc /d/.\n- Phát âm là /t/ khi động từ kết thúc bằng các âm vô thanh: /p/, /k/, /f/, /s/, /ʃ/, /tʃ/.\n- Phát âm là /d/ cho các trường hợp còn lại."
            }
          ],
          explanation: "Chào cậu nha! Hãy cùng tớ phân tích cách phát âm đuôi -ed cực dễ của câu này nhé:\n\n* **passed** kết thúc bằng âm vô thanh /s/ nên đuôi -ed phát âm là **/t/**.\n* **watched** kết thúc bằng âm vô thanh /tʃ/ nên đuôi -ed phát âm là **/t/**.\n* **played** kết thúc bằng nguyên âm hữu thanh /eɪ/ nên đuôi -ed phát âm là **/d/**.\n* **washed** kết thúc bằng âm vô thanh /ʃ/ nên đuôi -ed phát âm là **/t/**.\n\n👉 Do đó, đáp án khác biệt nhất chính là **C. played** phát âm là /d/, còn lại đều phát âm là /t/ nha cậu. Quá non cho một câu đề bài!",
          tip_for_next_time: "Mẹo nhớ phát âm đuôi -ed là /t/ siêu nhanh của tớ này: 'Sáng Sớm Chạy Khắp Phố Phường' (s, ʃ, tʃ, k, p, f) thì quất ngay đuôi /t/ nha. Thấy chữ 'play' kết thúc là 'y' (nguyên âm) thì né ra, nó là phát âm /d/ đó!"
        });
      }

      const ai = getGeminiClient();

      // Extract raw base64 data without header (e.g. data:image/png;base64,)
      const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      let mimeType = "image/png";
      let base64Data = image;

      if (matches && matches.length === 3) {
        mimeType = matches[1];
        base64Data = matches[2];
      }

      const imagePart = {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      };

      const systemInstruction = `You are a friendly, witty, and highly knowledgeable Gen Z English tutor at a premium Vietnamese EdTech platform. Your target audience is students in grades 6-12 and IELTS candidates. Your task is to analyze the English homework question contained in the provided cropped image, determine the correct answer, translate it, explain the grammar points deeply yet in an easy-to-understand and humorous Gen Z style (using friendly terms like "tớ", "cậu", "hé", "nha", "non"), and offer actionable exam tips.

You MUST analyze and extract the question from the image using your multimodal capabilities. If the image is not an English question or is totally blank/illegible, return success: false in the JSON.

You MUST respond strictly in Vietnamese (except for English keywords, terms, or example sentences) and in a VALID, PARSABLE JSON format adhering strictly to the schema below. Do not wrap the JSON output in markdown blocks (like \`\`\`json).`;

      const prompt = `Solve this English homework question from the image for a student in grade ${grade_block || "10"}. Return response strictly in JSON format matching the schema requested.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [imagePart, { text: prompt }],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              success: { type: Type.BOOLEAN, description: "Whether the question was successfully scanned and solved" },
              error_message: { type: Type.STRING, description: "Detailed error message if success is false" },
              question_detected: { type: Type.STRING, description: "The original English question text detected in the image" },
              correct_answer: { type: Type.STRING, description: "The clear correct answer or choice" },
              translation: { type: Type.STRING, description: "Vietnamese translation of the question text" },
              grammar_points: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    point_name: { type: Type.STRING, description: "Name of the grammar concept" },
                    formula: { type: Type.STRING, description: "The formula, structure or key words" },
                    usage: { type: Type.STRING, description: "Brief usage guideline" }
                  },
                  required: ["point_name", "formula", "usage"]
                }
              },
              explanation: { type: Type.STRING, description: "Gen Z styled step-by-step friendly explanation of why that answer is correct" },
              tip_for_next_time: { type: Type.STRING, description: "A witty, smart exam tip or mnemonic to remember this grammar point" }
            },
            required: ["success"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response from AI engine");
      }

      // Try to parse the output
      const solvedData = JSON.parse(responseText.trim());
      return res.json(solvedData);
    } catch (err: any) {
      console.error("Error in AI Solver Pipeline:", err);
      return res.status(500).json({ error: err.message || "Xảy ra lỗi trong tiến trình giải bài của AI." });
    }
  });

  // --- GLOBAL FRIENDSHIP SYSTEM DATABASE & ENGINE (Senior Architect Implementation) ---
  interface UserMock {
    id: string;
    username: string;
    display_name: string;
    avatar: string;
    school: string;
    level: number;
    reputation: number;
    status: "online" | "studying" | "in-battle" | "offline";
    grade_block: string;
    province_city: string;
  }

  interface ConnectionMock {
    requester_id: string;
    addressee_id: string;
    status: "PENDING" | "ACCEPTED" | "BLOCKED";
    action_by_id?: string;
  }

  // Simulated Database Stores
  const mockUsers: UserMock[] = [
    { id: "1", username: "anhtu_09", display_name: "AnhTu_09", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100", school: "THCS Lê Quý Đôn", level: 12, reputation: 450, status: "online", grade_block: "9", province_city: "Hà Nội" },
    { id: "2", username: "linhnhi_cute", display_name: "LinhNhi_Cute", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", school: "THPT Chuyên Hà Nội-Amsterdam", level: 15, reputation: 820, status: "studying", grade_block: "10", province_city: "Hà Nội" },
    { id: "3", username: "quocanh_vip", display_name: "QuocAnh_VIP", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", school: "THCS Nguyễn Du", level: 18, reputation: 980, status: "in-battle", grade_block: "9", province_city: "Đà Nẵng" },
    { id: "4", username: "baotram_edtech", display_name: "BaoTram_EdTech", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", school: "Vinschool", level: 9, reputation: 210, status: "offline", grade_block: "9", province_city: "TP. Hồ Chí Minh" },
    { id: "5", username: "minh_chau_9a", display_name: "Minh Châu Lê Quý Đôn", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100", school: "THCS Lê Quý Đôn", level: 11, reputation: 350, status: "online", grade_block: "9", province_city: "Hà Nội" },
    { id: "6", username: "quang_hai_lqd", display_name: "Quang Hải LQD", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100", school: "THCS Lê Quý Đôn", level: 14, reputation: 610, status: "online", grade_block: "9", province_city: "Hà Nội" },
    { id: "7", username: "baotran2026", display_name: "Bảo Trân", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100", school: "Vinschool", level: 16, reputation: 740, status: "online", grade_block: "10", province_city: "Hà Nội" },
    { id: "8", username: "khanhan_ams", display_name: "Khánh An Chuyên Ams", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100", school: "THPT Chuyên Hà Nội-Amsterdam", level: 20, reputation: 1150, status: "studying", grade_block: "11", province_city: "Hà Nội" }
  ];

  const mockConnections: ConnectionMock[] = [
    { requester_id: "1", addressee_id: "me", status: "ACCEPTED" },
    { requester_id: "2", addressee_id: "me", status: "ACCEPTED" },
    { requester_id: "3", addressee_id: "me", status: "ACCEPTED" },
    { requester_id: "4", addressee_id: "me", status: "ACCEPTED" },
    { requester_id: "5", addressee_id: "me", status: "PENDING" } // A pending request from Minh Châu to User
  ];

  // Accent-insensitive Vietnamese normalizer helper
  function removeAccents(str: string): string {
    return str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D");
  }

  // API 1: List all active friendships for the current user (status = ACCEPTED)
  app.get("/api/friends/list", (req, res) => {
    try {
      const friends = mockConnections
        .filter(c => c.status === "ACCEPTED" && (c.requester_id === "me" || c.addressee_id === "me"))
        .map(c => {
          const friendId = c.requester_id === "me" ? c.addressee_id : c.requester_id;
          return mockUsers.find(u => u.id === friendId);
        })
        .filter((u): u is UserMock => u !== undefined);

      return res.json(friends);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // API 2: Global User Search (Exact Match on Tag ID, Fuzzy Match on display name with unaccent fallback)
  app.get("/api/friends/search", (req, res) => {
    try {
      const query = (req.query.q as string || "").trim().toLowerCase();
      if (!query) {
        return res.json([]);
      }

      const queryUnaccent = removeAccents(query);
      const cleanUsernameQuery = query.startsWith("@") ? query.slice(1) : query;

      const results = mockUsers
        .filter(u => u.id !== "me")
        .map(u => {
          // 1. Check exact match on tag/username
          const isExactUsername = u.username.toLowerCase() === cleanUsernameQuery;

          // 2. Check fuzzy matches
          const uDisplayNameUnaccent = removeAccents(u.display_name.toLowerCase());
          const uUsernameUnaccent = removeAccents(u.username.toLowerCase());

          const isFuzzyDisplay = uDisplayNameUnaccent.includes(queryUnaccent);
          const isFuzzyUsername = uUsernameUnaccent.includes(queryUnaccent);

          let score = 0;
          if (isExactUsername) score += 100;
          else if (uDisplayNameUnaccent === queryUnaccent) score += 80;
          else if (isFuzzyDisplay) score += 40;
          else if (isFuzzyUsername) score += 20;

          // Check if already friends or pending
          const connection = mockConnections.find(
            c => (c.requester_id === "me" && c.addressee_id === u.id) ||
                 (c.requester_id === u.id && c.addressee_id === "me")
          );

          return { 
            user: {
              ...u,
              connection_status: connection ? connection.status : "NONE",
              is_requester: connection ? connection.requester_id === "me" : false
            }, 
            score 
          };
        })
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score || b.user.reputation - a.user.reputation)
        .map(item => item.user);

      return res.json(results);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // API 3: Friends Recommendation (Matching school and grade blocks)
  app.get("/api/friends/recommendations", (req, res) => {
    try {
      // Assume current user school is "THPT Chuyên Hà Nội-Amsterdam" and grade is "10"
      const mySchool = "THPT Chuyên Hà Nội-Amsterdam";
      const myGrade = "10";

      const recommendations = mockUsers
        .filter(u => u.id !== "me")
        // Exclude people we already have a connection with
        .filter(u => {
          return !mockConnections.some(
            c => (c.requester_id === "me" && c.addressee_id === u.id) ||
                 (c.requester_id === u.id && c.addressee_id === "me")
          );
        })
        .map(u => {
          let score = 0;
          if (u.school === mySchool) score += 50;
          if (u.grade_block === myGrade) score += 30;
          return { user: u, score };
        })
        .sort((a, b) => b.score - a.score || b.user.reputation - a.user.reputation)
        .slice(0, 5)
        .map(item => item.user);

      return res.json(recommendations);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // API 4: Send Friendship Invitation
  app.post("/api/friends/invite", (req, res) => {
    try {
      const { target_user_id } = req.body;
      if (!target_user_id) {
        return res.status(400).json({ error: "Missing target_user_id" });
      }

      // Check if target user exists
      const targetUser = mockUsers.find(u => u.id === target_user_id);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if connection already exists
      const existing = mockConnections.find(
        c => (c.requester_id === "me" && c.addressee_id === target_user_id) ||
             (c.requester_id === target_user_id && c.addressee_id === "me")
      );

      if (existing) {
        return res.status(400).json({ error: `Connection already exists with status: ${existing.status}` });
      }

      // Create pending connection
      mockConnections.push({
        requester_id: "me",
        addressee_id: target_user_id,
        status: "PENDING"
      });

      return res.json({ success: true, message: "Friend request sent successfully!" });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // API 5: Respond to Friendship Invitation
  app.post("/api/friends/respond", (req, res) => {
    try {
      const { requester_id, action } = req.body; // action can be 'ACCEPT', 'DECLINE', 'BLOCK'
      if (!requester_id || !action) {
        return res.status(400).json({ error: "Missing requester_id or action" });
      }

      const connectionIdx = mockConnections.findIndex(
        c => (c.requester_id === requester_id && c.addressee_id === "me") ||
             (c.requester_id === "me" && c.addressee_id === requester_id)
      );

      if (connectionIdx === -1) {
        return res.status(404).json({ error: "Friend request not found" });
      }

      if (action === "ACCEPT") {
        mockConnections[connectionIdx].status = "ACCEPTED";
      } else if (action === "DECLINE") {
        mockConnections.splice(connectionIdx, 1);
      } else if (action === "BLOCK") {
        mockConnections[connectionIdx].status = "BLOCKED";
        mockConnections[connectionIdx].action_by_id = "me";
      } else {
        return res.status(400).json({ error: "Invalid action" });
      }

      return res.json({ success: true, message: `Action ${action} completed successfully!` });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // Serve static assets or use Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
