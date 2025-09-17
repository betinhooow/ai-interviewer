import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { AuthProvider } from './contexts/AuthContext';
import { InterviewProvider } from './contexts/InterviewContext';
import { GlobalStyles } from './styles/GlobalStyles';
import { theme } from './styles/theme';
import Login from './components/Login';
import Register from './components/Register';
import InterviewDashboard from './components/InterviewDashboard';
import InterviewResults from './components/InterviewResults';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <AuthProvider>
        <InterviewProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Navigate to="/interviews" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/interviews"
                element={
                  <ProtectedRoute>
                    <InterviewDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/results/:id"
                element={
                  <ProtectedRoute>
                    <InterviewResults />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Router>
        </InterviewProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;