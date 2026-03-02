'use client';

import { ButtonHTMLAttributes } from 'react';

interface WharfsideButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
}

export default function WharfsideButton({
  variant = 'primary',
  fullWidth = false,
  children,
  className = '',
  disabled,
  ...props
}: WharfsideButtonProps) {
  const getColors = () => {
    if (disabled) {
      return {
        bg: '#9ca3af',
        hover: '#9ca3af',
        text: '#ffffff',
        border: '#9ca3af',
      };
    }

    switch (variant) {
      case 'primary':
        return {
          bg: '#051c2c',
          hover: '#f3d54e',
          text: '#ffffff',
          border: '#051c2c',
        };
      case 'secondary':
        return {
          bg: '#f3d54e',
          hover: '#051c2c',
          text: '#051c2c',
          border: '#f3d54e',
        };
      case 'danger':
        return {
          bg: '#dc2626',
          hover: '#b91c1c',
          text: '#ffffff',
          border: '#dc2626',
        };
      default:
        return {
          bg: '#051c2c',
          hover: '#f3d54e',
          text: '#ffffff',
          border: '#051c2c',
        };
    }
  };

  const colors = getColors();

  return (
    <button
      {...props}
      disabled={disabled}
      className={`font-bold py-3 px-6 transition-all duration-200 uppercase ${
        fullWidth ? 'w-full' : ''
      } ${disabled ? 'cursor-not-allowed' : ''} ${className}`}
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderRadius: '0',
        border: `2px solid ${colors.border}`,
        fontSize: '14px',
        fontWeight: 700,
        letterSpacing: '0.5px',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = colors.hover;
          e.currentTarget.style.borderColor = colors.hover;
          if (variant === 'primary') {
            e.currentTarget.style.color = '#ffffff';
          }
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = colors.bg;
        e.currentTarget.style.borderColor = colors.border;
        e.currentTarget.style.color = colors.text;
      }}
    >
      {children}
    </button>
  );
}
