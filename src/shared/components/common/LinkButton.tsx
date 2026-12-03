import React from 'react';

interface LinkButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  underline?: boolean;
}

export const LinkButton: React.FC<LinkButtonProps> = ({
  onClick,
  children,
  className = '',
  underline = false,
}) => {
  return (
    <button
      onClick={onClick}
      className={`text-blue-600 hover:text-blue-800 ${
        underline ? 'hover:underline' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
};