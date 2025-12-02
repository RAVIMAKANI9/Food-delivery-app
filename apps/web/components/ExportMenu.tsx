'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, FileText, Code, ChevronDown } from 'lucide-react'

interface ExportMenuProps {
  onExport: (format: 'markdown' | 'json' | 'pdf' | 'docx') => void
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function ExportMenu({ onExport, disabled = false, size = 'md' }: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const exportOptions = [
    {
      format: 'markdown' as const,
      label: 'Markdown',
      icon: FileText,
      description: 'Export as Markdown file'
    },
    {
      format: 'json' as const,
      label: 'JSON',
      icon: Code,
      description: 'Export as JSON data'
    },
    {
      format: 'pdf' as const,
      label: 'PDF',
      icon: FileText,
      description: 'Export as PDF document'
    },
    {
      format: 'docx' as const,
      label: 'Word Document',
      icon: FileText,
      description: 'Export as Word document'
    }
  ]

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-sm'
      case 'md':
        return 'px-3 py-2 text-sm'
      case 'lg':
        return 'px-4 py-3 text-base'
      default:
        return 'px-3 py-2 text-sm'
    }
  }

  const handleExport = (format: 'markdown' | 'json' | 'pdf' | 'docx') => {
    onExport(format)
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: disabled ? 1 : 1.02 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`btn-outline ${getSizeClasses()} flex items-center space-x-2 ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        <Download className="h-4 w-4" />
        <span>Export</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-lg border border-secondary-200 z-20 overflow-hidden"
            >
              <div className="py-1">
                {exportOptions.map((option) => (
                  <button
                    key={option.format}
                    onClick={() => handleExport(option.format)}
                    className="w-full px-4 py-3 text-left hover:bg-secondary-50 transition-colors flex items-start space-x-3"
                  >
                    <option.icon className="h-5 w-5 text-secondary-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-secondary-900">
                        {option.label}
                      </div>
                      <div className="text-xs text-secondary-500">
                        {option.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}