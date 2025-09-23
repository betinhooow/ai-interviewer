import { useState, useEffect, useCallback, useRef } from 'react';

interface UseNativeSpeechRecognitionReturn {
  transcript: string;
  isListening: boolean;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  error: string | null;
}

export const useNativeSpeechRecognition = (): UseNativeSpeechRecognitionReturn => {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const interimTranscriptRef = useRef<string>('');

  const isSupported = typeof window !== 'undefined' && 
    ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);

  const startListening = useCallback(() => {
    console.log('startListening called', { isSupported, isListening });
    
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser');
      return;
    }

    if (isListening) {
      console.log('Already listening, ignoring start request');
      return;
    }

    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      console.log('SpeechRecognition available:', !!SpeechRecognition);
      
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        console.log('Speech recognition started successfully');
        console.log('Recognition config:', {
          continuous: recognition.continuous,
          interimResults: recognition.interimResults,
          lang: recognition.lang,
          maxAlternatives: recognition.maxAlternatives
        });
        setIsListening(true);
        setError(null);
        finalTranscriptRef.current = '';
        interimTranscriptRef.current = '';
      };

      recognition.onresult = (event) => {
        console.log('Speech recognition result received:', {
          resultsLength: event.results.length,
          event: event
        });
        
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          const confidence = result[0].confidence;
          
          console.log(`Result ${i}:`, {
            transcript,
            isFinal: result.isFinal,
            confidence
          });
          
          if (result.isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          finalTranscriptRef.current += finalTranscript;
          console.log('Final transcript added:', finalTranscript);
        }

        if (interimTranscript) {
          interimTranscriptRef.current = interimTranscript;
          console.log('Interim transcript updated:', interimTranscript);
        }

        const displayTranscript = finalTranscriptRef.current + 
          (interimTranscriptRef.current ? ' ' + interimTranscriptRef.current + ' [interim]' : '');
        
        console.log('Transcript update:', { 
          final: finalTranscriptRef.current, 
          interim: interimTranscriptRef.current,
          display: displayTranscript 
        });
        
        setTranscript(displayTranscript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        
        // Handle different types of errors
        if (event.error === 'aborted') {
          // Aborted is usually expected when we stop recognition manually
          console.log('Speech recognition was aborted (expected)');
          setIsListening(false);
          setError(null); // Clear error for expected aborts
        } else if (event.error === 'no-speech') {
          // No speech detected - just stop, don't auto-restart to avoid loops
          console.log('No speech detected, stopping recognition');
          setIsListening(false);
          setError(null);
        } else if (event.error === 'audio-capture') {
          // Audio capture error - microphone issue
          setError('Microphone access denied or unavailable');
          setIsListening(false);
        } else if (event.error === 'not-allowed') {
          // Permission denied
          setError('Microphone permission denied. Please allow microphone access.');
          setIsListening(false);
        } else if (event.error === 'network') {
          // Network error
          setError('Network error. Please check your internet connection.');
          setIsListening(false);
        } else {
          // Other errors
          setError(`Speech recognition error: ${event.error}`);
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        console.log('Speech recognition ended');
        console.log('Final transcript at end:', finalTranscriptRef.current);
        console.log('Interim transcript at end:', interimTranscriptRef.current);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      console.log('Starting speech recognition...');
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setError('Failed to start speech recognition');
    }
  }, [isSupported, isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        // Set a flag to ignore the next 'aborted' error
        recognitionRef.current.abort(); // Use abort instead of stop to be more graceful
        setIsListening(false);
        interimTranscriptRef.current = '';
        setTranscript(finalTranscriptRef.current);
        console.log('Speech recognition stopped gracefully');
      } catch (error) {
        console.log('Error stopping speech recognition:', error);
        setIsListening(false);
      }
    }
  }, [isListening]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
  }, []);

  useEffect(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
    }
  }, [isSupported]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    transcript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error,
  };
};

