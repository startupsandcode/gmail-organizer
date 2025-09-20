export interface Email {
  id: string
  threadId: string
  subject: string
  from: string
  to: string[]
  date: Date | string
  snippet: string
  body: string
  labels: string[]
  isRead: boolean
  isImportant: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: string
  shouldArchive: boolean
}

export interface EmailCategory {
  name: string
  keywords: string[]
  priority: 'low' | 'medium' | 'high'
  shouldArchive: boolean
  color: string
}

export interface DailySummary {
  date: Date
  emailsProcessed: number
  emailsArchived: number
  labelsCreated: string[]
  categoriesUsed: string[]
  topPriorityEmails: Email[]
  timeSaved: number // in minutes
}
