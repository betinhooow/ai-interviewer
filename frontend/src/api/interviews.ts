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
  startedAt?: string;
  completedAt?: string;
  settings?: Record<string, any>;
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
  metadata?: Record<string, any>;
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
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInterviewRequest {
  title: string;
  type: 'technical' | 'behavioral' | 'mixed';
  description?: string;
  totalQuestions?: number;
  timeLimitMinutes?: number;
  settings?: Record<string, any>;
}

export interface SubmitAnswerRequest {
  transcript: string;
  duration?: number;
  confidence?: number;
  metadata?: Record<string, any>;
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
  // Get all interviews for the current user
  getAll: async (): Promise<Interview[]> => {
    const response = await api.get('/interviews');
    return response.data;
  },

  // Get a specific interview
  getById: async (id: number): Promise<Interview> => {
    const response = await api.get(`/interviews/${id}`);
    return response.data;
  },

  // Create a new interview
  create: async (data: CreateInterviewRequest): Promise<Interview> => {
    const response = await api.post('/interviews', data);
    return response.data;
  },

  // Update an interview
  update: async (id: number, data: Partial<CreateInterviewRequest>): Promise<Interview> => {
    const response = await api.put(`/interviews/${id}`, data);
    return response.data;
  },

  // Delete an interview
  delete: async (id: number): Promise<void> => {
    await api.delete(`/interviews/${id}`);
  },

  // Start an interview
  start: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/start`);
    return response.data;
  },

  // Pause an interview
  pause: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/pause`);
    return response.data;
  },

  // Resume an interview
  resume: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/resume`);
    return response.data;
  },

  // Complete an interview
  complete: async (id: number): Promise<Interview> => {
    const response = await api.post(`/interviews/${id}/complete`);
    return response.data;
  },

  // Submit an answer for a question
  submitAnswer: async (
    interviewId: number,
    questionId: number,
    data: SubmitAnswerRequest,
  ): Promise<SubmitAnswerResponse> => {
    const response = await api.post(`/interviews/${interviewId}/questions/${questionId}/answer`, data);
    return response.data;
  },

  // Get interview results
  getResults: async (id: number): Promise<InterviewResults> => {
    const response = await api.get(`/interviews/${id}/results`);
    return response.data;
  },
};
