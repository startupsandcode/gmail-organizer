import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Survey from './components/Survey'
import Dashboard from './components/Dashboard'
import OAuthCallback from './components/OAuthCallback'
import { UserProfile } from './types/user'
import { AuthProvider } from './contexts/AuthContext'

function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user profile exists in localStorage
    const savedProfile = localStorage.getItem('gmail-organizer-profile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
    setIsLoading(false)
  }, [])

  const handleSurveyComplete = (profile: UserProfile) => {
    setUserProfile(profile)
    localStorage.setItem('gmail-organizer-profile', JSON.stringify(profile))
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route 
              path="/" 
              element={
                userProfile ? 
                <Dashboard userProfile={userProfile} /> : 
                <Survey onComplete={handleSurveyComplete} />
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                userProfile ? 
                <Dashboard userProfile={userProfile} /> : 
                <Survey onComplete={handleSurveyComplete} />
              } 
            />
            <Route 
              path="/oauth/callback" 
              element={<OAuthCallback />} 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
