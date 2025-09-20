# Gmail Organizer

An AI-powered Gmail organizer that automatically categorizes and organizes your emails based on a personalized survey. The app learns your preferences and helps you stay productive by automatically labeling emails, archiving non-important ones, and providing daily summaries.

## Features

- **Personalized Survey**: 5 quick questions to understand your email habits and priorities
- **Smart Categorization**: Automatically categorizes emails based on content and your preferences
- **Auto-Labeling**: Creates and applies labels automatically
- **Smart Archiving**: Moves non-important emails out of your inbox
- **Daily Summaries**: Sends you a summary of what was organized and top priority emails
- **Priority Alerts**: Highlights urgent and important emails
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Router for navigation
- Lucide React for icons

### Backend
- Node.js with Express
- Google Gmail API for email access
- OAuth2 for authentication
- Node-cron for scheduled tasks
- Nodemailer for sending summaries

## Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd gmail-organizer
```

### 2. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 3. Google OAuth Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API
4. Create OAuth 2.0 credentials:
   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
   - Set application type to "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback`
     - `http://localhost:3000` (for development)
5. Download the credentials JSON file

### 4. Environment Configuration

1. Copy `env.example` to `.env` in the root directory
2. Fill in your Google OAuth credentials:
```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
```

### 5. Run the Application

#### Development Mode
```bash
# Terminal 1: Start the backend server
cd server
npm start

# Terminal 2: Start the frontend development server
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

#### Production Mode
```bash
# Build the frontend
npm run build

# Start the production server
npm start
```

## Usage

1. **Complete the Survey**: Answer 5 quick questions about your work role, industry, email volume, and priorities
2. **Connect Gmail**: Authorize the app to access your Gmail account
3. **Automatic Organization**: The app will start organizing your emails based on your preferences
4. **Review Results**: Check the dashboard to see organized emails and daily summaries
5. **Daily Summaries**: Receive email summaries of your organized inbox

## Survey Questions

The app asks only 5 essential questions:

1. **Name**: Your full name
2. **Work Role**: Your primary job function (Executive, Sales, Marketing, Developer, etc.)
3. **Industry**: Your industry sector (Technology, Finance, Healthcare, etc.)
4. **Email Volume**: How many emails you receive daily (Less than 20, 20-50, 50-100, 100+)
5. **Priorities**: Your top 3 email priorities (Client communications, Internal updates, etc.)

## Email Categories

The app automatically creates categories based on your profile:

- **Work**: Business-related emails
- **Personal**: Personal and family emails
- **Newsletters**: Marketing and subscription emails
- **Urgent**: Time-sensitive emails
- **Sales**: Lead and prospect emails (for sales roles)
- **Technical**: Bug reports and technical discussions (for tech roles)

## API Endpoints

- `GET /api/auth/google` - Get Google OAuth URL
- `POST /api/auth/google/callback` - Handle OAuth callback
- `POST /api/emails/organize` - Organize emails based on user profile
- `GET /api/emails` - Fetch user's emails
- `POST /api/summary/send` - Send daily summary email

## Security & Privacy

- **Read-Only Access**: The app only reads and organizes emails, never sends or deletes
- **Encrypted Storage**: All data is encrypted and stored securely
- **OAuth2 Security**: Uses Google's secure OAuth2 authentication
- **No Data Sharing**: Your email data is never shared with third parties
- **Revocable Access**: You can revoke access anytime from your Google account

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/yourusername/gmail-organizer/issues) page
2. Create a new issue with detailed information
3. Contact support at support@gmailorganizer.com

## Roadmap

- [ ] Machine learning-based categorization
- [ ] Custom rule creation
- [ ] Team collaboration features
- [ ] Mobile app
- [ ] Integration with other email providers
- [ ] Advanced analytics and insights
