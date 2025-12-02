'use client'

import { motion } from 'framer-motion'
import { CheckCircle, AlertCircle, Loader2, Wifi, WifiOff } from 'lucide-react'

interface StreamingStatusProps {
  status: 'idle' | 'connecting' | 'streaming' | 'completed' | 'error'
  message?: string
  progress?: number
}

export function StreamingStatus({ status, message, progress }: StreamingStatusProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'connecting':
        return {
          icon: Loader2,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          defaultMessage: 'Connecting to streaming service...'
        }
      case 'streaming':
        return {
          icon: Loader2,
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          defaultMessage: 'Streaming content...'
        }
      case 'completed':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          defaultMessage: 'Streaming completed successfully'
        }
      case 'error':
        return {
          icon: AlertCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          defaultMessage: 'Streaming failed'
        }
      default:
        return {
          icon: Wifi,
          color: 'text-secondary-600',
          bgColor: 'bg-secondary-100',
          defaultMessage: 'Ready to stream'
        }
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon
  const displayMessage = message || config.defaultMessage

  if (status === 'idle') {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg ${config.bgColor}`}
    >
      <Icon className={`h-4 w-4 ${config.color} ${
        status === 'connecting' || status === 'streaming' ? 'animate-spin' : ''
      }`} />
      <span className={`text-sm font-medium ${config.color}`}>
        {displayMessage}
      </span>
      {progress !== undefined && status === 'streaming' && (
        <div className="flex items-center space-x-2">
          <div className="w-16 bg-white/50 rounded-full h-1.5">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs text-blue-700">{progress}%</span>
        </div>
      )}
    </motion.div>
  )
}