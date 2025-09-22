import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'danger' }>`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background: ${props.theme.colors.primary};
          color: white;
          &:hover:not(:disabled) { background: #0056b3; }
          &:disabled { 
            background: ${props.theme.colors.lightGray}; 
            color: ${props.theme.colors.gray};
            cursor: not-allowed;
          }
        `;
      case 'danger':
        return `
          background: ${props.theme.colors.danger};
          color: white;
          &:hover:not(:disabled) { background: #c82333; }
          &:disabled { 
            background: ${props.theme.colors.lightGray}; 
            color: ${props.theme.colors.gray};
            cursor: not-allowed;
          }
        `;
      default:
        return `
          background: ${props.theme.colors.light};
          color: ${props.theme.colors.dark};
          border: 1px solid ${props.theme.colors.border};
          &:hover:not(:disabled) { background: #f8f9fa; }
          &:disabled { 
            background: ${props.theme.colors.lightGray}; 
            color: ${props.theme.colors.gray};
            cursor: not-allowed;
          }
        `;
    }
  }}
`;

const StatusText = styled.div`
  color: ${props => props.theme.colors.gray};
  font-size: 0.9rem;
  font-weight: 500;
`;

interface InterviewControlsProps {
  onNext: () => void;
  onEnd: () => void;
  canGoNext: boolean;
  isLastQuestion: boolean;
  enableAutoAdvance?: boolean;
}

const InterviewControls: React.FC<InterviewControlsProps> = ({
  onNext,
  onEnd,
  canGoNext,
  isLastQuestion,
  enableAutoAdvance = false,
}) => {
  return (
    <Container>
      <StatusText>
        {isLastQuestion 
          ? 'Last Question' 
          : enableAutoAdvance 
            ? 'Auto-advance enabled - will proceed automatically after you finish speaking'
            : 'Continue to next question'
        }
      </StatusText>

      <ButtonGroup>
        {!enableAutoAdvance && (
          <Button
            variant="primary"
            onClick={onNext}
            disabled={!canGoNext && !isLastQuestion}
          >
            {isLastQuestion ? '✅ Complete Interview' : '➡️ Next Question'}
          </Button>
        )}

        <Button
          variant="danger"
          onClick={onEnd}
        >
          🛑 End Interview
        </Button>
      </ButtonGroup>
    </Container>
  );
};

export default InterviewControls;