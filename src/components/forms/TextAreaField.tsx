import { TextareaHTMLAttributes } from 'react';

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  maxLength?: number;
}

export function TextAreaField({
  label,
  error,
  helperText,
  required,
  id,
  maxLength,
  value,
  className,
  ...props
}: TextAreaFieldProps) {
  const textAreaId = id || `textarea-${Math.random()}`;
  const currentLength = value ? String(value).length : 0;

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={textAreaId} className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        id={textAreaId}
        maxLength={maxLength}
        className={`
          w-full px-3 py-2 border rounded-lg outline-none transition-colors resize-vertical
          ${error ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-300 focus:ring-2 focus:ring-blue-200 focus:border-blue-500'}
          ${props.disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
          ${className}
        `}
        value={value}
        {...props}
      />
      <div className="flex justify-between items-center text-xs text-gray-500">
        <div>
          {error && <p className="text-red-500">{error}</p>}
          {!error && helperText && <p>{helperText}</p>}
        </div>
        {maxLength && <span>{currentLength}/{maxLength}</span>}
      </div>
    </div>
  );
}
