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
      };
    }

    switch (variant) {
      case 'primary':
        return {
          bg: '#051c2c',
          hover: '#003057',
          text: '#ffffff',
        };
      case 'secondary':
        return {
          bg: '#e8e8e8',
          hover: '#d9d9d6',
          text: '#051c2c',
        };
      case 'danger':
        return {
          bg: '#dc2626',
          hover: '#b91c1c',
          text: '#ffffff',
        };
      default:
        return {
          bg: '#051c2c',
          hover: '#003057',
          text: '#ffffff',
        };
    }
  };

  const colors = getColors();

  return (
    <button
      {...props}
      disabled={disabled}
      className={`font-bold py-3 px-6 shadow-lg transition-colors duration-200 uppercase ${
        fullWidth ? 'w-full' : ''
      } ${disabled ? 'cursor-not-allowed' : ''} ${className}`}
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderRadius: '2px',
        border: 'none',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = colors.hover;
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = colors.bg;
      }}
    >
      {children}
    </button>
  );
}
