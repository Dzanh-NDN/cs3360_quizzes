export interface Question {
  id: number;
  question: string;
  options: string[];
  /** Index của đáp án đúng trong mảng options gốc */
  correctAnswer: number;
  explanation?: string;
}

export interface Category {
  categoryId: string;
  categoryName: string;
  questions: Question[];
}

/** Câu hỏi sau khi đã đảo: options đã xáo, correctAnswer đã tính lại. */
export interface ViewQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // theo vị trí MỚI
  explanation?: string;
  /** origIndexes[i] = vị trí gốc của options[i] */
  origIndexes: number[];
}

/** answers[categoryId][questionId] = index (theo options GỐC) mà người dùng đã chọn */
export type AnswerMap = Record<string, Record<string, number>>;
