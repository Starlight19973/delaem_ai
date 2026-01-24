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
      default: 'bg-dark-800/80 border border-dark-600/50',
      glass: 'bg-dark-800/40 backdrop-blur-2xl border border-white/5 shadow-inner-glow',
      gradient: 'bg-gradient-to-br from-dark-800 to-dark-900 border border-dark-600/50',
      glow: 'bg-dark-800/80 border border-accent-500/30 shadow-glow-sm',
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
          y: -4,
          borderColor: 'rgba(255, 122, 15, 0.3)',
          boxShadow: '0 0 30px rgba(255, 122, 15, 0.15)'
        } : undefined}
        transition={{ duration: 0.3 }}
        className={clsx(
          'rounded-2xl backdrop-blur-xl transition-all duration-300',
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
