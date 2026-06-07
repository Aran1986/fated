import React, { forwardRef } from 'react';
import clsx from 'clsx';

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const TextInput = forwardRef<HTMLInputElement, TextInputProps>(({
  leftIcon,
  rightIcon,
  fullWidth = true,
  className,
  disabled,
  ...props
}, ref) => {
  return (
    <div className={clsx("relative flex items-center", fullWidth && "w-full", className)}>
      {leftIcon && (
        <div className="absolute left-4 flex items-center text-gray-400 pointer-events-none">
          {leftIcon}
        </div>
      )}
      <input
        ref={ref}
        disabled={disabled}
        className={clsx(
          "w-full bg-white/5 border border-white/10 text-white rounded-2xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-mystic-purple/50 focus:border-transparent transition-all",
          "py-3",
          leftIcon ? "pl-11" : "pl-4",
          rightIcon ? "pr-11" : "pr-4",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        {...props}
      />
      {rightIcon && (
        <div className="absolute right-2 flex items-center text-gray-400">
          {rightIcon}
        </div>
      )}
    </div>
  );
});

TextInput.displayName = 'TextInput';
export default TextInput;
