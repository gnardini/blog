import React, { ReactNode } from 'react';

interface FormInputProps {
  label?: string;
  children: ReactNode;
}

export const FormInput: React.FC<FormInputProps> = ({ label, children }) => {
  return (
    <div className="flex items-center mb-4">
      {label && (
        <label className="w-20 shrink-0 text-right mr-4 text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <div className="flex-grow">{children}</div>
    </div>
  );
};
