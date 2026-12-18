"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerMap, Category } from "@/lib/types";
import { buildView, parseImport } from "@/lib/quiz";
import defaultData from "@/data/java-quizzes.json";
import Header from "./Header";
import QuestionPanel from "./QuestionPanel";
import Navigator from "./Navigator";

const K = {
  theme: "quiz:theme",
  custom: "quiz:custom",
  answers: "quiz:answers",
  seeds: "quiz:seeds",
  active: "quiz:active",
  index: "quiz:index",
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export default function QuizApp() {
  const base = defaultData as Category[];
  const [custom, setCustom] = useState<Category[]>([]);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [seeds, setSeeds] = useState<Record<string, number>>({});
  const [activeId, setActiveId] = useState<string>(base[0].categoryId);
  const [indexes, setIndexes] = useState<Record<string, number>>({});
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  // Đọc localStorage sau khi mount (tránh lệch hydration)
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const c = load<Category[]>(K.custom, []);
    setCustom(c);
    setAnswers(load<AnswerMap>(K.answers, {}));
    setSeeds(load<Record<string, number>>(K.seeds, {}));
    setIndexes(load<Record<string, number>>(K.index, {}));
    const saved = load<string>(K.active, "");
    const all = [...base, ...c];
    if (saved && all.some((x) => x.categoryId === saved)) setActiveId(saved);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tự động lưu
  useEffect(() => { if (ready) save(K.answers, answers); }, [answers, ready]);
  useEffect(() => { if (ready) save(K.seeds, seeds); }, [seeds, ready]);
  useEffect(() => { if (ready) save(K.custom, custom); }, [custom, ready]);
  useEffect(() => { if (ready) save(K.active, activeId); }, [activeId, ready]);
  useEffect(() => { if (ready) save(K.index, indexes); }, [indexes, ready]);

  const categories = useMemo(() => {
    // Bộ import trùng categoryId sẽ ghi đè bộ mặc định
    const ids = new Set(custom.map((c) => c.categoryId));
    return [...base.filter((c) => !ids.has(c.categoryId)), ...custom];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [custom]);

  const category = categories.find((c) => c.categoryId === activeId) ?? categories[0];
  const seed = seeds[category.categoryId] ?? 0;
  const view = useMemo(() => buildView(category.questions, seed), [category, seed]);
  const catAnswers = answers[category.categoryId] ?? {};
  const current = Math.min(indexes[category.categoryId] ?? 0, view.length - 1);

  const setCurrent = useCallback(
    (i: number) => {
      setIndexes((prev) => ({
        ...prev,
        [category.categoryId]: Math.max(0, Math.min(i, view.length - 1)),
      }));
    },
    [category.categoryId, view.length]
  );

  const showToast = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  };

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem(K.theme, next ? "dark" : "light"); } catch {}
  };

  const choose = (viewOptionIndex: number) => {
    const q = view[current];
    if (catAnswers[q.id] !== undefined) return; // đã khóa
    const orig = q.origIndexes[viewOptionIndex];
    setAnswers((prev) => ({
      ...prev,
      [category.categoryId]: { ...(prev[category.categoryId] ?? {}), [q.id]: orig },
    }));
  };

  const shuffle = () => {
    setSeeds((s) => ({ ...s, [category.categoryId]: Math.floor(Math.random() * 2 ** 31) + 1 }));
    setCurrent(0);
  };
  const unshuffle = () => setSeeds((s) => ({ ...s, [category.categoryId]: 0 }));

  const restart = () => {
    if (!window.confirm("Xóa toàn bộ tiến độ của chuyên đề này và làm lại?")) return;
    setAnswers((a) => ({ ...a, [category.categoryId]: {} }));
    setCurrent(0);
  };

  const importFile = async (file: File) => {
    try {
      const parsed = parseImport(JSON.parse(await file.text()), file.name);
      setCustom((prev) => {
        const ids = new Set(parsed.map((p) => p.categoryId));
        return [...prev.filter((c) => !ids.has(c.categoryId)), ...parsed];
      });
      setActiveId(parsed[0].categoryId);
      const n = parsed.reduce((s, c) => s + c.questions.length, 0);
      showToast("ok", `Đã nạp ${parsed.length} chuyên đề, ${n} câu hỏi.`);
    } catch (e) {
      showToast("err", e instanceof SyntaxError ? "File không phải JSON hợp lệ." : (e as Error).message);
    }
  };

  // Phím tắt ← →
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") setCurrent(current + 1);
      if (e.key === "ArrowLeft") setCurrent(current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, setCurrent]);

  const stats = useMemo(() => {
    let correct = 0, wrong = 0;
    for (const q of view) {
      const a = catAnswers[q.id];
      if (a === undefined) continue;
      if (a === q.origIndexes[q.correctAnswer]) correct++;
      else wrong++;
    }
    return { correct, wrong, left: view.length - correct - wrong };
  }, [view, catAnswers]);

  if (!ready) return <div className="min-h-screen" />;

  const q = view[current];
  const picked = catAnswers[q.id];
  // đổi đáp án đã chọn (theo index gốc) sang vị trí đang hiển thị
  const selectedView = picked === undefined ? null : q.origIndexes.indexOf(picked);

  return (
    <div className="min-h-screen">
      <Header
        categories={categories}
        activeId={category.categoryId}
        onSelect={setActiveId}
        dark={dark}
        onToggleDark={toggleDark}
        shuffled={seed !== 0}
        onShuffle={shuffle}
        onUnshuffle={unshuffle}
        onRestart={restart}
        onImport={importFile}
      />

      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-20 z-50 max-w-sm rounded-lg px-4 py-3 text-sm shadow-lg ${
            toast.type === "ok" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
          }`}
        >
          {toast.msg}
        </div>
      )}

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[7fr_3fr]">
        <QuestionPanel
          categoryName={category.categoryName}
          index={current}
          total={view.length}
          question={q}
          selected={selectedView}
          onChoose={choose}
          onPrev={() => setCurrent(current - 1)}
          onNext={() => setCurrent(current + 1)}
        />
        <Navigator
          view={view}
          answers={catAnswers}
          current={current}
          stats={stats}
          onJump={setCurrent}
        />
      </main>
    </div>
  );
}
