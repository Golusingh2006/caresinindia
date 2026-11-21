import React from 'react';
import logo from '../../assets/logo.svg';

/**
 * Centered Logo Loader Component
 * Displays the Care in India brand logo centered within an animated medical spinner.
 *
 * @param {string} text - Primary loading label
 * @param {string} subtext - Optional helper description
 * @param {boolean} fullScreen - If true, displays as a fixed full-screen overlay
 * @param {'sm' | 'md' | 'lg'} size - Scale of the loader
 * @param {string} className - Additional CSS classes
 */
const Loader = ({
  text = 'Loading...',
  subtext,
  fullScreen = false,
  size = 'md',
  className = '',
}) => {
  const sizeMap = {
    sm: {
      ring: 'h-20 w-20',
      logoBox: 'h-12 w-12',
      logo: 'h-6 w-auto',
      textSize: 'text-xs',
    },
    md: {
      ring: 'h-28 w-28',
      logoBox: 'h-18 w-18',
      logo: 'h-10 w-auto',
      textSize: 'text-sm',
    },
    lg: {
      ring: 'h-36 w-36',
      logoBox: 'h-24 w-24',
      logo: 'h-14 w-auto',
      textSize: 'text-base',
    },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  const content = (
    <div className={`flex flex-col items-center justify-center text-center select-none ${className}`}>
      {/* Centralized Logo & Spinner Ring */}
      <div className="relative flex items-center justify-center">
        {/* Ambient Gradient Glow Aura */}
        <div
          className={`absolute rounded-full bg-gradient-to-tr from-blue-500/20 via-emerald-400/25 to-teal-500/20 blur-xl animate-pulse ${currentSize.ring}`}
        />

        {/* Outer Circular Gradient Spinner Ring */}
        <div
          className={`rounded-full border-3 border-slate-100 border-t-[#14345B] border-r-[#16D5A2] animate-spin ${currentSize.ring}`}
          style={{ animationDuration: '1.2s' }}
        />

        {/* Center Circular Badge Housing Brand Logo */}
        <div
          className={`absolute flex items-center justify-center rounded-full bg-white shadow-md border border-slate-100/80 p-2.5 transition-transform ${currentSize.logoBox}`}
        >
          <img
            src={logo}
            alt="Care in India"
            className={`object-contain animate-pulse ${currentSize.logo}`}
            style={{ animationDuration: '1.8s' }}
          />
        </div>
      </div>

      {/* Loading Text with Animated Dots */}
      {text && (
        <div className="mt-5 flex items-center justify-center gap-1.5">
          <span className={`font-bold text-slate-800 tracking-tight ${currentSize.textSize}`}>
            {text}
          </span>
          <span className="flex items-center gap-0.5 text-emerald-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
          </span>
        </div>
      )}

      {/* Optional Subtext */}
      {subtext && (
        <p className="mt-1 text-xs text-slate-500 max-w-xs leading-relaxed">
          {subtext}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-md transition-all">
        {content}
      </div>
    );
  }

  return (
    <div className="flex min-h-[360px] w-full items-center justify-center py-12 px-4">
      {content}
    </div>
  );
};

export default Loader;
