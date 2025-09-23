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

const ControlsRow = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'danger' }>`
  background: ${props => {
    switch (props.variant) {
      case 'primary': return props.theme.colors.primary;
      case 'danger': return props.theme.colors.danger;
      default: return props.theme.colors.secondary;
    }
  }};
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  &:disabled {
    background: ${props => props.theme.colors.gray};
    cursor: not-allowed;
    transform: none;
  }
`;

const StatusIndicator = styled.div<{ isListening: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${props => props.isListening ? props.theme.colors.success : props.theme.colors.gray};
  font-weight: 500;
`;

const PulseDot = styled.div<{ isListening: boolean }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${props => props.isListening ? props.theme.colors.success : props.theme.colors.gray};
  animation: ${props => props.isListening ? 'pulse 1.5s infinite' : 'none'};

  @keyframes pulse {
    0% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.2);
      opacity: 0.7;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: ${props => props.theme.colors.danger};
  border: 1px solid #f5c6cb;
  padding: 0.75rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-top: 1rem;
  font-size: 0.9rem;
`;

const InfoMessage = styled.div`
  background: #d1ecf1;
  color: ${props => props.theme.colors.info};
  border: 1px solid #bee5eb;
  padding: 0.75rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-top: 1rem;
  font-size: 0.9rem;
`;

interface AudioControlsProps {
  isListening: boolean;
  isSupported: boolean;
  onReset: () => void;
  onStartListening?: () => void;
  error?: string | null;
  autoRecordingEnabled?: boolean;
}

const AudioControls: React.FC<AudioControlsProps> = ({
  isListening,
  isSupported,
  onReset,
  onStartListening,
  error,
  autoRecordingEnabled = true,
}) => {
  if (!isSupported) {
    return (
      <Container>
        <Title>Voice Recognition</Title>
        <InfoMessage>
          Voice recognition is not supported in this browser. Please use Chrome, Edge, or Safari for the best experience.
        </InfoMessage>
      </Container>
    );
  }

  if (!autoRecordingEnabled) {
    return (
      <Container>
        <Title>Voice Recognition</Title>
        <InfoMessage>
          Automatic voice recording is disabled. You can type your answers manually in the text area below.
        </InfoMessage>
      </Container>
    );
  }

  return (
    <Container>
      <Title>Voice Recognition</Title>
      
      <ControlsRow>
        <StatusIndicator isListening={isListening}>
          <PulseDot isListening={isListening} />
          {isListening ? '🎤 Recording automatically...' : '⏸️ Waiting for speech...'}
        </StatusIndicator>

        <Button
          variant="secondary"
          onClick={onReset}
        >
          🔄 Clear Answer
        </Button>

        {onStartListening && !isListening && (
          <Button
            variant="primary"
            onClick={onStartListening}
          >
            🎤 Start Listening (Debug)
          </Button>
        )}
      </ControlsRow>

      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}

      <InfoMessage>
        💡 <strong>Automatic Recording:</strong> Just start speaking to answer the question. 
        The system will automatically detect your speech and transcribe it in real-time.
        <br />
        <em>Speak clearly and the recording will stop automatically after 3 seconds of silence.</em>
        <br />
        <strong>Debug Info:</strong> Listening: {isListening ? 'Yes' : 'No'}, 
        Supported: {isSupported ? 'Yes' : 'No'}, 
        Error: {error || 'None'}
      </InfoMessage>
    </Container>
  );
};

export default AudioControls;
