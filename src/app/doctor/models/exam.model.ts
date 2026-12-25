export type AnswerKey = 'answer1' | 'answer2' | 'answer3' | 'answer4';

export interface ExamQuestionInput {
  question: string;
  answer1: string;
  answer2: string;
  answer3: string;
  answer4: string;
  correctAnswer: AnswerKey;
}

export interface ExamQuestion extends ExamQuestionInput {
  id?: number;
}

export interface ExamQuestionResponse {
  id: number;
  question: string;
  answer1: string;
  answer2: string;
  answer3: string;
  answer4: string;
}

export interface ExamRequest {
  name: string;
  questions: ExamQuestionInput[];
}

export interface ExamResponse {
  id: number;
  name: string;
  questions: ExamQuestionResponse[];
}
