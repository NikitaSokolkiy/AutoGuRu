import { forwardRef } from 'react';

export const Input = forwardRef(({ 
  label, 
  type = "text", 
  error,
  helperText,
  leftIcon,
  rightIcon,
  fullWidth = true,
  className = "",
  ...props 
}, ref) => {
  const widthClass = fullWidth ? "w-full" : "";
  const errorClass = error ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-primary-500";

  return (
    <div className={`mb-4 ${widthClass}`}>
      {label && (
        <label className="block mb-2 text-sm font-medium text-gray-700">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          type={type}
          className={`
            ${widthClass}
            ${leftIcon ? 'pl-10' : 'pl-3'}
            ${rightIcon ? 'pr-10' : 'pr-3'}
            py-2
            border rounded-lg
            focus:ring-2 focus:outline-none
            transition-colors duration-200
            disabled:bg-gray-100 disabled:cursor-not-allowed
            ${errorClass}
            ${className}
          `}
          {...props}
        />
        
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            {rightIcon}
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export const Textarea = forwardRef(({ 
  label, 
  error,
  helperText,
  rows = 4,
  fullWidth = true,
  className = "",
  ...props 
}, ref) => {
  const widthClass = fullWidth ? "w-full" : "";
  const errorClass = error ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-primary-500";

  return (
    <div className={`mb-4 ${widthClass}`}>
      {label && (
        <label className="block mb-2 text-sm font-medium text-gray-700">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <textarea
        ref={ref}
        rows={rows}
        className={`
          ${widthClass}
          px-3 py-2
          border rounded-lg
          focus:ring-2 focus:outline-none
          transition-colors duration-200
          disabled:bg-gray-100 disabled:cursor-not-allowed
          resize-none
          ${errorClass}
          ${className}
        `}
        {...props}
      />

      {error && (
        <p className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export const Select = forwardRef(({
  label,
  options = [],
  error,
  helperText,
  fullWidth = true,
  className = "",
  ...props
}, ref) => {
  const widthClass = fullWidth ? "w-full" : "";
  const errorClass = error ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-primary-500";

  return (
    <div className={`mb-4 ${widthClass}`}>
      {label && (
        <label className="block mb-2 text-sm font-medium text-gray-700">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <select
        ref={ref}
        className={`
          ${widthClass}
          px-3 py-2
          border rounded-lg
          focus:ring-2 focus:outline-none
          transition-colors duration-200
          disabled:bg-gray-100 disabled:cursor-not-allowed
          ${errorClass}
          ${className}
        `}
        {...props}
      >
        {options.map((option, index) => (
          <option key={index} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

