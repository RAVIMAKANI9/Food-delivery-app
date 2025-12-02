'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronRight } from 'lucide-react'

interface SectionAccordionProps {
  title: string
  isExpanded: boolean
  onToggle: () => void
  children: React.ReactNode
  icon?: React.ReactNode
  badge?: string
  isRequired?: boolean
}

export function SectionAccordion({
  title,
  isExpanded,
  onToggle,
  children,
  icon,
  badge,
  isRequired = false
}: SectionAccordionProps) {
  return (
    <div className="bg-white rounded-lg border border-secondary-200 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-secondary-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-secondary-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-secondary-400" />
            )}
            {icon}
          </div>
          <div className="text-left">
            <h3 className="font-medium text-secondary-900 flex items-center">
              {title}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </h3>
          </div>
        </div>
        {badge && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
            {badge}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-secondary-200"
          >
            <div className="p-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}