"use client";

import { useRef } from "react";
import { Moon, Sun, Upload, Shuffle, RotateCcw, ListOrdered } from "lucide-react";
import type { Category } from "@/lib/types";

interface Props {
  categories: Category[];
  activeId: string;
  onSelect: (id: string) => void;
  dark: boolean;
  onToggleDark: () => void;
  shuffled: boolean;
  onShuffle: () => void;
  onUnshuffle: () => void;
  onRestart: () => void;
  onImport: (file: File) => void;
}

const btn =
  "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";

export default function Header(p: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3">
        <h1 className="mr-2 text-lg font-bold tracking-tight">Quiz App</h1>

        <select
          aria-label="Chọn chuyên đề"
          value={p.activeId}
          onChange={(e) => p.onSelect(e.target.value)}
          className="min-w-0 max-w-full flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 sm:max-w-xs sm:flex-none"
        >
          {p.categories.map((c) => (
            <option key={c.categoryId} value={c.categoryId}>
              {c.categoryName} ({c.questions.length})
            </option>
          ))}
        </select>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            onClick={p.shuffled ? p.onUnshuffle : p.onShuffle}
            className={`${btn} ${p.shuffled ? "!border-indigo-500 !bg-indigo-50 !text-indigo-700 dark:!bg-indigo-950 dark:!text-indigo-300" : ""}`}
            title={p.shuffled ? "Đang đảo – bấm để về thứ tự gốc" : "Đảo thứ tự câu hỏi và đáp án"}
          >
            {p.shuffled ? <ListOrdered size={16} /> : <Shuffle size={16} />}
            <span className="hidden sm:inline">{p.shuffled ? "Thứ tự gốc" : "Đảo đề"}</span>
          </button>
          {p.shuffled && (
            <button onClick={p.onShuffle} className={btn} title="Đảo lại lần nữa">
              <Shuffle size={16} />
              <span className="hidden sm:inline">Đảo lại</span>
            </button>
          )}
          <button onClick={p.onRestart} className={btn}>
            <RotateCcw size={16} />
            <span className="hidden sm:inline">Làm lại chuyên đề</span>
          </button>
          <button onClick={() => fileRef.current?.click()} className={btn}>
            <Upload size={16} />
            <span className="hidden sm:inline">Import JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) p.onImport(f);
              e.target.value = "";
            }}
          />
          <button onClick={p.onToggleDark} className={btn} aria-label="Bật/tắt chế độ nền tối">
            {p.dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
