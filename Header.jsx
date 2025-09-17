import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { 
  SunIcon, 
  MoonIcon, 
  UserIcon, 
  BookOpenIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <BookOpenIcon className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">小說閱讀平台</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-foreground hover:text-primary transition-colors">
              首頁
            </Link>
            <Link to="/novels" className="text-foreground hover:text-primary transition-colors">
              小說列表
            </Link>
            {isAuthenticated && (
              <Link to="/profile" className="text-foreground hover:text-primary transition-colors">
                個人中心
              </Link>
            )}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="p-2"
            >
              {theme === 'light' ? (
                <MoonIcon className="h-5 w-5" />
              ) : (
                <SunIcon className="h-5 w-5" />
              )}
            </Button>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  歡迎，{user?.username}
                </span>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  登出
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">登入</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/register">註冊</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden p-2"
            onClick={toggleMenu}
          >
            {isMenuOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-border pt-4">
            <nav className="flex flex-col space-y-4">
              <Link 
                to="/" 
                className="text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                首頁
              </Link>
              <Link 
                to="/novels" 
                className="text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                小說列表
              </Link>
              {isAuthenticated && (
                <Link 
                  to="/profile" 
                  className="text-foreground hover:text-primary transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  個人中心
                </Link>
              )}
              
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleTheme}
                  className="p-2"
                >
                  {theme === 'light' ? (
                    <>
                      <MoonIcon className="h-5 w-5 mr-2" />
                      深色模式
                    </>
                  ) : (
                    <>
                      <SunIcon className="h-5 w-5 mr-2" />
                      淺色模式
                    </>
                  )}
                </Button>
              </div>

              {isAuthenticated ? (
                <div className="flex flex-col space-y-2 pt-2">
                  <span className="text-sm text-muted-foreground">
                    歡迎，{user?.username}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    登出
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col space-y-2 pt-2">
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/login" onClick={() => setIsMenuOpen(false)}>登入</Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link to="/register" onClick={() => setIsMenuOpen(false)}>註冊</Link>
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;

