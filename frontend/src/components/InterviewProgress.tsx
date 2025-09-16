import React from 'react';
import styled from 'styled-components';
import type { InterviewProgress as InterviewProgressType } from '../types/interview';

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
  background: linear-gradient(90deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.success});
  height: 100%;
  width: ${props => props.percentage}%;
  transition: width 0.3s ease;
  border-radius: ${props => props.theme.borderRadius.md};
`;

const TimeInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid ${props => props.theme.colors.lightGray};
`;

const TimeItem = styled.div`
  text-align: center;
`;

const TimeValue = styled.div`
  font-size: 1.2rem;
  font-weight: bold;
  color: ${props => props.theme.colors.dark};
`;

const TimeLabel = styled.div`
  color: ${props => props.theme.colors.gray};
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

interface InterviewProgressProps {
  progress: InterviewProgressType;
}

const InterviewProgress: React.FC<InterviewProgressProps> = ({ progress }) => {
  const completionPercentage = (progress.completedQuestions / progress.totalQuestions) * 100;

  return (
    <Container>
      <Title>Interview Progress</Title>
      
      <ProgressGrid>
        <ProgressItem>
          <ProgressValue>{progress.currentQuestion}</ProgressValue>
          <ProgressLabel>Current Question</ProgressLabel>
        </ProgressItem>
        
        <ProgressItem>
          <ProgressValue>{progress.totalQuestions}</ProgressValue>
          <ProgressLabel>Total Questions</ProgressLabel>
        </ProgressItem>
        
        <ProgressItem>
          <ProgressValue>{progress.completedQuestions}</ProgressValue>
          <ProgressLabel>Completed</ProgressLabel>
        </ProgressItem>
        
        <ProgressItem>
          <ProgressValue>{Math.round(completionPercentage)}%</ProgressValue>
          <ProgressLabel>Progress</ProgressLabel>
        </ProgressItem>
      </ProgressGrid>

      <ProgressBar>
        <ProgressFill percentage={completionPercentage} />
      </ProgressBar>

      <TimeInfo>
        <TimeItem>
          <TimeValue>{formatTime(progress.timeElapsed)}</TimeValue>
          <TimeLabel>Time Elapsed</TimeLabel>
        </TimeItem>
        
        {progress.estimatedTimeRemaining && (
          <TimeItem>
            <TimeValue>{formatTime(progress.estimatedTimeRemaining)}</TimeValue>
            <TimeLabel>Estimated Remaining</TimeLabel>
          </TimeItem>
        )}
      </TimeInfo>
    </Container>
  );
};

export default InterviewProgress;

