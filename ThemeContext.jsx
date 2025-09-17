import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'light';
  });

  const [fontSize, setFontSize] = useState(() => {
    const savedFontSize = localStorage.getItem('fontSize');
    return savedFontSize ? parseInt(savedFontSize) : 16;
  });

  const [lineHeight, setLineHeight] = useState(() => {
    const savedLineHeight = localStorage.getItem('lineHeight');
    return savedLineHeight ? parseFloat(savedLineHeight) : 1.6;
  });

  useEffect(() => {
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--reading-font-size', `${fontSize}px`);
    localStorage.setItem('fontSize', fontSize.toString());
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.style.setProperty('--reading-line-height', lineHeight.toString());
    localStorage.setItem('lineHeight', lineHeight.toString());
  }, [lineHeight]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const increaseFontSize = () => {
    setFontSize(prev => Math.min(prev + 2, 24));
  };

  const decreaseFontSize = () => {
    setFontSize(prev => Math.max(prev - 2, 12));
  };

  const increaseLineHeight = () => {
    setLineHeight(prev => Math.min(prev + 0.1, 2.0));
  };

  const decreaseLineHeight = () => {
    setLineHeight(prev => Math.max(prev - 0.1, 1.2));
  };

  const value = {
    theme,
    fontSize,
    lineHeight,
    toggleTheme,
    increaseFontSize,
    decreaseFontSize,
    increaseLineHeight,
    decreaseLineHeight
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

