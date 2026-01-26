import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'

interface CardProps {
  variant?: 'default' | 'glass' | 'gradient' | 'glow'
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  className?: string
  children?: React.ReactNode
  onClick?: () => void
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', hover = true, padding = 'md', children, onClick }, ref) => {
    const variants = {
      default: 'bg-white border border-surface-200 shadow-soft',
      glass: 'bg-white/80 backdrop-blur-xl border border-surface-200 shadow-card',
      gradient: 'bg-gradient-to-br from-white to-surface-50 border border-surface-200 shadow-card',
      glow: 'bg-white border border-accent-200 shadow-card',
    }

    const paddings = {
      none: 'p-0',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    }

    return (
      <motion.div
        ref={ref}
        whileHover={hover ? {
          y: -2,
          boxShadow: '0 8px 30px rgba(0,0,0,0.1)'
        } : undefined}
        transition={{ duration: 0.2 }}
        className={clsx(
          'rounded-2xl transition-all duration-200',
          variants[variant],
          paddings[padding],
          className
        )}
        onClick={onClick}
      >
        {children}
      </motion.div>
    )
  }
)

Card.displayName = 'Card'

export default Card
