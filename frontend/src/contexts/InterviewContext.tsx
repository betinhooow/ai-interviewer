/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { interviewsApi, type Interview, type Question, type Answer, type CreateInterviewRequest, type SubmitAnswerRequest } from '../api/interviews';
import { useAuth } from './AuthContext';

interface InterviewContextType {
  interviews: Interview[];
  currentInterview: Interview | null;
  
  createInterview: (data: CreateInterviewRequest) => Promise<Interview>;
  startInterview: (id: number) => Promise<void>;
  pauseInterview: (id: number) => Promise<void>;
  resumeInterview: (id: number) => Promise<void>;
  completeInterview: (id: number) => Promise<void>;
  deleteInterview: (id: number) => Promise<void>;
  
  submitAnswer: (interviewId: number, questionId: number, answer: SubmitAnswerRequest) => Promise<{
    answer: Answer;
    nextQuestion?: Question;
    isComplete: boolean;
  }>;
  submitAnswerAsync: (interviewId: number, questionId: number, answer: SubmitAnswerRequest) => Promise<void>;
  submitAnswerInBackground: (interviewId: number, questionId: number, answer: SubmitAnswerRequest) => Promise<void>;
  
  goToNextQuestion: (interviewId: number) => Promise<void>;
  
  loadInterviews: () => Promise<void>;
  loadInterview: (id: number) => Promise<void>;
  
  loading: boolean;
  error: string | null;
  pendingSubmissions: Set<number>;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (context === undefined) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};

interface InterviewProviderProps {
  children: ReactNode;
}

export const InterviewProvider: React.FC<InterviewProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [currentInterview, setCurrentInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingSubmissions, setPendingSubmissions] = useState<Set<number>>(new Set());

  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await interviewsApi.getAll();
      setInterviews(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load interviews');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await interviewsApi.getById(id);
      setCurrentInterview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const createInterview = useCallback(async (data: CreateInterviewRequest): Promise<Interview> => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.create(data);
      setInterviews(prev => [interview, ...prev]);
      return interview;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create interview';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const startInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.start(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const pauseInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.pause(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pause interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const resumeInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.resume(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resume interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const completeInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.complete(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await interviewsApi.delete(id);
      setInterviews(prev => prev.filter(i => i.id !== id));
      if (currentInterview?.id === id) {
        setCurrentInterview(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete interview');
    } finally {
      setLoading(false);
    }
  }, [currentInterview]);

  const submitAnswer = useCallback(async (
    interviewId: number,
    questionId: number,
    answer: SubmitAnswerRequest,
  ) => {
    try {
      setLoading(true);
      setError(null);
      const result = await interviewsApi.submitAnswer(interviewId, questionId, answer);
      
      if (result.nextQuestion) {
        setCurrentInterview(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            questions: [...(prev.questions || []), result.nextQuestion!],
            currentQuestionIndex: prev.currentQuestionIndex + 1,
          };
        });
      } else if (result.isComplete) {
        completeInterview(interviewId).catch(err => {
          console.error('Failed to complete interview:', err);
        });
        
        setCurrentInterview(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            status: 'completed',
            completedAt: new Date().toISOString(),
          };
        });
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit answer';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const submitAnswerAsync = useCallback(async (
    interviewId: number,
    questionId: number,
    answer: SubmitAnswerRequest,
  ) => {
    console.log(`[Context] submitAnswerAsync called for interview ${interviewId}, question ${questionId}`);
    setPendingSubmissions(prev => new Set([...prev, questionId]));
    
    try {
      const result = await interviewsApi.submitAnswer(interviewId, questionId, answer);
      console.log(`[Context] submitAnswer result:`, result);
      
      if (result.nextQuestion) {
        setCurrentInterview(prev => {
          if (!prev) return prev;
          const updatedInterview = {
            ...prev,
            questions: [...(prev.questions || []), result.nextQuestion!],
            currentQuestionIndex: prev.currentQuestionIndex + 1,
          };
          console.log(`[Context] Updated interview with next question, new index:`, updatedInterview.currentQuestionIndex);
          return updatedInterview;
        });
      } else if (result.isComplete) {
        completeInterview(interviewId).catch(err => {
          console.error('Failed to complete interview:', err);
        });
        
        setCurrentInterview(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            status: 'completed',
            completedAt: new Date().toISOString(),
          };
        });
      }
    } catch (err) {
      console.error('Failed to submit answer asynchronously:', err);
    } finally {
      setPendingSubmissions(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });
    }
  }, [completeInterview]);

  const submitAnswerInBackground = useCallback(async (
    interviewId: number,
    questionId: number,
    answer: SubmitAnswerRequest,
  ) => {
    console.log(`[Context] submitAnswerInBackground called for interview ${interviewId}, question ${questionId}`);
    setPendingSubmissions(prev => new Set([...prev, questionId]));
    
    try {
      const result = await interviewsApi.submitAnswer(interviewId, questionId, answer);
      console.log(`[Context] Background submission successful for question ${questionId}`);
      
      // Only store the next question but don't advance the currentQuestionIndex
      if (result.nextQuestion) {
        setCurrentInterview(prev => {
          if (!prev) return prev;
          const updatedInterview = {
            ...prev,
            questions: [...(prev.questions || []), result.nextQuestion!],
            // Don't update currentQuestionIndex - let the UI handle advancement
          };
          console.log(`[Context] Stored next question without advancing index`);
          return updatedInterview;
        });
      } else if (result.isComplete) {
        console.log(`[Context] Interview marked as complete in background`);
        setCurrentInterview(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            status: 'completed',
            completedAt: new Date().toISOString(),
          };
        });
      }
    } catch (err) {
      console.error('Failed to submit answer in background:', err);
    } finally {
      setPendingSubmissions(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });
    }
    
    return result;
  }, []);

  const goToNextQuestion = useCallback(async (interviewId: number) => {
    try {
      setError(null);
      
      setCurrentInterview(prev => {
        if (!prev || prev.id !== interviewId) return prev;
        
        const nextIndex = prev.currentQuestionIndex + 1;
        if (nextIndex >= prev.totalQuestions) {
          completeInterview(interviewId).catch(err => {
            console.error('Failed to complete interview:', err);
          });
          
          return {
            ...prev,
            status: 'completed',
            completedAt: new Date().toISOString(),
          };
        }
        
        return {
          ...prev,
          currentQuestionIndex: nextIndex,
        };
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to go to next question';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [completeInterview]);

  useEffect(() => {
    if (user) {
      loadInterviews();
    } else {
      setInterviews([]);
      setCurrentInterview(null);
    }
  }, [user, loadInterviews]);

  const value: InterviewContextType = {
    interviews,
    currentInterview,
    createInterview,
    startInterview,
    pauseInterview,
    resumeInterview,
    completeInterview,
    deleteInterview,
    submitAnswer,
    submitAnswerAsync,
    submitAnswerInBackground,
    goToNextQuestion,
    loadInterviews,
    loadInterview,
    loading,
    error,
    pendingSubmissions,
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
};