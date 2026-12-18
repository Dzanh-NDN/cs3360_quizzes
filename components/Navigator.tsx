"use client";

import type { ViewQuestion } from "@/lib/types";

interface Props {
  view: ViewQuestion[];
  /** answers theo questionId → index GỐC đã chọn */
  answers: Record<string, number>;
  current: number;
  stats: { correct: number; wrong: number; left: number };
  onJump: (i: number) => void;
}

export default function Navigator({ view, answers, current, stats, onJump }: Props) {
  return (
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
      <h3 className="mb-3 font-semibold">Danh sách câu hỏi</h3>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5 xl:grid-cols-6">
        {view.map((q, i) => {
          const a = answers[q.id];
          let color =
            "border border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700";
          if (a !== undefined) {
            color =
              a === q.origIndexes[q.correctAnswer]
                ? "border border-emerald-600 bg-emerald-500 text-white"
                : "border border-red-600 bg-red-500 text-white";
          }
          const ring =
            i === current
              ? "ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900"
              : "";
          return (
            <button
              key={q.id}
              onClick={() => onJump(i)}
              aria-label={`Câu ${i + 1}`}
              aria-current={i === current}
              className={`aspect-square rounded-lg text-sm font-semibold transition ${color} ${ring}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-1.5 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <Legend cls="border border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800" label="Chưa làm" />
        <Legend cls="border-2 border-indigo-500 bg-transparent" label="Đang xem" />
        <Legend cls="bg-emerald-500" label="Làm đúng" />
        <Legend cls="bg-red-500" label="Làm sai" />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat n={stats.correct} label="Đúng" cls="text-emerald-600 dark:text-emerald-400" />
        <Stat n={stats.wrong} label="Sai" cls="text-red-600 dark:text-red-400" />
        <Stat n={stats.left} label="Chưa làm" cls="text-slate-600 dark:text-slate-300" />
      </div>
    </aside>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`inline-block h-4 w-4 rounded ${cls}`} />
      {label}
    </div>
  );
}

function Stat({ n, label, cls }: { n: number; label: string; cls: string }) {
  return (
    <div className="rounded-lg bg-slate-100 py-2 dark:bg-slate-800">
      <div className={`text-xl font-bold ${cls}`}>{n}</div>
      <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}
