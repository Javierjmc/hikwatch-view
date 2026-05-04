"use client";

import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { useEffect, useState } from "react";

export const ThemeToggle = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Evitar hidratación incorrecta
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button className="flex items-center gap-2 px-3 py-2 glass rounded-lg border border-gray-500/30 opacity-50 cursor-not-allowed">
        <div className="w-4 h-4 rounded-full bg-gray-400/50 animate-pulse" />
        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">...</span>
      </button>
    );
  }

  const currentTheme = resolvedTheme || theme;

  const getThemeIcon = () => {
    if (currentTheme === "dark") {
      return <Moon className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300 transition-colors" />;
    }
    return <Sun className="w-4 h-4 text-amber-500 dark:text-amber-200 group-hover:text-amber-700 dark:text-amber-300 transition-colors" />;
  };

  const getThemeLabel = () => {
    if (currentTheme === "dark") return "Oscuro";
    return "Claro";
  };

  const toggleTheme = () => {
    if (theme === "system") {
      // Si está en sistema, alternar según el tema resuelto
      setTheme(currentTheme === "dark" ? "light" : "dark");
    } else {
      // Alternar entre claro y oscuro
      setTheme(theme === "dark" ? "light" : "dark");
    }
  };

  const cycleTheme = () => {
    // Ciclo: system -> light -> dark -> system
    if (theme === "system") {
      setTheme("light");
    } else if (theme === "light") {
      setTheme("dark");
    } else {
      setTheme("system");
    }
  };

  return (
    <button
      onClick={toggleTheme}
      onContextMenu={(e) => {
        e.preventDefault();
        cycleTheme();
      }}
      className="flex items-center gap-2 px-3 py-2 glass rounded-lg hover:bg-slate-100 dark:bg-slate-800/300/20 transition-all duration-300 group border border-gray-500/30"
      title={`Tema: ${theme === "system" ? "Sistema" : theme === "dark" ? "Oscuro" : "Claro"} (Click derecho para ciclo: Sistema/Claro/Oscuro)`}
    >
      {getThemeIcon()}
      <span className="text-xs text-slate-400 dark:text-slate-500 group-hover:text-slate-400 transition-colors font-medium">
        {getThemeLabel()}
      </span>
      {theme === "system" && (
        <Monitor className="w-3 h-3 text-slate-400 dark:text-slate-500" />
      )}
    </button>
  );
};
