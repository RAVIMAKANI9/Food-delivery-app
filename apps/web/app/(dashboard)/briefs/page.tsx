'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Calendar,
  User,
  FileText,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal
} from 'lucide-react'

// Mock data
const mockBriefs = [
  {
    id: '1',
    title: 'Summer Campaign 2024',
    description: 'Comprehensive brief for Q3 summer marketing campaign targeting Gen Z audience',
    status: 'draft',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-16',
    author: 'John Doe',
    category: 'Marketing',
    priority: 'high'
  },
  {
    id: '2',
    title: 'Product Launch - Mobile App',
    description: 'Creative brief for new mobile application launch across social media platforms',
    status: 'review',
    createdAt: '2024-01-14',
    updatedAt: '2024-01-15',
    author: 'Jane Smith',
    category: 'Product',
    priority: 'medium'
  },
  {
    id: '3',
    title: 'Brand Refresh Initiative',
    description: 'Complete brand identity refresh including logo, colors, and messaging',
    status: 'approved',
    createdAt: '2024-01-13',
    updatedAt: '2024-01-14',
    author: 'Mike Johnson',
    category: 'Branding',
    priority: 'high'
  },
  {
    id: '4',
    title: 'Holiday Season Campaign',
    description: 'End-of-year holiday marketing campaign with focus on gift guides',
    status: 'draft',
    createdAt: '2024-01-12',
    updatedAt: '2024-01-12',
    author: 'Sarah Williams',
    category: 'Marketing',
    priority: 'low'
  },
  {
    id: '5',
    title: 'Sustainability Report Design',
    description: 'Annual sustainability report with infographics and data visualization',
    status: 'review',
    createdAt: '2024-01-11',
    updatedAt: '2024-01-13',
    author: 'Tom Brown',
    category: 'Corporate',
    priority: 'medium'
  }
]

const statusColors = {
  draft: 'bg-yellow-100 text-yellow-800',
  review: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800'
}

const priorityColors = {
  high: 'text-red-600',
  medium: 'text-yellow-600',
  low: 'text-green-600'
}

export default function BriefsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedBriefs, setSelectedBriefs] = useState<string[]>([])
  const itemsPerPage = 10

  // Filter briefs based on search
  const filteredBriefs = mockBriefs.filter(brief =>
    brief.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    brief.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    brief.author.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Pagination
  const totalPages = Math.ceil(filteredBriefs.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedBriefs = filteredBriefs.slice(startIndex, startIndex + itemsPerPage)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedBriefs(paginatedBriefs.map(brief => brief.id))
    } else {
      setSelectedBriefs([])
    }
  }

  const handleSelectBrief = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedBriefs([...selectedBriefs, id])
    } else {
      setSelectedBriefs(selectedBriefs.filter(briefId => briefId !== id))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Creative Briefs</h1>
          <p className="text-secondary-600 mt-1">
            Manage and organize your creative briefs
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/dashboard/briefs/new" className="btn-primary">
            <Plus className="h-4 w-4 mr-2" />
            Create New Brief
          </Link>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
          <input
            type="text"
            placeholder="Search briefs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
        <button className="btn-outline">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </button>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary-50 border-b border-secondary-200">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                    checked={selectedBriefs.length === paginatedBriefs.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Brief
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Author
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Last Updated
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {paginatedBriefs.map((brief, index) => (
                <motion.tr
                  key={brief.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className="hover:bg-secondary-50"
                >
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                      checked={selectedBriefs.includes(brief.id)}
                      onChange={(e) => handleSelectBrief(brief.id, e.target.checked)}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-lg bg-primary-100 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary-600" />
                        </div>
                      </div>
                      <div>
                        <Link
                          href={`/dashboard/briefs/${brief.id}`}
                          className="text-sm font-medium text-secondary-900 hover:text-primary-600"
                        >
                          {brief.title}
                        </Link>
                        <p className="text-sm text-secondary-500 mt-1 line-clamp-2">
                          {brief.description}
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="text-xs text-secondary-400">{brief.category}</span>
                          <span className="text-xs text-secondary-400">•</span>
                          <span className="text-xs text-secondary-400">
                            Created {new Date(brief.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColors[brief.status as keyof typeof statusColors]}`}>
                      {brief.status.charAt(0).toUpperCase() + brief.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${priorityColors[brief.priority as keyof typeof priorityColors]}`}>
                      {brief.priority.charAt(0).toUpperCase() + brief.priority.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <div className="h-6 w-6 rounded-full bg-secondary-100 flex items-center justify-center">
                        <User className="h-3 w-3 text-secondary-600" />
                      </div>
                      <span className="text-sm text-secondary-900">{brief.author}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-secondary-500">
                    {new Date(brief.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button className="p-1 text-secondary-400 hover:text-secondary-600">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="p-1 text-secondary-400 hover:text-secondary-600">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button className="p-1 text-secondary-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button className="p-1 text-secondary-400 hover:text-secondary-600">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-secondary-200 bg-secondary-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-secondary-700">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredBriefs.length)} of{' '}
              {filteredBriefs.length} results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-2 text-secondary-400 hover:text-secondary-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 text-sm rounded-md ${
                      currentPage === page
                        ? 'bg-primary-600 text-white'
                        : 'text-secondary-600 hover:bg-secondary-200'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-2 text-secondary-400 hover:text-secondary-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}