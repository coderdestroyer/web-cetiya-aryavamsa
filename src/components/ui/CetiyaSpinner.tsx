'use client'

import React from 'react'

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type SpinnerVariant = 'brand' | 'white' | 'gold' | 'blue'

interface CetiyaSpinnerProps {
  size?: SpinnerSize
  variant?: SpinnerVariant
  label?: string
  sublabel?: string
  fullPage?: boolean
  card?: boolean
  className?: string
}

export function CetiyaSpinner({
  size = 'sm',
  variant = 'brand',
  label,
  sublabel,
  fullPage = false,
  card = false,
  className = '',
}: CetiyaSpinnerProps) {
  // Dimension mappings
  const sizeClasses: Record<SpinnerSize, string> = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
    xl: 'w-14 h-14',
  }

  // Variant color mappings (Outer Ring / Inner Ring)
  const variantStyles: Record<
    SpinnerVariant,
    { outer: string; inner: string; center?: string }
  > = {
    brand: {
      outer: 'text-aryavamsa-gold',
      inner: 'text-cetiya-blue',
      center: 'text-aryavamsa-gold-dark',
    },
    white: {
      outer: 'text-white',
      inner: 'text-white/70',
      center: 'text-white/90',
    },
    gold: {
      outer: 'text-aryavamsa-gold',
      inner: 'text-aryavamsa-gold-light',
      center: 'text-aryavamsa-gold-dark',
    },
    blue: {
      outer: 'text-cetiya-blue-light',
      inner: 'text-cetiya-blue',
      center: 'text-cetiya-blue-dark',
    },
  }

  const { outer, inner, center } = variantStyles[variant] || variantStyles.brand

  // The Pure Dual-Ring Core
  const spinnerCore = (
    <div
      role="status"
      aria-label={label || 'Memuat...'}
      className={`relative inline-flex items-center justify-center shrink-0 ${sizeClasses[size]} ${className}`}
    >
      {/* 1. Outer Ring: Rotating Clockwise (Aryavamsa Gold) */}
      <svg
        className={`absolute inset-0 w-full h-full animate-spin ${outer}`}
        style={{ animationDuration: '1.2s' }}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle background guide track */}
        <circle
          cx="24"
          cy="24"
          r="20"
          stroke="currentColor"
          strokeWidth="3.2"
          opacity="0.18"
        />
        {/* Rotating arc */}
        <circle
          cx="24"
          cy="24"
          r="20"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="72 55"
        />
      </svg>

      {/* 2. Inner Ring: Rotating Counter-Clockwise (Cetiya Blue) */}
      <svg
        className={`absolute inset-[15%] w-[70%] h-[70%] animate-spin-reverse ${inner}`}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle background guide track */}
        <circle
          cx="16"
          cy="16"
          r="11.5"
          stroke="currentColor"
          strokeWidth="2.8"
          opacity="0.16"
        />
        {/* Rotating counter arc */}
        <circle
          cx="16"
          cy="16"
          r="11.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray="40 32"
        />
      </svg>

      {/* 3. Subtle Center Pearl / Point for sizes md and up */}
      {(size === 'lg' || size === 'xl') && (
        <span
          className={`w-2 h-2 rounded-full ${center || outer} animate-pulse shadow-sm`}
        />
      )}
    </div>
  )

  // Full-page overlay mode
  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
        <div className="p-8 rounded-3xl bg-surface border border-border-subtle shadow-xl flex flex-col items-center text-center space-y-4 max-w-sm w-full font-sans">
          {spinnerCore}
          {label && (
            <div className="space-y-1">
              <p className="font-serif text-lg font-bold text-cetiya-blue-dark">
                {label}
              </p>
              {sublabel && (
                <p className="text-xs text-foreground/70 leading-relaxed font-sans">
                  {sublabel}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Card container mode
  if (card) {
    return (
      <div className="p-8 rounded-3xl bg-surface border border-border-subtle shadow-xs flex flex-col items-center justify-center text-center space-y-3 font-sans">
        {spinnerCore}
        {label && (
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-semibold text-cetiya-blue-dark">
              {label}
            </p>
            {sublabel && (
              <p className="text-[11px] text-foreground/60">{sublabel}</p>
            )}
          </div>
        )}
      </div>
    )
  }

  // Inline with optional label (e.g. inside a button or list item)
  if (label) {
    return (
      <div className="inline-flex items-center gap-2">
        {spinnerCore}
        <span className="text-inherit">{label}</span>
      </div>
    )
  }

  return spinnerCore
}
