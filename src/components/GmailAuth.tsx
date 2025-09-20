import React, { useState } from 'react'
import { UserProfile } from '../types/user'
import { Mail, Shield, CheckCircle, AlertCircle } from 'lucide-react'
import { gmailAPI } from '../services/api'

interface GmailAuthProps {
  onConnect: () => void
  userProfile: UserProfile
}

const GmailAuth: React.FC<GmailAuthProps> = ({ onConnect, userProfile }) => {
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConnect = async () => {
    setIsConnecting(true)
    setError(null)

    try {
      // Get Google OAuth URL
      const { authUrl } = await gmailAPI.getAuthUrl()
      
      // Redirect to Google OAuth
      window.location.href = authUrl
    } catch (err) {
      console.error('OAuth error:', err)
      setError('Failed to connect to Gmail. Please try again.')
      setIsConnecting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-4">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Connect Your Gmail</h1>
          <p className="text-gray-600">Let's connect to your Gmail account to start organizing your emails</p>
        </div>

        <div className="card">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">G</span>
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Gmail Integration</h2>
            <p className="text-gray-600">
              We'll securely connect to your Gmail account to organize your emails automatically.
            </p>
          </div>

          {/* Security Features */}
          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Shield className="w-5 h-5 text-green-500 mr-2" />
              Your Data is Secure
            </h3>
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500 mr-3" />
                <span>We only read and organize your emails - never send or delete</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500 mr-3" />
                <span>Your data is encrypted and never shared with third parties</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500 mr-3" />
                <span>You can revoke access at any time from your Google account</span>
              </div>
            </div>
          </div>

          {/* User Profile Summary */}
          <div className="bg-primary-50 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-gray-900 mb-3">Your Profile</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Name:</span>
                <span className="ml-2 font-medium">{userProfile.name}</span>
              </div>
              <div>
                <span className="text-gray-500">Role:</span>
                <span className="ml-2 font-medium">{userProfile.workRole}</span>
              </div>
              <div>
                <span className="text-gray-500">Industry:</span>
                <span className="ml-2 font-medium">{userProfile.industry}</span>
              </div>
              <div>
                <span className="text-gray-500">Email Volume:</span>
                <span className="ml-2 font-medium capitalize">{userProfile.emailVolume}</span>
              </div>
            </div>
            <div className="mt-3">
              <span className="text-gray-500 text-sm">Priorities:</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {userProfile.priorities.map((priority, index) => (
                  <span key={index} className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs">
                    {priority}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                <span className="text-red-700">{error}</span>
              </div>
            </div>
          )}

          <button
            onClick={handleConnect}
            disabled={isConnecting}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isConnecting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Connecting to Gmail...</span>
              </>
            ) : (
              <>
                <Mail className="w-5 h-5" />
                <span>Connect Gmail Account</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-gray-500 mt-4">
            By connecting, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  )
}

export default GmailAuth
