import { create } from 'zustand';

export interface Question {
  question: string;
}

export interface Answer {
  question: string;
  answer: string;
}

interface InterviewState {
  resumeId: string | null;
  questions: Question[];
  answers: Answer[];
  currentQuestionIndex: number;
  isInterviewActive: boolean;
  setResumeId: (id: string) => void;
  setQuestions: (questions: Question[]) => void;
  addAnswer: (answer: Answer) => void;
  nextQuestion: () => void;
  startInterview: () => void;
  endInterview: () => void;
  reset: () => void;
}

export const useInterviewStore = create<InterviewState>((set) => ({
  resumeId: null,
  questions: [],
  answers: [],
  currentQuestionIndex: 0,
  isInterviewActive: false,
  setResumeId: (id) => set({ resumeId: id }),
  setQuestions: (questions) => set({ questions }),
  addAnswer: (answer) =>
    set((state) => ({ answers: [...state.answers, answer] })),
  nextQuestion: () =>
    set((state) => ({ currentQuestionIndex: state.currentQuestionIndex + 1 })),
  startInterview: () => set({ isInterviewActive: true, currentQuestionIndex: 0, answers: [] }),
  endInterview: () => set({ isInterviewActive: false }),
  reset: () =>
    set({
      resumeId: null,
      questions: [],
      answers: [],
      currentQuestionIndex: 0,
      isInterviewActive: false,
    }),
}));
