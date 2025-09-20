export interface UserProfile {
  id: string
  name: string
  email: string
  workRole: string
  industry: string
  emailVolume: 'low' | 'medium' | 'high'
  priorities: string[]
  preferences: {
    autoArchive: boolean
    dailySummary: boolean
    priorityAlerts: boolean
  }
  createdAt: Date
}

export interface SurveyQuestion {
  id: string
  question: string
  type: 'text' | 'select' | 'multiselect' | 'radio'
  options?: string[]
  required: boolean
}

export interface SurveyResponse {
  questionId: string
  answer: string | string[]
}
