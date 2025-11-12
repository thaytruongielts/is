
export interface VocabularyItem {
  english: string;
  vietnamese: string;
}

export interface QuestionData {
  question: string;
  vocabulary: VocabularyItem[];
}

export interface EvaluationData {
  score: number;
  feedback: string;
  sampleAnswer: string;
}

export enum AppStatus {
  IDLE,
  LOADING,
  PRACTICING,
  EVALUATING,
  EVALUATED,
  ERROR,
}
