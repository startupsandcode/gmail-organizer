import React from 'react'
import { DailySummary } from '../types/email'
import { TrendingUp, Archive, Tag, Clock, CheckCircle } from 'lucide-react'

interface DailySummaryCardProps {
  summary: DailySummary | null
}

const DailySummaryCard: React.FC<DailySummaryCardProps> = ({ summary }) => {
  // Mock data for demonstration
  const mockSummary: DailySummary = {
    date: new Date(),
    emailsProcessed: 47,
    emailsArchived: 23,
    labelsCreated: ['Client Follow-ups', 'Project Updates', 'Meeting Notes'],
    categoriesUsed: ['Work', 'Personal', 'Newsletters'],
    topPriorityEmails: [],
    timeSaved: 15
  }

  const data = summary || mockSummary

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Today's Summary</h3>
        <div className="flex items-center text-sm text-gray-500">
          <Clock className="w-4 h-4 mr-1" />
          {data.date.toLocaleDateString()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="w-6 h-6 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.emailsProcessed}</p>
          <p className="text-sm text-gray-600">Emails Processed</p>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Archive className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.emailsArchived}</p>
          <p className="text-sm text-gray-600">Emails Archived</p>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Tag className="w-6 h-6 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.labelsCreated.length}</p>
          <p className="text-sm text-gray-600">New Labels</p>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Clock className="w-6 h-6 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.timeSaved}m</p>
          <p className="text-sm text-gray-600">Time Saved</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Labels Created Today</h4>
          <div className="flex flex-wrap gap-2">
            {data.labelsCreated.map((label, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
              >
                <Tag className="w-3 h-3 mr-1" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-900 mb-2">Categories Used</h4>
          <div className="flex flex-wrap gap-2">
            {data.categoriesUsed.map((category, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800"
              >
                <CheckCircle className="w-3 h-3 mr-1" />
                {category}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-green-50 rounded-lg">
        <div className="flex items-center">
          <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
          <p className="text-sm text-green-700">
            <span className="font-medium">Great job!</span> You saved {data.timeSaved} minutes today by letting us organize your emails automatically.
          </p>
        </div>
      </div>
    </div>
  )
}

export default DailySummaryCard
