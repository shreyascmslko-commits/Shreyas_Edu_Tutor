import React, { useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { LogIn, Mail, Menu, Moon, Search, Sun, UserCheck, X } from 'lucide-react';
import { AppRoute, StudentAccountProfile } from '../types/conceptverse';

interface LayoutShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  studentProfile: StudentAccountProfile | null;
  onOpenSearch: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'labs', label: 'Virtual Labs' },
  { id: 'practice', label: 'Practice' },
  { id: 'studio', label: 'Studio & AI' },
];

export function LayoutShell({
  activeRoute,
  onNavigate,
  isDark,
  onToggleTheme,
  studentProfile,
  onOpenSearch,
  children,
}: LayoutShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const firstName = studentProfile?.displayName?.split(' ')[0] || 'Account';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#070B14]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNav('landing')}
            className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 cursor-pointer"
          >
            ConceptVerse
          </button>

          {/* Zone 2: 5 clean single-line text nav links with animated shared underline */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const active =
                activeRoute === item.id || (item.id === 'studio' && activeRoute === 'discovery');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative text-sm font-medium whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-sky-600 dark:text-sky-400'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-sky-600 dark:bg-sky-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Student Login / Signed-In Account) + mobile drawer trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap shrink-0 max-w-[170px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 cursor-pointer"
            >
              {studentProfile ? (
                <>
                  <UserCheck className="w-4 h-4 shrink-0" />
                  <span className="truncate">{firstName}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Student Login</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Hairline animated reading/scroll progress indicator */}
        <motion.div
          style={{ scaleX: smoothScaleX, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500"
        />
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="md:hidden fixed inset-x-0 top-16 z-30 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] px-4 py-4 shadow-xl"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav('landing')}
              className={`text-left px-3 py-3 rounded-lg text-sm font-medium ${
                activeRoute === 'landing'
                  ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-left px-3 py-3 rounded-lg text-sm font-medium ${
                  activeRoute === item.id
                    ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('discovery')}
              className={`text-left px-3 py-3 rounded-lg text-sm font-medium ${
                activeRoute === 'discovery'
                  ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              Concept Map & Glossary
            </button>
            <button
              type="button"
              onClick={() => handleNav('login')}
              className={`text-left px-3 py-3 rounded-lg text-sm font-semibold ${
                activeRoute === 'login'
                  ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                  : 'text-sky-600 dark:text-sky-400'
              }`}
            >
              {studentProfile ? `Student Account (${firstName})` : 'Student Login & Cloud Sync'}
            </button>
            <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSearch();
                }}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                <Search className="w-3.5 h-3.5" /> Quick Search
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full overflow-x-clip">{children}</main>

      {/* Clean Editorial Footer */}
      <footer className="no-print border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#090E1A] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 space-y-3">
              <p className="font-display text-lg font-bold text-slate-950 dark:text-white">ConceptVerse</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                Founded by Shreyas Chaturvedi (Class 9, City Montessori School, Lucknow, India · ICSE 2026–27). Built to help school students understand, experiment, and discover across Science, Mathematics, Humanities, and Robotics.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sign in with your Google student account to sync your progress, notes, flashcards, and resume point across sessions.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Explore Platform</p>
              <div className="flex flex-col items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                <button type="button" onClick={() => handleNav('subjects')} className="hover:text-sky-600 dark:hover:text-sky-400">Subject Universe</button>
                <button type="button" onClick={() => handleNav('labs')} className="hover:text-sky-600 dark:hover:text-sky-400">31 Virtual Laboratories</button>
                <button type="button" onClick={() => handleNav('discovery')} className="hover:text-sky-600 dark:hover:text-sky-400">Concept Map, Glossary & Pathways</button>
                <button type="button" onClick={() => handleNav('studio')} className="hover:text-sky-600 dark:hover:text-sky-400">Invention & AI Study Studio</button>
                <button type="button" onClick={() => handleNav('login')} className="hover:text-sky-600 dark:hover:text-sky-400">Student Login & Profile</button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Workspace & Contact</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
                  {isDark ? 'Daylight Mode' : 'Observatory Dark'}
                </button>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors"
                >
                  <Search className="w-3.5 h-3.5" />
                  Quick Jump (⌘K)
                </button>
              </div>
              <a
                href="mailto:shreyas.cms.lko@gmail.com"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-600 dark:text-sky-400 hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                shreyas.cms.lko@gmail.com
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
