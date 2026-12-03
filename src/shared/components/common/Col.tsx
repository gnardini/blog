import { DetailedHTMLProps, HTMLAttributes, MouseEventHandler, ReactNode } from 'react';

interface Props {
  className?: string;
  centerItems?: boolean;
  children: ReactNode;
  onClick?: MouseEventHandler;
  innerRef?: any;
  testId?: string;
}

export function Col({
  children,
  centerItems = false,
  className = '',
  onClick,
  testId,
  ...props
}: Props & DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>) {
  return (
    <div
      className={`flex flex-col ${centerItems ? 'items-center' : ''} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}
