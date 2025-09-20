import React from 'react'
import { Email } from '../types/email'
import { Star, Clock, AlertCircle, Mail } from 'lucide-react'

interface PriorityEmailsProps {
  emails: Email[]
}

const PriorityEmails: React.FC<PriorityEmailsProps> = ({ emails }) => {
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertCircle className="w-4 h-4 text-red-500" />
      case 'high': return <Star className="w-4 h-4 text-orange-500 fill-current" />
      case 'medium': return <Star className="w-4 h-4 text-yellow-500 fill-current" />
      default: return <Star className="w-4 h-4 text-gray-400" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500 bg-red-50'
      case 'high': return 'border-l-orange-500 bg-orange-50'
      case 'medium': return 'border-l-yellow-500 bg-yellow-50'
      default: return 'border-l-gray-300 bg-gray-50'
    }
  }

  const formatDate = (date: Date | string) => {
    try {
      const now = new Date()
      const dateObj = typeof date === 'string' ? new Date(date) : date
      
      // Check if date is valid
      if (isNaN(dateObj.getTime())) {
        return 'Invalid date'
      }
      
      const diffInHours = (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60)
      
      if (diffInHours < 1) return 'Just now'
      if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`
      if (diffInHours < 48) return 'Yesterday'
      return dateObj.toLocaleDateString()
    } catch (error) {
      console.error('Error formatting date:', error)
      return 'Invalid date'
    }
  }

  if (emails.length === 0) {
    return (
      <div className="card text-center py-8">
        <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Priority Emails</h3>
        <p className="text-gray-600">All your important emails are up to date!</p>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Priority Emails</h3>
        <span className="bg-red-100 text-red-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
          {emails.length} urgent
        </span>
      </div>

      <div className="space-y-4">
        {emails.map((email) => (
          <div
            key={email.id}
            className={`border-l-4 p-4 rounded-r-lg ${getPriorityColor(email.priority)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-2">
                  {getPriorityIcon(email.priority)}
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {email.priority} Priority
                  </span>
                  <span className="text-xs text-gray-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDate(email.date)}
                  </span>
                </div>
                
                <h4 className="text-sm font-semibold text-gray-900 mb-1">
                  {email.subject}
                </h4>
                
                <p className="text-sm text-gray-600 mb-2">
                  From: <span className="font-medium">{email.from}</span>
                </p>
                
                <p className="text-sm text-gray-700 line-clamp-2">
                  {email.snippet}
                </p>
              </div>
              
              <div className="ml-4 flex-shrink-0">
                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  View →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start">
          <Mail className="w-5 h-5 text-blue-500 mr-2 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900 mb-1">Need to take action?</p>
            <p className="text-sm text-blue-700">
              These emails require your attention. Click "View" to open them in Gmail and take action.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PriorityEmails
