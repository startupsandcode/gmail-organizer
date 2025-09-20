import React from 'react'
import { Email } from '../types/email'
import { Clock, Star, Tag, Archive } from 'lucide-react'

interface EmailListProps {
  emails: Email[]
  isLoading: boolean
}

const EmailList: React.FC<EmailListProps> = ({ emails, isLoading }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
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

  if (isLoading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span className="ml-3 text-gray-600">Loading emails...</span>
        </div>
      </div>
    )
  }

  if (emails.length === 0) {
    return (
      <div className="card text-center py-12">
        <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No emails found</h3>
        <p className="text-gray-600">Your inbox is empty or emails are being loaded.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {emails.map((email) => (
        <div
          key={email.id}
          className={`card hover:shadow-md transition-shadow duration-200 ${
            !email.isRead ? 'border-l-4 border-l-primary-500' : ''
          }`}
        >
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-semibold text-sm">
                  {email.from.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <h3 className={`text-sm font-medium ${!email.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                    {email.from}
                  </h3>
                  {email.isImportant && (
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(email.priority)}`}>
                    {email.priority}
                  </span>
                  <span className="text-xs text-gray-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDate(email.date)}
                  </span>
                </div>
              </div>
              
              <h4 className={`text-sm font-medium mb-1 ${!email.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                {email.subject}
              </h4>
              
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {email.snippet}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {email.labels.map((label, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {label}
                    </span>
                  ))}
                </div>
                
                <div className="flex items-center space-x-2">
                  {email.shouldArchive && (
                    <span className="text-xs text-gray-500 flex items-center">
                      <Archive className="w-3 h-3 mr-1" />
                      Will archive
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default EmailList
