import { HTMLAttributes, forwardRef } from 'react'
import { clsx } from 'clsx'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'accent' | 'danger'
  glow?: boolean
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'primary', glow = false, children, ...props }, ref) => {
    const variants = {
      primary: 'bg-accent-500/20 text-accent-400 border-accent-500/30',
      secondary: 'bg-dark-600 text-dark-100 border-dark-500',
      success: 'bg-success-500/20 text-success-400 border-success-500/30',
      accent: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      danger: 'bg-danger-500/20 text-danger-400 border-danger-500/30',
    }

    return (
      <span
        ref={ref}
        className={clsx(
          'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border transition-all duration-300',
          variants[variant],
          glow && variant === 'primary' && 'shadow-glow-sm',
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
