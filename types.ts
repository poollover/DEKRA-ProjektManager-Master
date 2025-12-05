export enum Difficulty {
  EASY = "Einfach",
  MEDIUM = "Mittel",
  EXPERT = "Experte"
}

export enum QuestionType {
  MULTIPLE_CHOICE = "multiple_choice",
  FLASHCARD = "flashcard",
  SCENARIO = "scenario"
}

export interface Question {
  id: string;
  type: QuestionType;
  topic: string;
  question: string;
  options?: string[]; // For MC and Scenario
  correctAnswer?: string; // For MC and Scenario (index or text)
  explanation: string;
  difficulty: Difficulty;
}

export interface SessionResult {
  totalQuestions: number;
  correctAnswers: number;
  xpEarned: number;
}

export interface UserProgress {
  streak: number;
  totalXp: number;
  level: number;
  history: { date: string; score: number }[];
}
