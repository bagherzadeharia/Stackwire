import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  CodeXml,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SafeImage } from './SafeImage';

export type AppRouteTab =
  | 'home'
  | 'posts'
  | 'categories'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'copyright'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reset-password-confirm'
  | 'activation-confirm'
  | 'profile'
  | 'error';

interface NavbarProps {
  activeTab: AppRouteTab;
  setActiveTab: (tab: AppRouteTab) => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenSearch,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors ${
        mobileMenuOpen
          ? 'bg-white dark:bg-zinc-950'
          : 'backdrop-blur-md bg-white/90 dark:bg-zinc-950/90'
      }`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-clip">
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 h-16 min-w-0">
          {/* Zone 1: Single Brand Wordmark in Space Grotesk font */}
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                setActiveTab('home');
                setMobileMenuOpen(false);
              }}
              className="group flex items-center gap-2 sm:gap-2.5 text-left focus:outline-none min-w-0"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <CodeXml className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap truncate font-['Space_Grotesk']">
                Stackwire
              </span>
            </a>
          </div>

          {/* Zone 2: 4 single-line clean nav links (Home, Posts, About, Contact) */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium shrink-0">
            <button
              onClick={() => setActiveTab('home')}
              className={`whitespace-nowrap transition-colors py-1 ${
                activeTab === 'home'
                  ? 'text-zinc-950 dark:text-white font-semibold border-b-2 border-indigo-600 dark:border-indigo-400'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Home
            </button>
            <a
              href="/posts"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                setActiveTab('posts');
              }}
              className={`whitespace-nowrap transition-colors py-1 ${
                activeTab === 'posts'
                  ? 'text-zinc-950 dark:text-white font-semibold border-b-2 border-indigo-600 dark:border-indigo-400'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Posts
            </a>
            <a
              href="/about-us"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                setActiveTab('about');
              }}
              className={`whitespace-nowrap transition-colors py-1 cursor-pointer ${
                activeTab === 'about'
                  ? 'text-zinc-950 dark:text-white font-semibold border-b-2 border-indigo-600 dark:border-indigo-400'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              About Us
            </a>
            <a
              href="/contact-us"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                setActiveTab('contact');
              }}
              className={`whitespace-nowrap transition-colors py-1 cursor-pointer ${
                activeTab === 'contact'
                  ? 'text-zinc-950 dark:text-white font-semibold border-b-2 border-indigo-600 dark:border-indigo-400'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Contact Us
            </a>
          </nav>

          {/* Zone 3: 1 primary action + controls */}
          <div className="flex items-center gap-1 sm:gap-2 lg:gap-3 shrink-0">
            {/* Search quick button */}
            <button
              onClick={onOpenSearch}
              className="p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              aria-label="Search articles"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* User Auth Zone */}
            {isAuthenticated && user ? (
              <div className="relative hidden sm:block">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 sm:gap-2 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none"
                >
                  <SafeImage
                    src={user.avatar}
                    alt={user.first_name}
                    fallbackVariant="avatar"
                    fallbackText={`${user.first_name} ${user.last_name}`.trim() || user.username}
                    className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                  />
                  <span className="hidden sm:inline text-xs font-medium text-zinc-800 dark:text-zinc-200 max-w-[100px] truncate">
                    {user.first_name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-2rem)] rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-zinc-100 dark:border-zinc-800">
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate font-mono">
                        @{user.username}
                      </p>
                    </div>

                    <a
                      href="/user-profile"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        setActiveTab('profile');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Account Profile</span>
                    </a>

                    <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />

                    <button
                      onClick={async () => {
                        await logout();
                        setUserDropdownOpen(false);
                        setActiveTab('home');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <a
                href="/login"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  setActiveTab('login');
                }}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'login'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
                aria-label="Sign in"
                title="Sign in"
              >
                <LogIn className="w-4 h-4" />
              </a>
            )}

            {/* Mobile & Tablet Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Full-screen phone & tablet navigation drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-x-0 top-[65px] bottom-0 z-50 w-full bg-white dark:bg-zinc-950 px-6 py-6 flex flex-col justify-between overflow-x-hidden overflow-y-auto">
            <div className="flex flex-col gap-2">
              <a
                href="/"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  setActiveTab('home');
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-4 py-3.5 text-base font-semibold rounded-xl transition-colors ${
                  activeTab === 'home'
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                    : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                Home
              </a>
              <a
                href="/posts"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  setActiveTab('posts');
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-4 py-3.5 text-base font-semibold rounded-xl transition-colors ${
                  activeTab === 'posts'
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                    : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                Posts
              </a>
              <a
                href="/about-us"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  setActiveTab('about');
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-4 py-3.5 text-base font-semibold rounded-xl transition-colors ${
                  activeTab === 'about'
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                    : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                About Us
              </a>
              <a
                href="/contact-us"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  setActiveTab('contact');
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-4 py-3.5 text-base font-semibold rounded-xl transition-colors ${
                  activeTab === 'contact'
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                    : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                Contact Us
              </a>
            </div>

            <div className="border-t border-zinc-200/80 dark:border-zinc-800/80 pt-5 mt-6 flex flex-col gap-2.5">
              {isAuthenticated && user ? (
                <>
                  <a
                    href="/user-profile"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      setActiveTab('profile');
                      setMobileMenuOpen(false);
                    }}
                    className="text-left px-4 py-3 text-sm font-semibold rounded-xl text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    Account Profile
                  </a>
                  <button
                    onClick={async () => {
                      await logout();
                      setMobileMenuOpen(false);
                      setActiveTab('home');
                    }}
                    className="text-left px-4 py-3 text-sm font-semibold rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <a
                    href="/login"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      setActiveTab('login');
                      setMobileMenuOpen(false);
                    }}
                    className="text-center px-4 py-3 text-sm font-semibold rounded-xl text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    Sign In
                  </a>
                  <a
                    href="/signup"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      setActiveTab('signup');
                      setMobileMenuOpen(false);
                    }}
                    className="text-center px-4 py-3 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Sign Up
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
