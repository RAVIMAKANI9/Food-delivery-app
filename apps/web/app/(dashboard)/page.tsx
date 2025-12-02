'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  FileText, 
  TrendingUp, 
  Users, 
  Clock,
  Plus,
  Eye,
  Edit,
  Calendar
} from 'lucide-react'

// Mock data
const stats = [
  {
    title: 'Total Briefs',
    value: '24',
    change: '+12%',
    icon: FileText,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  {
    title: 'Completed',
    value: '18',
    change: '+8%',
    icon: TrendingUp,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  {
    title: 'In Review',
    value: '4',
    change: '+2',
    icon: Users,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100'
  },
  {
    title: 'Drafts',
    value: '2',
    change: '-1',
    icon: Clock,
    color: 'text-gray-600',
    bgColor: 'bg-gray-100'
  }
]

const recentBriefs = [
  {
    id: '1',
    title: 'Summer Campaign 2024',
    status: 'review',
    updatedAt: '2 hours ago',
    author: 'John Doe'
  },
  {
    id: '2',
    title: 'Product Launch - Mobile App',
    status: 'draft',
    updatedAt: '5 hours ago',
    author: 'Jane Smith'
  },
  {
    id: '3',
    title: 'Brand Refresh Initiative',
    status: 'approved',
    updatedAt: '1 day ago',
    author: 'Mike Johnson'
  }
]

const statusColors = {
  draft: 'bg-yellow-100 text-yellow-800',
  review: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800'
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Dashboard</h1>
          <p className="text-secondary-600 mt-1">
            Welcome back! Here's what's happening with your briefs.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/dashboard/briefs/new" className="btn-primary">
            <Plus className="h-4 w-4 mr-2" />
            Create Brief
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">{stat.title}</p>
                <p className="text-2xl font-bold text-secondary-900 mt-1">{stat.value}</p>
                <p className="text-sm text-secondary-500 mt-1">{stat.change}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Briefs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Recent Briefs</h2>
            <Link
              href="/dashboard/briefs"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              View all
            </Link>
          </div>
          
          <div className="space-y-4">
            {recentBriefs.map((brief, index) => (
              <div
                key={brief.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary-50 transition-colors"
              >
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-secondary-900">{brief.title}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColors[brief.status as keyof typeof statusColors]}`}>
                      {brief.status}
                    </span>
                    <span className="text-xs text-secondary-500">
                      by {brief.author} • {brief.updatedAt}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button className="p-1 text-secondary-400 hover:text-secondary-600">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-secondary-400 hover:text-secondary-600">
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Actions</h2>
          
          <div className="space-y-3">
            <Link
              href="/dashboard/briefs/new"
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              <div className="p-2 bg-primary-100 rounded-lg">
                <Plus className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-900">Create New Brief</p>
                <p className="text-xs text-secondary-500">Start a new creative brief</p>
              </div>
            </Link>
            
            <Link
              href="/dashboard/analytics"
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-900">View Analytics</p>
                <p className="text-xs text-secondary-500">Track your performance</p>
              </div>
            </Link>
            
            <Link
              href="/dashboard/settings"
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              <div className="p-2 bg-secondary-100 rounded-lg">
                <Users className="h-5 w-5 text-secondary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-900">Team Settings</p>
                <p className="text-xs text-secondary-500">Manage your team</p>
              </div>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Activity Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card p-6"
      >
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Recent Activity</h2>
        
        <div className="space-y-4">
          {[
            {
              action: 'Created new brief',
              target: 'Summer Campaign 2024',
              time: '2 hours ago',
              user: 'John Doe'
            },
            {
              action: 'Updated brief',
              target: 'Product Launch - Mobile App',
              time: '5 hours ago',
              user: 'Jane Smith'
            },
            {
              action: 'Approved brief',
              target: 'Brand Refresh Initiative',
              time: '1 day ago',
              user: 'Mike Johnson'
            }
          ].map((activity, index) => (
            <div key={index} className="flex items-start space-x-3">
              <div className="p-2 bg-secondary-100 rounded-full">
                <Calendar className="h-4 w-4 text-secondary-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-secondary-900">
                  <span className="font-medium">{activity.user}</span>{' '}
                  {activity.action}{' '}
                  <span className="font-medium">{activity.target}</span>
                </p>
                <p className="text-xs text-secondary-500 mt-1">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}