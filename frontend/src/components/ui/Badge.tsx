import { HTMLAttributes, forwardRef } from 'react'
import { clsx } from 'clsx'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'accent' | 'danger'
  glow?: boolean
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'primary', children, ...props }, ref) => {
    const variants = {
      primary: 'bg-accent-50 text-accent-700 border-accent-200',
      secondary: 'bg-surface-100 text-surface-600 border-surface-300',
      success: 'bg-success-50 text-success-600 border-success-200',
      accent: 'bg-amber-50 text-amber-700 border-amber-200',
      danger: 'bg-danger-50 text-danger-600 border-danger-200',
    }

    return (
      <span
        ref={ref}
        className={clsx(
          'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border transition-all duration-200',
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'

export default Badge
