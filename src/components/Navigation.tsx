import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

const Navigation: React.FC = () => {
  const router = useRouter();

  const isActive = (path: string) => {
    return router.pathname === path;
  };

  return (
    <nav className="glass-panel border-b border-studio-border">
      <div className="container-studio">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-accent-gradient rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="heading-tertiary gradient-text">MixxClub</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              href="/" 
              className={`text-sm font-medium transition-all duration-300 ${
                isActive('/') 
                  ? 'text-primary-400' 
                  : 'text-studio-textSecondary hover:text-studio-text'
              }`}
            >
              Home
            </Link>
            <Link 
              href="/studio" 
              className={`text-sm font-medium transition-all duration-300 ${
                isActive('/studio') 
                  ? 'text-primary-400' 
                  : 'text-studio-textSecondary hover:text-studio-text'
              }`}
            >
              Studio
            </Link>
            <Link 
              href="/about" 
              className={`text-sm font-medium transition-all duration-300 ${
                isActive('/about') 
                  ? 'text-primary-400' 
                  : 'text-studio-textSecondary hover:text-studio-text'
              }`}
            >
              About
            </Link>
          </div>

          {/* CTA Button */}
          <div className="flex items-center space-x-4">
            <Link href="/studio">
              <button className="btn-primary text-sm px-4 py-2">
                Enter The Lab
              </button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden w-8 h-8 glass-panel border border-studio-border rounded flex items-center justify-center">
            <span className="text-studio-text">☰</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
