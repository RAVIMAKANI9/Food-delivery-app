'use client'

import { motion } from 'framer-motion'
import { CheckCircle, Clock, AlertTriangle, Star } from 'lucide-react'

interface PlanBadgeProps {
  plan: 'free' | 'pro' | 'enterprise' | 'custom'
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
}

export function PlanBadge({ plan, size = 'md', showIcon = true }: PlanBadgeProps) {
  const getPlanConfig = () => {
    switch (plan) {
      case 'free':
        return {
          label: 'Free',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-700',
          icon: Star,
          borderColor: 'border-gray-200'
        }
      case 'pro':
        return {
          label: 'Pro',
          bgColor: 'bg-primary-100',
          textColor: 'text-primary-700',
          icon: Star,
          borderColor: 'border-primary-200'
        }
      case 'enterprise':
        return {
          label: 'Enterprise',
          bgColor: 'bg-purple-100',
          textColor: 'text-purple-700',
          icon: CheckCircle,
          borderColor: 'border-purple-200'
        }
      case 'custom':
        return {
          label: 'Custom',
          bgColor: 'bg-accent-100',
          textColor: 'text-accent-700',
          icon: AlertTriangle,
          borderColor: 'border-accent-200'
        }
      default:
        return {
          label: 'Unknown',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-700',
          icon: Star,
          borderColor: 'border-gray-200'
        }
    }
  }

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-xs'
      case 'md':
        return 'px-3 py-1.5 text-sm'
      case 'lg':
        return 'px-4 py-2 text-base'
      default:
        return 'px-3 py-1.5 text-sm'
    }
  }

  const config = getPlanConfig()
  const Icon = config.icon

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      className={`inline-flex items-center space-x-1.5 rounded-full border ${config.bgColor} ${config.textColor} ${config.borderColor} ${getSizeClasses()}`}
    >
      {showIcon && <Icon className="h-3 w-3" />}
      <span className="font-medium">{config.label}</span>
    </motion.div>
  )
}