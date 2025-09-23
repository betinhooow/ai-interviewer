import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  background: white;
  border: 2px solid ${props => props.theme.colors.lightGray};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 1.5rem;
  margin-bottom: 2rem;
`;

const Title = styled.h3`
  margin: 0 0 1rem 0;
  color: ${props => props.theme.colors.dark};
  font-size: 1.1rem;
`;

const ProgressGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const ProgressItem = styled.div`
  text-align: center;
`;

const ProgressValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 0.25rem;
`;

const ProgressLabel = styled.div`
  color: ${props => props.theme.colors.gray};
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ProgressBar = styled.div`
  background: ${props => props.theme.colors.lightGray};
  border-radius: ${props => props.theme.borderRadius.md};
  height: 8px;
  margin: 1rem 0;
  overflow: hidden;
`;

const ProgressFill = styled.div<{ percentage: number }>`
  background: ${props => props.theme.colors.primary};
  height: 100%;
  width: ${props => props.percentage}%;
  transition: width 0.3s ease;
`;

const StatusIndicator = styled.div<{ isActive: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 0.9rem;
  font-weight: 500;
  background: ${props => props.isActive ? props.theme.colors.light : props.theme.colors.lightGray};
  color: ${props => props.isActive ? props.theme.colors.success : props.theme.colors.gray};
`;

const Dot = styled.div<{ isActive: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.isActive ? props.theme.colors.success : props.theme.colors.gray};
  animation: ${props => props.isActive ? 'pulse 2s infinite' : 'none'};

  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }
`;

interface InterviewProgressProps {
  currentQuestion: number;
  totalQuestions: number;
  timeLimit: number;
  isActive: boolean;
}

const InterviewProgress: React.FC<InterviewProgressProps> = ({
  currentQuestion,
  totalQuestions,
  timeLimit,
  isActive,
}) => {
  const completionPercentage = (currentQuestion / totalQuestions) * 100;

  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  return (
    <Container>
      <Title>Interview Progress</Title>
      
      <ProgressGrid>
        <ProgressItem>
          <ProgressValue>{currentQuestion}</ProgressValue>
          <ProgressLabel>Current Question</ProgressLabel>
        </ProgressItem>
        
        <ProgressItem>
          <ProgressValue>{totalQuestions}</ProgressValue>
          <ProgressLabel>Total Questions</ProgressLabel>
        </ProgressItem>
        
        <ProgressItem>
          <ProgressValue>{formatTime(timeLimit)}</ProgressValue>
          <ProgressLabel>Time Limit</ProgressLabel>
        </ProgressItem>
        
        <ProgressItem>
          <StatusIndicator isActive={isActive}>
            <Dot isActive={isActive} />
            {isActive ? 'In Progress' : 'Paused'}
          </StatusIndicator>
        </ProgressItem>
      </ProgressGrid>

      <ProgressBar>
        <ProgressFill percentage={completionPercentage} />
      </ProgressBar>
    </Container>
  );
};

export default InterviewProgress;