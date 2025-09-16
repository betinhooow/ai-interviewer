import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useInterview } from '../contexts/InterviewContext';
import { useNativeSpeechRecognition } from '../hooks/useNativeSpeechRecognition';
import QuestionDisplay from './QuestionDisplay';
import AudioControls from './AudioControls';
import InterviewProgress from './InterviewProgress';
import InterviewControls from './InterviewControls';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
`;

const SessionCard = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.lg};
  max-width: 1200px;
  margin: 0 auto;
  overflow: hidden;
`;

const Header = styled.div`
  background: ${props => props.theme.colors.primary};
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.5rem;
`;

const StatusBadge = styled.div<{ status: string }>`
  background: ${props => {
    switch (props.status) {
      case 'in_progress': return props.theme.colors.success;
      case 'paused': return props.theme.colors.warning;
      case 'completed': return props.theme.colors.info;
      default: return props.theme.colors.gray;
    }
  }};
  color: white;
  padding: 0.5rem 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 0.9rem;
  text-transform: capitalize;
`;

const Content = styled.div`
  padding: 2rem;
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: ${props => props.theme.colors.danger};
  border: 1px solid #f5c6cb;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  
  &::after {
    content: '';
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid ${props => props.theme.colors.primary};
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const InterviewSession: React.FC = () => {
  const {
    currentSession,
    progress,
    loading,
    error,
    submitAnswer,
    nextQuestion,
    pauseInterview,
    resumeInterview,
    endInterview,
  } = useInterview();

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

  useEffect(() => {
    if (transcript) {
      // Clean up the transcript by removing interim indicators
      const cleanTranscript = transcript.replace(/\s*\[interim\]\s*$/, '');
      setCurrentAnswer(cleanTranscript);
    }
  }, [transcript]);

  const handleAnswerSubmit = () => {
    if (currentSession && currentAnswer.trim()) {
      // Clean the transcript one more time before submitting
      const cleanAnswer = currentAnswer.replace(/\s*\[interim\]\s*$/, '').trim();
      if (cleanAnswer) {
        submitAnswer({
          questionId: currentSession.questions[currentSession.currentQuestionIndex].id,
          transcript: cleanAnswer,
          duration: 0, // This would be calculated based on recording time
          confidence: 0.9, // This would come from speech recognition
        });
        setCurrentAnswer('');
        resetTranscript();
      }
    }
  };

  const handleReset = () => {
    setCurrentAnswer('');
    resetTranscript();
  };

  const handleNextQuestion = () => {
    if (currentAnswer.trim()) {
      handleAnswerSubmit();
    }
    nextQuestion();
  };

  if (loading) {
    return (
      <Container>
        <SessionCard>
          <Content>
            <LoadingSpinner />
          </Content>
        </SessionCard>
      </Container>
    );
  }

  if (error || speechError) {
    return (
      <Container>
        <SessionCard>
          <Content>
            <ErrorMessage>
              {error || speechError}
            </ErrorMessage>
          </Content>
        </SessionCard>
      </Container>
    );
  }

  if (!currentSession) {
    return (
      <Container>
        <SessionCard>
          <Content>
            <ErrorMessage>
              No interview session found. Please start a new interview.
            </ErrorMessage>
          </Content>
        </SessionCard>
      </Container>
    );
  }

  const currentQuestion = currentSession.questions[currentSession.currentQuestionIndex];
  const isLastQuestion = currentSession.currentQuestionIndex === currentSession.totalQuestions - 1;

  return (
    <Container>
      <SessionCard>
        <Header>
          <Title>AI Interview Session</Title>
          <StatusBadge status={currentSession.status}>
            {currentSession.status.replace('_', ' ')}
          </StatusBadge>
        </Header>

        <Content>
          {progress && <InterviewProgress progress={progress} />}
          
          <QuestionDisplay
            question={currentQuestion}
            questionNumber={currentSession.currentQuestionIndex + 1}
            totalQuestions={currentSession.totalQuestions}
          />

          <AudioControls
            isListening={isListening}
            isSupported={isSupported}
            onStartListening={startListening}
            onStopListening={stopListening}
            onReset={handleReset}
          />

          <div style={{ marginTop: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Your Answer:
            </label>
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer here or use voice recognition..."
              style={{
                width: '100%',
                minHeight: '120px',
                padding: '1rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '1rem',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
          </div>

          <InterviewControls
            isPaused={currentSession.status === 'paused'}
            isLastQuestion={isLastQuestion}
            onPause={pauseInterview}
            onResume={resumeInterview}
            onNext={handleNextQuestion}
            onEnd={endInterview}
            canSubmit={currentAnswer.trim().length > 0}
          />
        </Content>
      </SessionCard>
    </Container>
  );
};

export default InterviewSession;
