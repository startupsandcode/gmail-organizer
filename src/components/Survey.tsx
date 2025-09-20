import React, { useState } from 'react'
import { UserProfile, SurveyQuestion, SurveyResponse } from '../types/user'
import { Mail, Briefcase, BarChart3, Settings, CheckCircle } from 'lucide-react'

interface SurveyProps {
  onComplete: (profile: UserProfile) => void
}

const Survey: React.FC<SurveyProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [responses, setResponses] = useState<SurveyResponse[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const questions: SurveyQuestion[] = [
    {
      id: 'name',
      question: "What's your name?",
      type: 'text',
      required: true
    },
    {
      id: 'workRole',
      question: "What's your primary work role?",
      type: 'select',
      options: [
        'Executive/Manager',
        'Sales Professional',
        'Marketing Professional',
        'Developer/Engineer',
        'Designer',
        'Consultant',
        'Student',
        'Other'
      ],
      required: true
    },
    {
      id: 'industry',
      question: "What industry do you work in?",
      type: 'select',
      options: [
        'Technology',
        'Finance',
        'Healthcare',
        'Education',
        'Retail',
        'Manufacturing',
        'Consulting',
        'Non-profit',
        'Other'
      ],
      required: true
    },
    {
      id: 'emailVolume',
      question: "How many emails do you typically receive per day?",
      type: 'radio',
      options: ['Less than 20', '20-50', '50-100', 'More than 100'],
      required: true
    },
    {
      id: 'priorities',
      question: "What are your top 3 email priorities? (Select up to 3)",
      type: 'multiselect',
      options: [
        'Client communications',
        'Internal team updates',
        'Project deadlines',
        'Sales opportunities',
        'Meeting requests',
        'Newsletters/Updates',
        'Personal emails',
        'Urgent requests',
        'Follow-ups'
      ],
      required: true
    }
  ]

  const handleAnswer = (questionId: string, answer: string | string[]) => {
    const existingResponseIndex = responses.findIndex(r => r.questionId === questionId)
    const newResponse: SurveyResponse = { questionId, answer }

    if (existingResponseIndex >= 0) {
      const updatedResponses = [...responses]
      updatedResponses[existingResponseIndex] = newResponse
      setResponses(updatedResponses)
    } else {
      setResponses([...responses, newResponse])
    }
  }

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleSubmit()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    
    // Create user profile from responses
    const nameResponse = responses.find(r => r.questionId === 'name')
    const workRoleResponse = responses.find(r => r.questionId === 'workRole')
    const industryResponse = responses.find(r => r.questionId === 'industry')
    const emailVolumeResponse = responses.find(r => r.questionId === 'emailVolume')
    const prioritiesResponse = responses.find(r => r.questionId === 'priorities')

    const profile: UserProfile = {
      id: Date.now().toString(),
      name: nameResponse?.answer as string || '',
      email: '', // Will be filled after Gmail auth
      workRole: workRoleResponse?.answer as string || '',
      industry: industryResponse?.answer as string || '',
      emailVolume: (emailVolumeResponse?.answer as string)?.toLowerCase().includes('less than 20') ? 'low' :
                   (emailVolumeResponse?.answer as string)?.toLowerCase().includes('20-50') ? 'medium' : 'high',
      priorities: prioritiesResponse?.answer as string[] || [],
      preferences: {
        autoArchive: true,
        dailySummary: true,
        priorityAlerts: true
      },
      createdAt: new Date()
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    onComplete(profile)
    setIsSubmitting(false)
  }

  const currentQuestion = questions[currentStep]
  const currentResponse = responses.find(r => r.questionId === currentQuestion.id)
  const canProceed = currentResponse && (
    Array.isArray(currentResponse.answer) ? 
    currentResponse.answer.length > 0 : 
    currentResponse.answer.toString().trim() !== ''
  )

  const renderQuestion = () => {
    switch (currentQuestion.type) {
      case 'text':
        return (
          <input
            type="text"
            className="input-field"
            placeholder="Enter your name"
            value={currentResponse?.answer as string || ''}
            onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
          />
        )
      
      case 'select':
        return (
          <select
            className="input-field"
            value={currentResponse?.answer as string || ''}
            onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
          >
            <option value="">Select an option</option>
            {currentQuestion.options?.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        )
      
      case 'radio':
        return (
          <div className="space-y-3">
            {currentQuestion.options?.map((option) => (
              <label key={option} className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name={currentQuestion.id}
                  value={option}
                  checked={currentResponse?.answer === option}
                  onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        )
      
      case 'multiselect':
        const selectedAnswers = (currentResponse?.answer as string[]) || []
        return (
          <div className="space-y-3">
            {currentQuestion.options?.map((option) => (
              <label key={option} className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAnswers.includes(option)}
                  onChange={(e) => {
                    const newAnswers = e.target.checked
                      ? [...selectedAnswers, option]
                      : selectedAnswers.filter(a => a !== option)
                    handleAnswer(currentQuestion.id, newAnswers.slice(0, 3)) // Limit to 3
                  }}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
            <p className="text-sm text-gray-500 mt-2">Select up to 3 options</p>
          </div>
        )
      
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-4">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Gmail Organizer</h1>
          <p className="text-gray-600">Let's personalize your email experience with just 5 quick questions</p>
        </div>

        <div className="card">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Question {currentStep + 1} of {questions.length}
              </span>
              <span className="text-sm text-gray-500">
                {Math.round(((currentStep + 1) / questions.length) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {currentQuestion.question}
            </h2>
            {renderQuestion()}
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <button
              onClick={handleNext}
              disabled={!canProceed || isSubmitting}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Setting up...</span>
                </>
              ) : currentStep === questions.length - 1 ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Complete Setup</span>
                </>
              ) : (
                'Next'
              )}
            </button>
          </div>
        </div>

        {/* Features Preview */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4">
            <Briefcase className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <h3 className="font-semibold text-gray-900">Smart Organization</h3>
            <p className="text-sm text-gray-600">Automatically categorize and label your emails</p>
          </div>
          <div className="text-center p-4">
            <BarChart3 className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <h3 className="font-semibold text-gray-900">Daily Summaries</h3>
            <p className="text-sm text-gray-600">Get insights on your email productivity</p>
          </div>
          <div className="text-center p-4">
            <Settings className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <h3 className="font-semibold text-gray-900">Priority Alerts</h3>
            <p className="text-sm text-gray-600">Never miss important emails again</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Survey
