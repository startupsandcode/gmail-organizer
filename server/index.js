const express = require('express');
const cors = require('cors');
const { google } = require('googleapis');
const { OAuth2Client } = require('google-auth-library');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Gmail API setup
const oauth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

// Helper function to sanitize label names for Gmail
function sanitizeLabelName(name) {
  // Gmail label names cannot contain certain characters
  return name
    .replace(/[^\w\s-]/g, '') // Remove special characters except word chars, spaces, and hyphens
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim() // Remove leading/trailing spaces
    .substring(0, 50); // Limit to 50 characters
}

// Email categorization logic
class EmailCategorizer {
  constructor(userProfile) {
    this.userProfile = userProfile;
    this.categories = this.initializeCategories();
  }

  initializeCategories() {
    const baseCategories = {
      'Work': {
        keywords: ['meeting', 'project', 'deadline', 'client', 'team', 'work', 'business'],
        priority: 'high',
        shouldArchive: false,
        color: '#4285f4'
      },
      'Personal': {
        keywords: ['family', 'friend', 'personal', 'birthday', 'holiday', 'vacation'],
        priority: 'medium',
        shouldArchive: true,
        color: '#34a853'
      },
      'Newsletters': {
        keywords: ['newsletter', 'unsubscribe', 'marketing', 'promotion', 'sale', 'offer'],
        priority: 'low',
        shouldArchive: true,
        color: '#fbbc04'
      },
      'Urgent': {
        keywords: ['urgent', 'asap', 'immediately', 'emergency', 'critical', 'deadline'],
        priority: 'urgent',
        shouldArchive: false,
        color: '#ea4335'
      }
    };

    // Customize based on user profile
    if (this.userProfile.workRole.toLowerCase().includes('sales')) {
      baseCategories['Sales'] = {
        keywords: ['lead', 'prospect', 'quotation', 'proposal', 'deal', 'revenue'],
        priority: 'high',
        shouldArchive: false,
        color: '#9c27b0'
      };
    }

    if (this.userProfile.industry.toLowerCase().includes('tech')) {
      baseCategories['Technical'] = {
        keywords: ['bug', 'feature', 'code', 'deployment', 'api', 'database', 'server'],
        priority: 'high',
        shouldArchive: false,
        color: '#ff9800'
      };
    }

    return baseCategories;
  }

  categorizeEmail(email) {
    const subject = email.subject.toLowerCase();
    const snippet = email.snippet.toLowerCase();
    const from = email.from.toLowerCase();

    let bestCategory = 'Work';
    let bestScore = 0;
    let priority = 'medium';
    let shouldArchive = false;

    for (const [categoryName, category] of Object.entries(this.categories)) {
      let score = 0;
      
      // Check keywords in subject and snippet
      category.keywords.forEach(keyword => {
        if (subject.includes(keyword)) score += 3;
        if (snippet.includes(keyword)) score += 2;
        if (from.includes(keyword)) score += 1;
      });

      // Check user priorities
      if (this.userProfile.priorities.some(p => 
        category.keywords.some(k => p.toLowerCase().includes(k))
      )) {
        score += 2;
      }

      if (score > bestScore) {
        bestScore = score;
        bestCategory = categoryName;
        priority = category.priority;
        shouldArchive = category.shouldArchive;
      }
    }

    // Special handling for urgent emails
    if (priority === 'urgent' || bestScore === 0) {
      priority = 'urgent';
      shouldArchive = false;
    }

    return {
      category: bestCategory,
      priority,
      shouldArchive,
      confidence: Math.min(bestScore / 10, 1)
    };
  }
}

// Routes
app.get('/api/auth/google', (req, res) => {
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/gmail.labels'
    ],
    redirect_uri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback'
  });
  res.json({ authUrl });
});

// Handle OAuth callback from Google (GET request)
app.get('/api/auth/google/callback', async (req, res) => {
  try {
    const { code, error } = req.query;
    
    if (error) {
      console.error('OAuth error:', error);
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/callback?error=${encodeURIComponent(error)}`);
    }
    
    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/callback?error=no_code`);
    }
    
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);
    
    // Redirect to frontend with success and tokens
    const tokenParams = new URLSearchParams({
      success: 'true',
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || '',
      expires_in: tokens.expiry_date ? Math.floor((tokens.expiry_date - Date.now()) / 1000).toString() : ''
    });
    
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/callback?${tokenParams.toString()}`);
  } catch (error) {
    console.error('Error during OAuth callback:', error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/oauth/callback?error=${encodeURIComponent(error.message)}`);
  }
});

// Keep POST route for API calls
app.post('/api/auth/google/callback', async (req, res) => {
  try {
    const { code } = req.body;
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);
    
    res.json({ 
      success: true, 
      tokens,
      message: 'Gmail connected successfully' 
    });
  } catch (error) {
    console.error('Error during OAuth callback:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to connect to Gmail' 
    });
  }
});

app.post('/api/emails/organize', async (req, res) => {
  try {
    const { userProfile, accessToken } = req.body;
    
    // Set credentials
    oauth2Client.setCredentials({ access_token: accessToken });
    
    // Get emails from inbox
    const response = await gmail.users.messages.list({
      userId: 'me',
      q: 'in:inbox',
      maxResults: 50
    });

    const messages = response.data.messages || [];
    const categorizer = new EmailCategorizer(userProfile);
    const processedEmails = [];
    const labelsToCreate = new Set();

    // Process each email
    for (const message of messages) {
      const email = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'full'
      });

      const headers = email.data.payload.headers;
      const subject = headers.find(h => h.name === 'Subject')?.value || '';
      const from = headers.find(h => h.name === 'From')?.value || '';
      const date = new Date(parseInt(email.data.internalDate));

      const emailData = {
        id: message.id,
        subject,
        from,
        date,
        snippet: email.data.snippet,
        labels: email.data.labelIds || []
      };

      const categorization = categorizer.categorizeEmail(emailData);
      
      processedEmails.push({
        ...emailData,
        category: categorization.category,
        priority: categorization.priority,
        shouldArchive: categorization.shouldArchive,
        confidence: categorization.confidence
      });

      labelsToCreate.add(categorization.category);
    }

    // Get existing labels first
    const existingLabelsResponse = await gmail.users.labels.list({
      userId: 'me'
    });
    const existingLabels = existingLabelsResponse.data.labels || [];
    const existingLabelNames = existingLabels.map(label => label.name);
    
    // Create labels that don't exist
    const createdLabels = [];
    const labelIdMap = new Map();
    
    // Map existing labels
    existingLabels.forEach(label => {
      labelIdMap.set(label.name, label.id);
    });
    
    for (const labelName of labelsToCreate) {
      try {
        const sanitizedName = sanitizeLabelName(labelName);
        if (!sanitizedName) {
          console.log(`Skipping invalid label name: ${labelName}`);
          continue;
        }
        
        if (!existingLabelNames.includes(sanitizedName)) {
          const label = await gmail.users.labels.create({
            userId: 'me',
            requestBody: {
              name: sanitizedName,
              labelListVisibility: 'labelShow',
              messageListVisibility: 'show'
            }
          });
          createdLabels.push(label.data);
          labelIdMap.set(labelName, label.data.id);
          console.log(`Created label: ${sanitizedName}`);
        } else {
          // Find existing label ID
          const existingLabel = existingLabels.find(l => l.name === sanitizedName);
          if (existingLabel) {
            labelIdMap.set(labelName, existingLabel.id);
            console.log(`Using existing label: ${sanitizedName}`);
          }
        }
      } catch (error) {
        console.error(`Error creating label ${labelName}:`, error);
      }
    }

    // Apply labels and archive emails
    for (const email of processedEmails) {
      try {
        const labelId = labelIdMap.get(email.category);
        if (labelId) {
          // Add label
          await gmail.users.messages.modify({
            userId: 'me',
            id: email.id,
            requestBody: {
              addLabelIds: [labelId]
            }
          });
        }

        // Archive if needed
        if (email.shouldArchive) {
          await gmail.users.messages.modify({
            userId: 'me',
            id: email.id,
            requestBody: {
              removeLabelIds: ['INBOX']
            }
          });
        }
      } catch (error) {
        console.error(`Error processing email ${email.id}:`, error);
      }
    }

    res.json({
      success: true,
      processedEmails: processedEmails.length,
      createdLabels: createdLabels.length,
      labelsCreated: createdLabels.map(l => l.name),
      emails: processedEmails
    });

  } catch (error) {
    console.error('Error organizing emails:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to organize emails' 
    });
  }
});

app.get('/api/labels', async (req, res) => {
  try {
    const { accessToken } = req.query;
    oauth2Client.setCredentials({ access_token: accessToken });

    const response = await gmail.users.labels.list({
      userId: 'me'
    });

    res.json({ 
      success: true, 
      labels: response.data.labels || [] 
    });
  } catch (error) {
    console.error('Error fetching labels:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch labels' 
    });
  }
});

app.get('/api/emails', async (req, res) => {
  try {
    const { accessToken } = req.query;
    oauth2Client.setCredentials({ access_token: accessToken });

    const response = await gmail.users.messages.list({
      userId: 'me',
      q: 'in:inbox',
      maxResults: 20
    });

    const messages = response.data.messages || [];
    const emails = [];

    for (const message of messages.slice(0, 10)) {
      const email = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'full'
      });

      const headers = email.data.payload.headers;
      const subject = headers.find(h => h.name === 'Subject')?.value || '';
      const from = headers.find(h => h.name === 'From')?.value || '';
      const date = new Date(parseInt(email.data.internalDate));

      emails.push({
        id: message.id,
        subject,
        from,
        date,
        snippet: email.data.snippet,
        labels: email.data.labelIds || [],
        isRead: !email.data.labelIds?.includes('UNREAD'),
        isImportant: email.data.labelIds?.includes('IMPORTANT') || false
      });
    }

    res.json({ emails });
  } catch (error) {
    console.error('Error fetching emails:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch emails' 
    });
  }
});

// Daily summary email
app.post('/api/summary/send', async (req, res) => {
  try {
    const { userProfile, summary, accessToken } = req.body;
    
    // This would send a summary email to the user
    // For now, we'll just log it
    console.log('Daily summary for', userProfile.name, ':', summary);
    
    res.json({ 
      success: true, 
      message: 'Summary sent successfully' 
    });
  } catch (error) {
    console.error('Error sending summary:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send summary' 
    });
  }
});

// Schedule daily summary (runs at 6 PM every day)
cron.schedule('0 18 * * *', async () => {
  console.log('Running daily summary job...');
  // This would process all users and send daily summaries
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
