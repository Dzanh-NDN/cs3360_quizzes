# Quiz Web App (Next.js App Router + TypeScript + Tailwind)

## Cài đặt & chạy

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # chạy bản production
```

Thư viện: `next`, `react`, `lucide-react`, `tailwindcss@3`, `typescript`.

## Nếu copy vào dự án Next.js có sẵn

```bash
npm i lucide-react
npm i -D tailwindcss@3 postcss autoprefixer
```

Copy các thư mục `app/`, `components/`, `lib/`, `data/` và file `tailwind.config.ts`
(bắt buộc có `darkMode: "class"`). Alias `@/*` phải trỏ về thư mục gốc trong `tsconfig.json`.

## Cấu trúc

```
quiz-app/
├─ app/
│  ├─ layout.tsx          # script đặt theme trước khi render (không nháy trắng)
│  ├─ page.tsx
│  └─ globals.css
├─ components/
│  ├─ QuizApp.tsx         # state chính: đáp án, shuffle, import, localStorage, phím tắt
│  ├─ Header.tsx          # chọn chuyên đề, dark mode, import, đảo đề, làm lại
│  ├─ QuestionPanel.tsx   # cột trái 70%: câu hỏi, đáp án, feedback, giải thích
│  └─ Navigator.tsx       # cột phải 30%: lưới câu hỏi, chú thích, thống kê
├─ lib/
│  ├─ types.ts
│  └─ quiz.ts             # shuffle có seed, tính lại correctAnswer, validate import
└─ data/
   ├─ java-quizzes.json   # 12 bộ đề Java (262 câu) – đang là dữ liệu mặc định
   └─ sample-quiz.json    # file mẫu đúng định dạng đặc tả, dùng để thử Import
```

## Định dạng dữ liệu

```json
[
  {
    "categoryId": "cat-1",
    "categoryName": "Chuyên đề 1",
    "questions": [
      { "id": 1, "question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": 0, "explanation": "..." }
    ]
  }
]
```

Nút **Import JSON** cũng nhận trực tiếp định dạng dạng `[{ title, question, options: [{ text, selected }] }]`
(option có `selected: true` là đáp án đúng; câu tự luận không có options sẽ bị bỏ qua).

## Cách hoạt động của các phần quan trọng

- **Shuffle**: dùng seed. `buildView()` xáo câu hỏi và đáp án rồi tính lại `correctAnswer` theo vị trí mới.
  Seed lưu trong localStorage nên F5 vẫn giữ nguyên thứ tự đã đảo.
- **Lưu tiến độ**: đáp án lưu theo `categoryId` → `question.id` → *index trong options gốc*,
  nên đảo đề xong tiến độ vẫn đúng. Khóa localStorage: `quiz:answers`, `quiz:seeds`, `quiz:index`, `quiz:custom`, `quiz:theme`.
- **Đổi bộ đề mặc định**: sửa import `@/data/java-quizzes.json` trong `components/QuizApp.tsx`.

## Deploy lên GitHub Pages (GitHub Actions)

1. Tạo repo trên GitHub rồi push code lên nhánh `main`:
   ```bash
   git init && git add . && git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```
2. Vào **Settings → Pages → Build and deployment → Source** chọn **GitHub Actions**.
3. Mỗi lần push lên `main`, workflow `.github/workflows/deploy.yml` sẽ tự build và deploy.
   Site có địa chỉ `https://<user>.github.io/<repo>/`.

Ghi chú: app là site tĩnh (`output: "export"`), dữ liệu và tiến độ nằm ở trình duyệt (localStorage).
Nếu repo tên `<user>.github.io` hoặc dùng custom domain, xóa biến `BASE_PATH` trong workflow.
