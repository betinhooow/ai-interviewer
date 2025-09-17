import api from './axios';

export interface Interview {
  id: number;
  title: string;
  type: 'technical' | 'behavioral' | 'mixed';
  status: 'pending' | 'in_progress' | 'completed' | 'paused';
  description?: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  timeLimitMinutes: number;
  difficulty: 'easy' | 'medium' | 'hard';
  startedAt?: string;
  completedAt?: string;
  settings?: Record<string, unknown>;
  questions?: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: number;
  title: string;
  content: string;
  type: 'technical' | 'behavioral' | 'coding' | 'system_design';
  difficulty: 'easy' | 'medium' | 'hard';
  order: number;
  metadata?: Record<string, unknown>;
  answers?: Answer[];
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  id: number;
  transcript: string;
  duration: number;
  confidence: number;
  evaluation?: {
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
    technicalAccuracy: number;
    communication: number;
    problemSolving: number;
  };
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInterviewRequest {
  title: string;
  type: 'technical' | 'behavioral' | 'mixed';
  description?: string;
  totalQuestions?: number;
  timeLimitMinutes?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  settings?: Record<string, unknown>;
}

export interface SubmitAnswerRequest {
  transcript: string;
  duration?: number;
  confidence?: number;
  metadata?: Record<string, unknown>;
}

export interface InterviewResults {
  interview: Interview;
  summary: {
    totalQuestions: number;
    answeredQuestions: number;
    averageScore: number;
    totalTime: number;
    strengths: string[];
    improvements: string[];
  };
}

export interface SubmitAnswerResponse {
  answer: Answer;
  nextQuestion?: Question;
  isComplete: boolean;
}

export const interviewsApi = {
  getAll: async (): Promise<Interview[]> => {
    const response = await api.get('/interviews');
    return response.data;
  },

  getById: async (id: number): Promise<Interview> => {
    const response = await api.get(`/interviews/${id}`);
    return response.data;
  },

  create: async (data: CreateInterviewRequest): Promise<Interview> => {
    const response = await api.post('/interviews', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateInterviewRequest>): Promise<Interview> => {
    const response = await api.put(`/interviews/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/interviews/${id}`);
  },

  start: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/start`);
    return response.data;
  },

  pause: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/pause`);
    return response.data;
  },

  resume: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/resume`);
    return response.data;
  },

  complete: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/complete`);
    return response.data;
  },

  submitAnswer: async (
    interviewId: number,
    questionId: number,
    data: SubmitAnswerRequest,
  ): Promise<SubmitAnswerResponse> => {
    const response = await api.post(`/interviews/${interviewId}/questions/${questionId}/answer`, data);
    return response.data;
  },

  getResults: async (id: number): Promise<InterviewResults> => {
    const response = await api.get(`/interviews/${id}/results`);
    return response.data;
  },
};

export const {
  getInterviews,
  getInterviewById,
  createInterview,
  updateInterview,
  deleteInterview,
  startInterview,
  pauseInterview,
  resumeInterview,
  completeInterview,
  submitAnswer,
  getResults,
} = interviewsApi;

export default interviewsApi;
