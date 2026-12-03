import { CSSProperties } from 'react';

export default function Loader({
  size = 48,
  borderWidth = 5,
  color = 'white',
  className = '',
  style = {
    margin: '0 auto',
  },
}: {
  size?: number;
  borderWidth?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`loader ${className}`}
      style={{
        display: 'block',
        width: size,
        height: size,
        border: `${borderWidth}px solid ${color}`,
        borderBottomColor: 'transparent',
        borderRadius: '50%',
        ...style,
      }}
    />
  );
}
