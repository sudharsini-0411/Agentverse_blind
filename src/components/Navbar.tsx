import React, { useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { PageRoute } from '../types';
import { 
  Navigation, 
  Eye, 
  Mic, 
  MapPin, 
  AlertOctagon, 
  Settings, 
  User, 
  LayoutDashboard, 
  Home, 
  LogIn, 
  LogOut, 
  Menu, 
  X,
  Scan
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentPage, setCurrentPage, isLoggedIn, logout, speak, settings } = useAccessibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: PageRoute; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live-navigation', label: 'Live Navigation', icon: Navigation },
    { id: 'object-detection', label: 'Camera Vision', icon: Scan },
    { id: 'voice-assistant', label: 'Voice AI', icon: Mic },
    { id: 'nearby-services', label: 'Nearby Safe Places', icon: MapPin },
    { id: 'emergency-sos', label: 'SOS Alert', icon: AlertOctagon },
    { id: 'accessibility-settings', label: 'Settings', icon: Settings },
    { id: 'user-profile', label: 'Profile', icon: User },
  ];

  const handleNavClick = (page: PageRoute, label: string) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    speak(`Navigating to ${label} page.`);
  };

  const getFontSizeClass = () => {
    if (settings.fontSize === 'large') return 'text-base';
    if (settings.fontSize === 'xlarge') return 'text-lg';
    return 'text-sm';
  };

  return (
    <header className="bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white sticky top-[41px] z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand Name */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group" 
            onClick={() => handleNavClick('landing', 'Home Landing')}
            id="nav-logo"
            role="button"
            tabIndex={0}
            aria-label="VisionGuide AI logo - Click to go to Home Page"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform border border-blue-400/30">
              <Eye className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-200 to-white">
                  VisionGuide
                </span>
                <span className="px-2 py-0.5 text-xs font-bold bg-blue-500/20 border border-blue-400/40 text-blue-300 rounded-md">
                  AI
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium tracking-wide">
                Assistive Vision & Sound Guidance
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1" aria-label="Primary Navigation">
            {isLoggedIn ? (
              navItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-item-${item.id}`}
                    onClick={() => handleNavClick(item.id, item.label)}
                    className={`flex items-center px-3.5 py-2.5 rounded-xl font-bold transition-all ${getFontSizeClass()} ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <IconComponent className="w-4 h-4 mr-2" />
                    <span>{item.label}</span>
                  </button>
                );
              })
            ) : (
              <button
                id="nav-item-landing"
                onClick={() => handleNavClick('landing', 'Home')}
                className="flex items-center px-4 py-2 text-slate-200 hover:text-white font-bold"
              >
                <Home className="w-4 h-4 mr-2" />
                <span>Home</span>
              </button>
            )}
          </nav>

          {/* Auth Action Button */}
          <div className="hidden lg:flex items-center space-x-3">
            {isLoggedIn ? (
              <button
                id="btn-nav-logout"
                onClick={logout}
                className="flex items-center px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl border border-slate-700 transition-colors"
                aria-label="Log Out of account"
              >
                <LogOut className="w-4 h-4 mr-2 text-red-400" />
                <span>Log Out</span>
              </button>
            ) : (
              <button
                id="btn-nav-login"
                onClick={() => handleNavClick('auth', 'Authentication')}
                className="flex items-center px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl shadow-lg shadow-blue-600/30 border border-blue-400 transition-colors"
                aria-label="Log In or Sign Up"
              >
                <LogIn className="w-4 h-4 mr-2" />
                <span>Sign In / Join</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              id="btn-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-3 rounded-xl bg-slate-800 text-slate-200 hover:text-white border border-slate-700"
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 py-6 space-y-2 animate-in slide-in-from-top-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
            Navigation Menu
          </p>
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id, item.label)}
                className={`flex items-center w-full px-4 py-3.5 rounded-xl text-left font-bold transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white border border-blue-400'
                    : 'text-slate-200 bg-slate-800/60 hover:bg-slate-800'
                }`}
              >
                <IconComponent className="w-5 h-5 mr-3 text-blue-400" />
                <span className="text-base">{item.label}</span>
              </button>
            );
          })}
          
          <div className="pt-4 border-t border-slate-800">
            {isLoggedIn ? (
              <button
                onClick={logout}
                className="flex items-center justify-center w-full py-3.5 bg-red-950/40 border border-red-800 text-red-300 font-bold rounded-xl"
              >
                <LogOut className="w-5 h-5 mr-2" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={() => handleNavClick('auth', 'Authentication')}
                className="flex items-center justify-center w-full py-3.5 bg-blue-600 text-white font-extrabold rounded-xl"
              >
                <LogIn className="w-5 h-5 mr-2" />
                <span>Sign In / Sign Up</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
