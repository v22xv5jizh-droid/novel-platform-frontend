import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NovelListPage from './pages/NovelListPage';
import NovelDetailPage from './pages/NovelDetailPage';
import ChapterReaderPage from './pages/ChapterReaderPage';
import CharacterListPage from './pages/CharacterListPage';
import UserProfilePage from './pages/UserProfilePage';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="novels" element={<NovelListPage />} />
              <Route path="novels/:novelId" element={<NovelDetailPage />} />
              <Route path="novels/:novelId/chapters/:chapterId" element={<ChapterReaderPage />} />
              <Route path="novels/:novelId/characters" element={<CharacterListPage />} />
              <Route path="profile" element={<UserProfilePage />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
