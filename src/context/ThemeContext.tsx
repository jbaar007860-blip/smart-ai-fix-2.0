import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'dark' | 'light';
export type AnimPreset = 'emerald' | 'gold' | 'neon' | 'cyberpunk';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  animPreset: AnimPreset;
  setAnimPreset: (preset: AnimPreset) => void;
  animSpeed: number; // 0.2 to 3.0
  setAnimSpeed: (speed: number) => void;
  particlesCount: number; // 10 to 120
  setParticlesCount: (count: number) => void;
  interactiveConnections: boolean;
  setInteractiveConnections: (enabled: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'dark';
  });

  const [animPreset, setAnimPreset] = useState<AnimPreset>(() => {
    return (localStorage.getItem('anim_preset') as AnimPreset) || 'emerald';
  });

  const [animSpeed, setAnimSpeed] = useState<number>(() => {
    return parseFloat(localStorage.getItem('anim_speed') || '1.0');
  });

  const [particlesCount, setParticlesCount] = useState<number>(() => {
    return parseInt(localStorage.getItem('particles_count') || '45', 10);
  });

  const [interactiveConnections, setInteractiveConnections] = useState<boolean>(() => {
    return (localStorage.getItem('interactive_connections') !== 'false');
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return (localStorage.getItem('sound_enabled') !== 'false');
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.classList.remove('light-mode');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('anim_preset', animPreset);
    localStorage.setItem('anim_speed', animSpeed.toString());
    localStorage.setItem('particles_count', particlesCount.toString());
    localStorage.setItem('interactive_connections', interactiveConnections.toString());
    localStorage.setItem('sound_enabled', soundEnabled.toString());
  }, [animPreset, animSpeed, particlesCount, interactiveConnections, soundEnabled]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      toggleTheme,
      animPreset,
      setAnimPreset,
      animSpeed,
      setAnimSpeed,
      particlesCount,
      setParticlesCount,
      interactiveConnections,
      setInteractiveConnections,
      soundEnabled,
      setSoundEnabled
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
