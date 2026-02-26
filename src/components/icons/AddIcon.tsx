import React from 'react';

interface AddIconProps {
  className?: string;
  size?: number | string;
}

export const AddIcon: React.FC<AddIconProps> = ({ 
  className = '', 
  size = '1em' 
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M6 12H12M12 12H18M12 12V18M12 12V6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default AddIcon;
