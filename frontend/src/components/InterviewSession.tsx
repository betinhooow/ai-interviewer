import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useInterview } from '../contexts/InterviewContext';
import { useNativeSpeechRecognition } from '../hooks/useNativeSpeechRecognition';
import QuestionDisplay from './QuestionDisplay';
import AudioControls from './AudioControls';
import InterviewProgress from './InterviewProgress';
import InterviewControls from './InterviewControls';
import type { Interview } from '../api/interviews';

const Container = styled.div`
  min-height: 100vh;
  background: ${props => props.theme.colors.light};
`;

const Header = styled.header`
  background: white;
  padding: 1rem 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const BackButton = styled.button`
  background: ${props => props.theme.colors.light};
  color: ${props => props.theme.colors.dark};
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #f8f9fa;
  }
`;

const Title = styled.h1`
  color: ${props => props.theme.colors.primary};
  font-size: 1.5rem;
`;

const Main = styled.main`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const SessionContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const QuestionSection = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const AnswerSection = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const AnswerTextarea = styled.textarea`
  width: 100%;
  min-height: 200px;
  padding: 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  line-height: 1.5;
  resize: vertical;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }
`;

const SubmitButton = styled.button<{ disabled?: boolean }>`
  background: ${props => props.disabled ? props.theme.colors.light : props.theme.colors.primary};
  color: ${props => props.disabled ? props.theme.colors.textSecondary : 'white'};
  padding: 1rem 2rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  font-weight: 500;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.3s ease;
  margin-top: 1rem;

  &:hover:not(:disabled) {
    background: #0056b3;
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
`;

const PendingMessage = styled.div`
  background: #fff3cd;
  color: #856404;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Spinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid #856404;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

interface InterviewSessionProps {
  interview: Interview;
  onBack: () => void;
  onComplete: () => void;
}

const InterviewSession: React.FC<InterviewSessionProps> = ({
  interview,
  onBack,
  onComplete,
}) => {
  const { submitAnswerAsync, goToNextQuestion, error, pendingSubmissions } = useInterview();
  const {
    transcript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError,
  } = useNativeSpeechRecognition();

  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (transcript) {
      const cleanTranscript = transcript.replace(/\s*\[interim\]\s*/g, '').trim();
      setCurrentAnswer(cleanTranscript);
    }
  }, [transcript]);

  const handleReset = () => {
    resetTranscript();
    setCurrentAnswer('');
  };
  const [submittedAnswers, setSubmittedAnswers] = useState<Set<number>>(new Set());
  const [lastSubmission, setLastSubmission] = useState<{
    questionId: number;
    answer: string;
    timestamp: Date;
  } | null>(null);

  const currentQuestion = interview.questions?.[interview.currentQuestionIndex];
  const isLastQuestion = interview.currentQuestionIndex >= (interview.totalQuestions - 1);
  const isInterviewComplete = interview.status === 'completed';

  useEffect(() => {
    if (transcript) {
      const cleanTranscript = transcript.replace(/\s*\[interim\]\s*$/, '');
      setCurrentAnswer(cleanTranscript);
    }
  }, [transcript]);

  const handleAnswerSubmit = async () => {
    if (!currentQuestion || !currentAnswer.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      
      submitAnswerAsync(interview.id, currentQuestion.id, {
        transcript: currentAnswer.trim(),
        duration: 0,
        confidence: 0.9,
      });

      setSubmittedAnswers(prev => new Set([...prev, currentQuestion.id]));
      setLastSubmission({
        questionId: currentQuestion.id,
        answer: currentAnswer.trim(),
        timestamp: new Date(),
      });

      setCurrentAnswer('');
      resetTranscript();
    } catch (error) {
      console.error('Failed to submit answer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = async () => {
    if (currentAnswer.trim()) {
      handleAnswerSubmit();
    }
    
    try {
      await goToNextQuestion(interview.id);
      
      if (interview.currentQuestionIndex + 1 >= interview.totalQuestions) {
        setTimeout(() => {
          onComplete();
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to go to next question:', error);
    }
  };

  const isAnswerSubmitted = currentQuestion ? submittedAnswers.has(currentQuestion.id) : false;
  const isCurrentQuestionPending = currentQuestion ? pendingSubmissions.has(currentQuestion.id) : false;
  const canSubmit = currentAnswer.trim().length > 0 && !isSubmitting && !isAnswerSubmitted;

  if (isInterviewComplete) {
    return (
      <Container>
        <Header>
          <BackButton onClick={onBack}>← Back to Dashboard</BackButton>
          <Title>Interview Complete</Title>
        </Header>
        <Main>
          <SuccessMessage>
            🎉 Congratulations! You have completed the interview. 
            Your responses have been evaluated and saved.
          </SuccessMessage>
        </Main>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={onBack}>← Back to Dashboard</BackButton>
        <Title>{interview.title}</Title>
      </Header>

      <Main>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        
        {lastSubmission && (
          <SuccessMessage>
            ✅ Answer submitted successfully! 
            {lastSubmission.timestamp.toLocaleTimeString()}
          </SuccessMessage>
        )}

        {pendingSubmissions.size > 0 && (
          <PendingMessage>
            <Spinner />
            Submitting {pendingSubmissions.size} answer{pendingSubmissions.size > 1 ? 's' : ''} in background...
          </PendingMessage>
        )}

        <InterviewProgress
          currentQuestion={interview.currentQuestionIndex + 1}
          totalQuestions={interview.totalQuestions}
          timeLimit={interview.timeLimitMinutes}
          isActive={interview.status === 'in_progress'}
        />

        <SessionContainer>
          <QuestionSection>
            {currentQuestion ? (
              <QuestionDisplay
                question={currentQuestion}
                questionNumber={interview.currentQuestionIndex + 1}
                isAnswered={isAnswerSubmitted}
              />
            ) : (
              <LoadingMessage>Loading question...</LoadingMessage>
            )}
          </QuestionSection>

          <AnswerSection>
            <AudioControls
              isListening={isListening}
              isSupported={isSupported}
              onStartListening={startListening}
              onStopListening={stopListening}
              onReset={handleReset}
              error={speechError}
            />

            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: '#333' }}>Your Answer:</h3>
              <AnswerTextarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Your answer will appear here as you speak, or you can type directly..."
                disabled={isAnswerSubmitted}
              />
              
              <SubmitButton
                onClick={handleAnswerSubmit}
                disabled={!canSubmit}
              >
                {isSubmitting ? 'Submitting...' : isCurrentQuestionPending ? 'Submitting in background...' : 'Submit Answer'}
              </SubmitButton>

              {isAnswerSubmitted && (
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '1rem', 
                  background: '#d4edda', 
                  color: '#155724',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  ✅ Answer submitted successfully!
                </div>
              )}
            </div>
          </AnswerSection>
        </SessionContainer>

        <InterviewControls
          onNext={handleNextQuestion}
          onPause={() => {}} // Not implemented yet
          onEnd={() => onComplete()}
          canGoNext={!isLastQuestion}
          isLastQuestion={isLastQuestion}
        />
      </Main>
    </Container>
  );
};

export default InterviewSession;