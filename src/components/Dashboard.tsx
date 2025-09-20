import React, { useState, useEffect } from 'react'
import { UserProfile } from '../types/user'
import { Email, DailySummary } from '../types/email'
import { Mail, Archive, Tag, TrendingUp, Clock, AlertCircle, CheckCircle } from 'lucide-react'
import GmailAuth from './GmailAuth'
import EmailList from './EmailList'
import DailySummaryCard from './DailySummaryCard'
import PriorityEmails from './PriorityEmails'
import { gmailAPI } from '../services/api'

interface DashboardProps {
  userProfile: UserProfile
}

const Dashboard: React.FC<DashboardProps> = ({ userProfile }) => {
  const [isGmailConnected, setIsGmailConnected] = useState(false)
  const [emails, setEmails] = useState<Email[]>([])
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'inbox' | 'organized' | 'summary'>('inbox')

  useEffect(() => {
    // Check if Gmail is already connected
    const gmailToken = localStorage.getItem('gmail-access-token')
    if (gmailToken) {
      setIsGmailConnected(true)
      loadEmails()
    }
  }, [])

  const loadEmails = async () => {
    setIsLoading(true)
    try {
      const accessToken = localStorage.getItem('gmail-access-token')
      if (!accessToken) {
        throw new Error('No access token found')
      }
      
      const response = await gmailAPI.getEmails(accessToken)
      setEmails(response.emails || [])
    } catch (error) {
      console.error('Error loading emails:', error)
      // Fallback to mock data for demo
      const mockEmails: Email[] = [
        {
          id: '1',
          threadId: 'thread1',
          subject: 'Project Update - Q1 Results',
          from: 'john.doe@company.com',
          to: [userProfile.email],
          date: new Date(),
          snippet: 'Here are the latest updates on our Q1 project...',
          body: 'Full email body...',
          labels: ['Work', 'Projects'],
          isRead: false,
          isImportant: true,
          priority: 'high',
          category: 'Work',
          shouldArchive: false
        },
        {
          id: '2',
          threadId: 'thread2',
          subject: 'Newsletter - Weekly Tech Updates',
          from: 'newsletter@tech.com',
          to: [userProfile.email],
          date: new Date(Date.now() - 86400000),
          snippet: 'This week in tech: AI developments, new frameworks...',
          body: 'Full newsletter content...',
          labels: ['Newsletters'],
          isRead: true,
          isImportant: false,
          priority: 'low',
          category: 'Newsletters',
          shouldArchive: true
        }
      ]
      setEmails(mockEmails)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGmailConnect = () => {
    setIsGmailConnected(true)
    loadEmails()
  }

  const handleOrganizeEmails = async () => {
    setIsLoading(true)
    try {
      const accessToken = localStorage.getItem('gmail-access-token')
      if (!accessToken) {
        throw new Error('No access token found')
      }
      
      const response = await gmailAPI.organizeEmails(userProfile, accessToken)
      console.log('Emails organized:', response)
      loadEmails() // Reload emails after organization
    } catch (error) {
      console.error('Error organizing emails:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const stats = {
    totalEmails: emails.length,
    unreadEmails: emails.filter(e => !e.isRead).length,
    importantEmails: emails.filter(e => e.isImportant).length,
    archivedToday: emails.filter(e => e.shouldArchive).length
  }

  if (!isGmailConnected) {
    return <GmailAuth onConnect={handleGmailConnect} userProfile={userProfile} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Gmail Organizer</h1>
                <p className="text-sm text-gray-500">Welcome back, {userProfile.name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleOrganizeEmails}
                disabled={isLoading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Organizing...</span>
                  </>
                ) : (
                  <>
                    <Archive className="w-4 h-4" />
                    <span>Organize Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Mail className="w-8 h-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Emails</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalEmails}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertCircle className="w-8 h-8 text-orange-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Unread</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.unreadEmails}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Important</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.importantEmails}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Archive className="w-8 h-8 text-blue-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Archived Today</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.archivedToday}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'inbox', label: 'Inbox', icon: Mail },
              { id: 'organized', label: 'Organized', icon: Tag },
              { id: 'summary', label: 'Summary', icon: TrendingUp }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'inbox' && (
            <EmailList emails={emails} isLoading={isLoading} />
          )}
          
          {activeTab === 'organized' && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Organized Emails</h3>
              <p className="text-gray-600">Your emails have been automatically organized into categories and labels.</p>
              {/* This would show organized emails by category */}
            </div>
          )}
          
          {activeTab === 'summary' && (
            <div className="space-y-6">
              <DailySummaryCard summary={dailySummary} />
              <PriorityEmails emails={emails.filter(e => e.isImportant)} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
