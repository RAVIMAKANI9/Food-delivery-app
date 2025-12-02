'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronDown, 
  ChevronRight, 
  Save, 
  Send, 
  Download,
  FileText,
  Target,
  Users,
  MessageSquare,
  TrendingUp,
  Calendar,
  DollarSign,
  Lightbulb,
  Eye,
  CheckCircle,
  AlertCircle,
  Zap
} from 'lucide-react'

interface BriefSection {
  id: string
  title: string
  icon: React.ElementType
  placeholder: string
  content: string
  isRequired: boolean
}

const briefSections: BriefSection[] = [
  {
    id: 'overview',
    title: 'Project Overview',
    icon: FileText,
    placeholder: 'Provide a high-level summary of the project, its purpose, and what you aim to achieve...',
    content: '',
    isRequired: true
  },
  {
    id: 'objectives',
    title: 'Key Objectives',
    icon: Target,
    placeholder: 'List the main goals and success metrics for this project...',
    content: '',
    isRequired: true
  },
  {
    id: 'audience',
    title: 'Target Audience',
    icon: Users,
    placeholder: 'Describe your target demographic, their needs, pain points, and behaviors...',
    content: '',
    isRequired: true
  },
  {
    id: 'messaging',
    title: 'Key Messaging',
    icon: MessageSquare,
    placeholder: 'Define the core messages, tone of voice, and communication style...',
    content: '',
    isRequired: true
  },
  {
    id: 'competition',
    title: 'Competitive Landscape',
    icon: TrendingUp,
    placeholder: 'Analyze competitors, market positioning, and differentiation opportunities...',
    content: '',
    isRequired: false
  },
  {
    id: 'timeline',
    title: 'Timeline & Milestones',
    icon: Calendar,
    placeholder: 'Outline key dates, deadlines, and project milestones...',
    content: '',
    isRequired: true
  },
  {
    id: 'budget',
    title: 'Budget & Resources',
    icon: DollarSign,
    placeholder: 'Specify budget constraints, resource allocation, and financial considerations...',
    content: '',
    isRequired: false
  },
  {
    id: 'creative',
    title: 'Creative Requirements',
    icon: Lightbulb,
    placeholder: 'Describe creative preferences, brand guidelines, and visual requirements...',
    content: '',
    isRequired: true
  },
  {
    id: 'channels',
    title: 'Distribution Channels',
    icon: Eye,
    placeholder: 'List the platforms and channels where this will be distributed...',
    content: '',
    isRequired: false
  },
  {
    id: 'success',
    title: 'Success Criteria',
    icon: CheckCircle,
    placeholder: 'Define what success looks like and how it will be measured...',
    content: '',
    isRequired: true
  },
  {
    id: 'constraints',
    title: 'Constraints & Limitations',
    icon: AlertCircle,
    placeholder: 'Identify any limitations, restrictions, or challenges to consider...',
    content: '',
    isRequired: false
  },
  {
    id: 'additional',
    title: 'Additional Information',
    icon: FileText,
    placeholder: 'Any other relevant information, attachments, or special considerations...',
    content: '',
    isRequired: false
  }
]

export default function BriefComposerPage() {
  const [sections, setSections] = useState<BriefSection[]>(briefSections)
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview'])
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingSection, setStreamingSection] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    )
  }

  const updateSectionContent = (sectionId: string, content: string) => {
    setSections(prev =>
      prev.map(section =>
        section.id === sectionId ? { ...section, content } : section
      )
    )
  }

  const generateAIContent = async (sectionId: string) => {
    setIsStreaming(true)
    setStreamingSection(sectionId)
    
    // Mock AI generation - replace with actual API call
    setTimeout(() => {
      const mockContent = `This is AI-generated content for the ${sections.find(s => s.id === sectionId)?.title} section. The AI analyzes your project requirements and creates comprehensive, tailored content based on industry best practices and your specific needs.`
      
      updateSectionContent(sectionId, mockContent)
      setIsStreaming(false)
      setStreamingSection(null)
    }, 2000)
  }

  const saveBrief = async () => {
    setIsSaving(true)
    // Mock save operation
    setTimeout(() => {
      setIsSaving(false)
      alert('Brief saved successfully!')
    }, 1000)
  }

  const exportBrief = (format: 'markdown' | 'json') => {
    const briefData = sections.reduce((acc, section) => {
      acc[section.title] = section.content || `[No content provided]`
      return acc
    }, {} as Record<string, string>)

    if (format === 'markdown') {
      const markdown = Object.entries(briefData)
        .map(([title, content]) => `## ${title}\n\n${content}\n`)
        .join('\n')
      
      const blob = new Blob([markdown], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'creative-brief.md'
      a.click()
    } else {
      const json = JSON.stringify(briefData, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'creative-brief.json'
      a.click()
    }
  }

  const completedSections = sections.filter(s => s.content.trim()).length
  const requiredSections = sections.filter(s => s.isRequired).length
  const completedRequired = sections.filter(s => s.isRequired && s.content.trim()).length

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">Creative Brief Composer</h1>
            <p className="text-secondary-600 mt-1">
              Build comprehensive creative briefs with AI assistance
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-sm text-secondary-600">Progress</div>
              <div className="text-lg font-semibold text-secondary-900">
                {completedRequired}/{requiredSections} required sections
              </div>
            </div>
            <div className="w-16 h-16 relative">
              <svg className="transform -rotate-90 w-16 h-16">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="#e5e7eb"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="#3b82f6"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${(completedRequired / requiredSections) * 176} 176`}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-semibold">
                  {Math.round((completedRequired / requiredSections) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="w-full bg-secondary-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(completedRequired / requiredSections) * 100}%` }}
            />
          </div>
        </div>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-3"
      >
        <button
          onClick={saveBrief}
          disabled={isSaving}
          className="btn-primary"
        >
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Draft'}
        </button>
        <button className="btn-secondary">
          <Send className="h-4 w-4 mr-2" />
          Submit for Review
        </button>
        <div className="relative">
          <button className="btn-outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <div className="absolute top-full left-0 mt-1 bg-white border border-secondary-200 rounded-lg shadow-sm py-1 hidden">
            <button
              onClick={() => exportBrief('markdown')}
              className="block w-full text-left px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
            >
              Export as Markdown
            </button>
            <button
              onClick={() => exportBrief('json')}
              className="block w-full text-left px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
            >
              Export as JSON
            </button>
          </div>
        </div>
      </motion.div>

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((section, index) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.05 }}
            className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden"
          >
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-secondary-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  {expandedSections.includes(section.id) ? (
                    <ChevronDown className="h-5 w-5 text-secondary-400" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-secondary-400" />
                  )}
                  <section.icon className="h-5 w-5 text-primary-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-secondary-900">
                    {section.title}
                    {section.isRequired && <span className="text-red-500 ml-1">*</span>}
                  </h3>
                  {section.content && (
                    <p className="text-sm text-secondary-500 mt-1 line-clamp-1">
                      {section.content.substring(0, 100)}...
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {section.content && (
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    generateAIContent(section.id)
                  }}
                  disabled={isStreaming && streamingSection === section.id}
                  className="btn-outline text-sm px-3 py-1"
                >
                  {isStreaming && streamingSection === section.id ? (
                    <>
                      <Zap className="h-3 w-3 mr-1 animate-pulse" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Zap className="h-3 w-3 mr-1" />
                      AI Generate
                    </>
                  )}
                </button>
              </div>
            </button>

            <AnimatePresence>
              {expandedSections.includes(section.id) && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="border-t border-secondary-200"
                >
                  <div className="p-6">
                    <textarea
                      value={section.content}
                      onChange={(e) => updateSectionContent(section.id, e.target.value)}
                      placeholder={section.placeholder}
                      className="w-full h-32 input resize-none"
                    />
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-secondary-500">
                        {section.content.length} characters
                      </span>
                      {isStreaming && streamingSection === section.id && (
                        <div className="flex items-center space-x-2 text-primary-600">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-600 border-t-transparent"></div>
                          <span className="text-sm">AI is generating content...</span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  )
}