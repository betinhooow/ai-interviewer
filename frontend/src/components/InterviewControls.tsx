import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid ${props => props.theme.colors.lightGray};
`;

const Button = styled.button<{ 
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
}>`
  background: ${props => {
    switch (props.variant) {
      case 'primary': return props.theme.colors.primary;
      case 'danger': return props.theme.colors.danger;
      case 'success': return props.theme.colors.success;
      default: return props.theme.colors.secondary;
    }
  }};
  color: white;
  border: none;
  padding: ${props => {
    switch (props.size) {
      case 'small': return '0.5rem 1rem';
      case 'large': return '1rem 2rem';
      default: return '0.75rem 1.5rem';
    }
  }};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => {
    switch (props.size) {
      case 'small': return '0.9rem';
      case 'large': return '1.1rem';
      default: return '1rem';
    }
  }};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;

  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  &:disabled {
    background: ${props => props.theme.colors.gray};
    cursor: not-allowed;
    transform: none;
  }

  &:active {
    transform: translateY(0);
  }
`;

const SecondaryButton = styled(Button)`
  background: transparent;
  color: ${props => props.theme.colors.primary};
  border: 2px solid ${props => props.theme.colors.primary};

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
  }
`;

interface InterviewControlsProps {
  isPaused: boolean;
  isLastQuestion: boolean;
  onPause: () => void;
  onResume: () => void;
  onNext: () => void;
  onEnd: () => void;
  canSubmit: boolean;
}

const InterviewControls: React.FC<InterviewControlsProps> = ({
  isPaused,
  isLastQuestion,
  onPause,
  onResume,
  onNext,
  onEnd,
  canSubmit,
}) => {
  return (
    <Container>
      {isPaused ? (
        <Button variant="success" onClick={onResume}>
          ▶️ Resume Interview
        </Button>
      ) : (
        <Button variant="secondary" onClick={onPause}>
          ⏸️ Pause Interview
        </Button>
      )}

      <Button
        variant="primary"
        onClick={onNext}
        disabled={!canSubmit}
        size="large"
      >
        {isLastQuestion ? '✅ Submit & Finish' : '➡️ Next Question'}
      </Button>

      <SecondaryButton variant="danger" onClick={onEnd}>
        🛑 End Interview
      </SecondaryButton>
    </Container>
  );
};

export default InterviewControls;

