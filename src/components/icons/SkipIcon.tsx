import React from 'react';

interface SkipIconProps {
  className?: string;
  size?: number | string;
}

export const SkipIcon: React.FC<SkipIconProps> = ({ 
  className = '', 
  size = '1em' 
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M19 5.5v13m-3.48-5.636-9.016 5.259A1 1 0 0 1 5 17.259V6.741a1 1 0 0 1 1.504-.864l9.015 5.26a1 1 0 0 1 0 1.727Z"
    />
  </svg>
);

export default SkipIcon;
