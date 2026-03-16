'use client';

import { useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import styles from './OtpInput.module.css';

interface OtpInputProps {
  length?: number;
  value: string[];
  onChange: (value: string[]) => void;
  onComplete?: (code: string) => void;
  status?: 'idle' | 'filled' | 'success';
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  status = 'idle',
}: OtpInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleInput = useCallback(
    (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value.replace(/\D/g, '');
      const newValue = [...value];
      newValue[index] = val;
      onChange(newValue);

      if (val && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      // Check if all filled
      const allFilled = newValue.every((v) => v.length === 1);
      if (allFilled && onComplete) {
        setTimeout(() => onComplete(newValue.join('')), 300);
      }
    },
    [value, onChange, onComplete, length]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace' && !value[index] && index > 0) {
        const newValue = [...value];
        newValue[index - 1] = '';
        onChange(newValue);
        inputRefs.current[index - 1]?.focus();
      }
    },
    [value, onChange]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const paste = (e.clipboardData || (window as any).clipboardData)
        .getData('text')
        .replace(/\D/g, '')
        .slice(0, length);

      const newValue = [...value];
      paste.split('').forEach((char: string, idx: number) => {
        newValue[idx] = char;
      });
      onChange(newValue);

      const lastIdx = Math.min(paste.length, length) - 1;
      if (lastIdx >= 0) {
        inputRefs.current[Math.min(lastIdx + 1, length - 1)]?.focus();
      }

      const allFilled = newValue.every((v) => v.length === 1);
      if (allFilled && onComplete) {
        setTimeout(() => onComplete(newValue.join('')), 300);
      }
    },
    [value, onChange, onComplete, length]
  );

  return (
    <div className={styles.container}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputRefs.current[i] = el; }}
          className={cn(
            styles.input,
            value[i] && status === 'idle' && styles.filled,
            status === 'success' && styles.success
          )}
          type="text"
          maxLength={1}
          inputMode="numeric"
          value={value[i] || ''}
          onChange={(e) => handleInput(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          autoFocus={i === 0}
        />
      ))}
    </div>
  );
}
