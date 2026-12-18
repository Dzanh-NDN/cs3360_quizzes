"use client";

import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Lightbulb } from "lucide-react";
import type { ViewQuestion } from "@/lib/types";

interface Props {
  categoryName: string;
  index: number;
  total: number;
  question: ViewQuestion;
  /** vị trí (theo thứ tự đang hiển thị) của lựa chọn đã chọn; null nếu chưa chọn */
  selected: number | null;
  onChoose: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export default function QuestionPanel({
  categoryName, index, total, question, selected, onChoose, onPrev, onNext,
}: Props) {
  const locked = selected !== null;
  const isCode = (s: string) => s.includes("\n");

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          {categoryName}
        </h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium dark:bg-slate-800">
          Câu {index + 1} / {total}
        </span>
      </div>

      <p
        className={`mb-6 whitespace-pre-wrap break-words text-lg font-medium leading-relaxed ${
          isCode(question.question) ? "font-mono text-base" : ""
        }`}
      >
        {question.question}
      </p>

      <ul className="space-y-3">
        {question.options.map((opt, i) => {
          const isCorrect = i === question.correctAnswer;
          const isPicked = i === selected;
          let style =
            "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500 dark:hover:bg-slate-800";
          let badge = "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
          if (locked) {
            if (isCorrect) {
              style = "border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/50";
              badge = "bg-emerald-500 text-white";
            } else if (isPicked) {
              style = "border-red-500 bg-red-50 dark:border-red-500 dark:bg-red-950/50";
              badge = "bg-red-500 text-white";
            } else {
              style = "border-slate-200 opacity-60 dark:border-slate-800";
            }
          }
          return (
            <li key={i}>
              <button
                disabled={locked}
                onClick={() => onChoose(i)}
                className={`flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left transition duration-150 disabled:cursor-default ${style}`}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${badge}`}>
                  {LETTERS[i]}
                </span>
                <span
                  className={`min-w-0 flex-1 whitespace-pre-wrap break-words pt-1 ${
                    isCode(opt) ? "font-mono text-sm" : ""
                  }`}
                >
                  {opt}
                </span>
                {locked && isCorrect && <CheckCircle2 className="mt-1 shrink-0 text-emerald-600" size={22} />}
                {locked && isPicked && !isCorrect && <XCircle className="mt-1 shrink-0 text-red-600" size={22} />}
              </button>
            </li>
          );
        })}
      </ul>

      {locked && question.explanation && (
        <div className="mt-5 flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed dark:border-amber-700/60 dark:bg-amber-950/40">
          <Lightbulb className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" size={20} />
          <div>
            <div className="mb-1 font-semibold">Giải thích</div>
            <p className="whitespace-pre-wrap">{question.explanation}</p>
          </div>
        </div>
      )}

      <div className="mt-7 flex items-center justify-between">
        <button
          onClick={onPrev}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium transition hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <ChevronLeft size={18} /> Câu trước
        </button>
        <span className="hidden text-xs text-slate-400 sm:block">Dùng phím ← → để chuyển câu</span>
        <button
          onClick={onNext}
          disabled={index === total - 1}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600"
        >
          Câu tiếp theo <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}
