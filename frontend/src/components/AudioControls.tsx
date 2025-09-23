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
  background: ${props => props.theme.colors.light};
  color: ${props => props.theme.colors.danger};
  border: 1px solid ${props => props.theme.colors.danger};
  padding: 0.75rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-top: 1rem;
  font-size: 0.9rem;
`;

const InfoMessage = styled.div`
  background: ${props => props.theme.colors.light};
  color: ${props => props.theme.colors.info};
  border: 1px solid ${props => props.theme.colors.info};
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

      </ControlsRow>

      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}
    </Container>
  );
};

export default AudioControls;
