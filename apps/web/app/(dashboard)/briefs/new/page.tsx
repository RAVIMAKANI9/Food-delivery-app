'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, Send } from 'lucide-react'
import Link from 'next/link'

export default function NewBriefPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    // Mock API call - replace with actual implementation
    setTimeout(() => {
      setIsSaving(false)
      router.push('/dashboard/briefs')
    }, 1000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-4">
          <Link
            href="/dashboard/briefs"
            className="p-2 text-secondary-400 hover:text-secondary-600"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">Create New Brief</h1>
            <p className="text-secondary-600 mt-1">
              Start by providing the basic information for your creative brief
            </p>
          </div>
        </div>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="title" className="label">
                Brief Title *
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input"
                placeholder="Enter a descriptive title for your brief"
                required
              />
            </div>

            <div>
              <label htmlFor="category" className="label">
                Category *
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input"
                required
              >
                <option value="">Select a category</option>
                <option value="marketing">Marketing</option>
                <option value="branding">Branding</option>
                <option value="product">Product</option>
                <option value="campaign">Campaign</option>
                <option value="social">Social Media</option>
                <option value="content">Content</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label">
              Description *
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input resize-none h-32"
              placeholder="Provide a detailed description of what you want to achieve with this brief"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="priority" className="label">
                Priority
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label htmlFor="deadline" className="label">
                Target Deadline
              </label>
              <input
                id="deadline"
                type="date"
                className="input"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-secondary-200">
            <Link
              href="/dashboard/briefs"
              className="btn-outline"
            >
              Cancel
            </Link>
            
            <div className="flex items-center space-x-3">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {/* Save as draft logic */}}
              >
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </button>
              
              <button
                type="submit"
                disabled={isSaving}
                className="btn-primary"
              >
                {isSaving ? (
                  'Creating...'
                ) : (
                  <>
                    Create Brief
                    <Send className="h-4 w-4 ml-2" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </motion.div>

      {/* Quick Start Templates */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-6"
      >
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">
          Quick Start Templates
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Marketing Campaign',
              description: 'Perfect for product launches and promotional campaigns',
              icon: '📢'
            },
            {
              title: 'Brand Identity',
              description: 'Create comprehensive brand guidelines and identity briefs',
              icon: '🎨'
            },
            {
              title: 'Social Media',
              description: 'Briefs for social media content and campaigns',
              icon: '📱'
            }
          ].map((template, index) => (
            <button
              key={index}
              className="p-4 border border-secondary-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors text-left"
            >
              <div className="text-2xl mb-2">{template.icon}</div>
              <h3 className="font-medium text-secondary-900">{template.title}</h3>
              <p className="text-sm text-secondary-600 mt-1">{template.description}</p>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  )
}