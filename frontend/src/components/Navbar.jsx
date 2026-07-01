import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, GraduationCap, Percent, School, ListChecks, BarChart2 } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', path: '/', icon: GraduationCap },
    { name: 'Predict', path: '/predict', icon: Percent },
    { name: 'Colleges', path: '/colleges', icon: School },
    { name: 'Strategy Guide', path: '/strategy-guide', icon: BarChart2 },
  ];

  const activeStyle = "text-white bg-white/10 border-white/20 font-semibold";
  const inactiveStyle = "text-slate-400 hover:text-white hover:bg-white/5 border-transparent transition-all duration-300";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'nav-scrolled' : 'nav-transparent'}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / App Name */}
          <div className="flex items-center">
            <NavLink to="/" className="flex items-center space-x-2 text-white font-extrabold text-lg tracking-tight group">
              <span className="p-1.5 bg-white rounded-lg">
                <GraduationCap className="h-5 w-5 text-black" />
              </span>
              <span className="text-white font-semibold">
                QuotaFinder
              </span>
            </NavLink>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                        isActive ? activeStyle : inactiveStyle
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 mr-1.5" />
                    {item.name}
                  </NavLink>
                );
              })}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 focus:outline-none transition-colors duration-200"
              aria-expanded={isOpen}
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden transition-all duration-200 ease-in-out ${
          isOpen ? 'max-h-screen opacity-100 border-t border-white/10' : 'max-h-0 opacity-0 overflow-hidden'
        }`}
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-[#0a0a0a] border-b border-white/10">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center px-4 py-2.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                    isActive ? activeStyle : inactiveStyle
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 mr-2" />
                {item.name}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
