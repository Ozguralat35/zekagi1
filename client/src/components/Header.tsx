
import React from 'react';
import { Moon, Sun, Brain, Menu, X } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useCallback } from 'react';
import { useIsMobile } from '../hooks/use-mobile';
import { useEffect } from 'react';

interface HeaderProps {
  onToggleMenu?: () => void;
  isMenuOpen?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onToggleMenu, isMenuOpen }) => {
  // Tema değiştirme - güçlendirilmiş
  const { isDarkMode, toggleTheme } = useTheme();

  // Tema değişikliğini konsola kaydet (hata ayıklama)
  useEffect(() => {
    console.log(`Header bileşeni tema durumu: ${isDarkMode ? 'Koyu' : 'Açık'}`);
  }, [isDarkMode]);
  
  const isMobile = useIsMobile();

  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto responsive-padding py-3 sm:py-4">
        <div className="flex justify-between items-center">
          {/* Logo ve Başlık - Responsive */}
          <div className="flex items-center space-x-2 sm:space-x-3 animate-fade-in">
            <div className="relative transform hover:scale-110 transition-all duration-500 hover:rotate-12">
              <Brain className="w-7 h-7 sm:w-9 sm:h-9 text-blue-500 dark:text-blue-400 animate-pulse" />
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full opacity-20 animate-pulse"></div>
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent animate-pulse">
                NöroBot
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate animate-fade-in">
                {isMobile ? '🤖 AI Sohbet Asistanı' : '🧠 Sinir ağı tabanlı Türkçe sohbet asistanı'}
              </p>
            </div>
          </div>

          {/* Sağ taraf kontrolleri - Responsive */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Tema değiştirme butonu - güçlendirilmiş görünürlük */}
            <button 
              onClick={toggleTheme}
              className="custom-button primary relative p-2 sm:p-2.5 rounded-full transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-sm"
              aria-label={isDarkMode ? "Açık Tema'ya Geç" : "Koyu Tema'ya Geç"}
              title={isDarkMode ? "Açık Tema'ya Geç" : "Koyu Tema'ya Geç"}
            >
              {isDarkMode ? (
                <Sun className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground animate-pulse-slow" />
              ) : (
                <Moon className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />
              )}
              {/* Tema durumu göstergesi */}
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            </button>

            {/* Mobil menü toggle - sadece mobile'da görünür */}
            {isMobile && onToggleMenu && (
              <button
                onClick={onToggleMenu}
                className="custom-button secondary p-2 rounded-full transition-all duration-300 transform hover:rotate-12"
                aria-label={isMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
              >
                {isMenuOpen ? (
                  <X className="w-4 h-4 text-destructive" />
                ) : (
                  <Menu className="w-4 h-4 text-primary" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
