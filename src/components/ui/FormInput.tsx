'use client';

import { cn } from '@/lib/utils';
import styles from './FormInput.module.css';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: boolean;
}

export function FormInput({ label, error, className, id, ...props }: FormInputProps) {
  return (
    <div className={styles.group}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(styles.input, error && styles.error, className)}
        {...props}
      />
    </div>
  );
}
