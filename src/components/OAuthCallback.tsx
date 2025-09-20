import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { gmailAPI } from '../services/api'
import { CheckCircle, AlertCircle, Loader } from 'lucide-react'

const OAuthCallback: React.FC = () => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const handleCallback = () => {
      try {
        // Get parameters from URL
        const urlParams = new URLSearchParams(window.location.search)
        const success = urlParams.get('success')
        const error = urlParams.get('error')
        const accessToken = urlParams.get('access_token')
        const refreshToken = urlParams.get('refresh_token')

        if (error) {
          throw new Error(decodeURIComponent(error))
        }

        if (success === 'true' && accessToken) {
          // Store tokens
          localStorage.setItem('gmail-access-token', accessToken)
          if (refreshToken) {
            localStorage.setItem('gmail-refresh-token', refreshToken)
          }
          
          setStatus('success')
          setMessage('Gmail connected successfully!')
          
          // Redirect to dashboard after a short delay
          setTimeout(() => {
            navigate('/dashboard')
          }, 2000)
        } else {
          throw new Error('No authorization code received')
        }
      } catch (error) {
        console.error('OAuth callback error:', error)
        setStatus('error')
        setMessage(error instanceof Error ? error.message : 'An unexpected error occurred')
        
        // Redirect to home after error
        setTimeout(() => {
          navigate('/')
        }, 3000)
      }
    }

    handleCallback()
  }, [navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="card text-center">
          {status === 'loading' && (
            <>
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Connecting to Gmail...</h2>
              <p className="text-gray-600">Please wait while we set up your account.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Success!</h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Connection Failed</h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <p className="text-sm text-gray-500">Redirecting to home page...</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default OAuthCallback
