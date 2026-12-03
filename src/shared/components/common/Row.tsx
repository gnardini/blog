import { HTMLAttributes, ReactNode } from 'react';

interface Props {
  className?: string;
  centerItems?: boolean;
  children: ReactNode;
  testId?: string;
}

export function Row({
  children,
  className = '',
  centerItems,
  testId,
  ...props
}: Props & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex flex-row ${centerItems ? 'items-center' : ''} ${className}`} {...props}>
      {children}
    </div>
  );
}
