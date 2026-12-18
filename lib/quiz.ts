import type { Category, Question, ViewQuestion } from "./types";

/* ---------- Shuffle có seed (cùng seed => cùng thứ tự, nên F5 vẫn giữ nguyên đề đã đảo) ---------- */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Tạo danh sách câu hỏi để hiển thị.
 * seed = 0  → giữ nguyên thứ tự gốc.
 * seed != 0 → đảo thứ tự câu hỏi VÀ đáp án, đồng thời tính lại correctAnswer.
 */
export function buildView(questions: Question[], seed: number): ViewQuestion[] {
  const rand = mulberry32(seed || 1);
  const qs = seed ? shuffled(questions, rand) : questions;
  return qs.map((q) => {
    const order = q.options.map((_, i) => i);
    const newOrder = seed ? shuffled(order, rand) : order;
    return {
      id: q.id,
      question: q.question,
      explanation: q.explanation,
      options: newOrder.map((i) => q.options[i]),
      origIndexes: newOrder,
      // vị trí mới của đáp án đúng
      correctAnswer: newOrder.indexOf(q.correctAnswer),
    };
  });
}

/* ---------- Validate / chuẩn hoá file import ---------- */

function isQuestion(q: unknown): q is Question {
  if (!q || typeof q !== "object") return false;
  const o = q as Record<string, unknown>;
  return (
    (typeof o.id === "number" || typeof o.id === "string") &&
    typeof o.question === "string" &&
    Array.isArray(o.options) &&
    o.options.length >= 2 &&
    o.options.every((x) => typeof x === "string") &&
    typeof o.correctAnswer === "number" &&
    Number.isInteger(o.correctAnswer) &&
    o.correctAnswer >= 0 &&
    o.correctAnswer < o.options.length
  );
}

/**
 * Nhận JSON đã parse, trả về danh sách Category hợp lệ hoặc ném Error có thông báo tiếng Việt.
 * Hỗ trợ 2 định dạng:
 *  1) Chuẩn của app: [{ categoryId, categoryName, questions: [...] }]
 *  2) Dạng xuất từ web thi: [{ title, question, options: [{ text, selected }] }]
 *     (option có selected:true là đáp án đúng; câu tự luận không có options sẽ bị bỏ qua)
 */
export function parseImport(data: unknown, fileName: string): Category[] {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("File phải là một mảng JSON không rỗng.");
  }

  // Định dạng 1
  if (data.every((c) => c && typeof c === "object" && "questions" in c)) {
    return data.map((c, i) => {
      const cat = c as Record<string, unknown>;
      if (typeof cat.categoryId !== "string" || typeof cat.categoryName !== "string") {
        throw new Error(`Chuyên đề #${i + 1} thiếu categoryId hoặc categoryName.`);
      }
      if (!Array.isArray(cat.questions) || cat.questions.length === 0) {
        throw new Error(`Chuyên đề "${cat.categoryName}" không có câu hỏi.`);
      }
      cat.questions.forEach((q, j) => {
        if (!isQuestion(q)) {
          throw new Error(
            `Câu #${j + 1} trong "${cat.categoryName}" sai định dạng (cần id, question, options ≥ 2, correctAnswer hợp lệ).`
          );
        }
      });
      return {
        categoryId: cat.categoryId,
        categoryName: cat.categoryName,
        questions: (cat.questions as Question[]).map((q) => ({ ...q, id: Number(q.id) })),
      };
    });
  }

  // Định dạng 2
  const questions: Question[] = [];
  data.forEach((raw, i) => {
    const q = raw as { question?: unknown; options?: unknown };
    if (typeof q?.question !== "string" || !Array.isArray(q.options)) {
      throw new Error(`Phần tử #${i + 1} không nhận dạng được định dạng.`);
    }
    const opts = q.options as { text?: unknown; selected?: unknown }[];
    const correct = opts.findIndex((o) => o?.selected === true);
    if (opts.length >= 2 && correct >= 0 && opts.every((o) => typeof o?.text === "string")) {
      questions.push({
        id: i + 1,
        question: q.question.trim(),
        options: opts.map((o) => String(o.text).trim()),
        correctAnswer: correct,
      });
    }
  });
  if (questions.length === 0) throw new Error("Không tìm thấy câu trắc nghiệm hợp lệ nào trong file.");
  const base = fileName.replace(/\.json$/i, "");
  return [{ categoryId: `import-${base}`, categoryName: base.replace(/_/g, " ").trim(), questions }];
}
