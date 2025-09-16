import React, { useState } from 'react';
import styled from 'styled-components';
import type { InterviewSettings as InterviewSettingsType } from '../types/interview';

const Container = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.lg};
  padding: 2rem;
  max-width: 600px;
  margin: 0 auto;
`;

const Title = styled.h2`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 2rem;
  text-align: center;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: ${props => props.theme.colors.dark};
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid ${props => props.theme.colors.lightGray};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;


const CheckboxGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const CheckboxItem = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  cursor: pointer;
`;

const CheckboxLabel = styled.span`
  color: ${props => props.theme.colors.dark};
`;

const MultiSelect = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const MultiSelectItem = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.lightGray};
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.light};
  }

  input:checked + span {
    color: ${props => props.theme.colors.primary};
    font-weight: 500;
  }

  input:checked ~ & {
    border-color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.light};
  }
`;

const Button = styled.button`
  background: ${props => props.theme.colors.primary};
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;

interface InterviewSettingsProps {
  onStart: (settings: InterviewSettingsType) => void;
  onCancel: () => void;
}

const InterviewSettings: React.FC<InterviewSettingsProps> = ({ onStart, onCancel }) => {
  const [settings, setSettings] = useState<InterviewSettingsType>({
    enableVoiceRecognition: true,
    enableRealTimeTranscription: true,
    questionTimeLimit: 300,
    allowRetry: true,
    allowPause: true,
    categories: ['technical', 'behavioral'],
    difficulty: ['easy', 'medium', 'hard'],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart(settings);
  };

  const handleCategoryChange = (category: InterviewSettingsType['categories'][0]) => {
    setSettings(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const handleDifficultyChange = (difficulty: InterviewSettingsType['difficulty'][0]) => {
    setSettings(prev => ({
      ...prev,
      difficulty: prev.difficulty.includes(difficulty)
        ? prev.difficulty.filter(d => d !== difficulty)
        : [...prev.difficulty, difficulty]
    }));
  };

  return (
    <Container>
      <Title>Interview Settings</Title>
      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>Question Time Limit (minutes)</Label>
          <Input
            type="number"
            min="1"
            max="60"
            value={settings.questionTimeLimit / 60}
            onChange={(e) => setSettings(prev => ({
              ...prev,
              questionTimeLimit: parseInt(e.target.value) * 60
            }))}
          />
        </FormGroup>

        <FormGroup>
          <Label>Question Categories</Label>
          <MultiSelect>
            {['technical', 'behavioral', 'system_design', 'coding'].map(category => (
              <MultiSelectItem key={category}>
                <Checkbox
                  type="checkbox"
                  checked={settings.categories.includes(category as any)}
                  onChange={() => handleCategoryChange(category as any)}
                />
                <CheckboxLabel>{category.replace('_', ' ')}</CheckboxLabel>
              </MultiSelectItem>
            ))}
          </MultiSelect>
        </FormGroup>

        <FormGroup>
          <Label>Difficulty Levels</Label>
          <MultiSelect>
            {['easy', 'medium', 'hard'].map(difficulty => (
              <MultiSelectItem key={difficulty}>
                <Checkbox
                  type="checkbox"
                  checked={settings.difficulty.includes(difficulty as any)}
                  onChange={() => handleDifficultyChange(difficulty as any)}
                />
                <CheckboxLabel>{difficulty}</CheckboxLabel>
              </MultiSelectItem>
            ))}
          </MultiSelect>
        </FormGroup>

        <CheckboxGroup>
          <CheckboxItem>
            <Checkbox
              type="checkbox"
              checked={settings.enableVoiceRecognition}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                enableVoiceRecognition: e.target.checked
              }))}
            />
            <CheckboxLabel>Enable Voice Recognition</CheckboxLabel>
          </CheckboxItem>

          <CheckboxItem>
            <Checkbox
              type="checkbox"
              checked={settings.enableRealTimeTranscription}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                enableRealTimeTranscription: e.target.checked
              }))}
            />
            <CheckboxLabel>Enable Real-time Transcription</CheckboxLabel>
          </CheckboxItem>

          <CheckboxItem>
            <Checkbox
              type="checkbox"
              checked={settings.allowRetry}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                allowRetry: e.target.checked
              }))}
            />
            <CheckboxLabel>Allow Answer Retry</CheckboxLabel>
          </CheckboxItem>

          <CheckboxItem>
            <Checkbox
              type="checkbox"
              checked={settings.allowPause}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                allowPause: e.target.checked
              }))}
            />
            <CheckboxLabel>Allow Interview Pause</CheckboxLabel>
          </CheckboxItem>
        </CheckboxGroup>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Button type="button" onClick={onCancel} style={{ background: '#6c757d' }}>
            Cancel
          </Button>
          <Button type="submit">
            Start Interview
          </Button>
        </div>
      </Form>
    </Container>
  );
};

export default InterviewSettings;
