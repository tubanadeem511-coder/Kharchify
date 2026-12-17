import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { FormField } from './FormField'

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: 'current-password' | 'new-password'
  error?: string
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      autoComplete={autoComplete}
      error={error}
      icon={LockKeyhole}
      id={id}
      label={label}
      onChange={(event) => onChange(event.target.value)}
      placeholder={label === 'Password' ? 'Enter your password' : 'At least 8 characters'}
      required
      type={visible ? 'text' : 'password'}
      value={value}
      trailing={
        <button
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="shrink-0 rounded-md p-1 text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-emerald"
          onClick={() => setVisible((current) => !current)}
          type="button"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={17} />
          ) : (
            <Eye aria-hidden="true" size={17} />
          )}
        </button>
      }
    />
  )
}
