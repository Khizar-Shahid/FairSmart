# Email Configuration Guide

This guide explains how to configure email sending for OTP verification using Nodemailer.

## Required Environment Variables

Add these variables to your `server/.env` file:

```env
# Email Configuration (for OTP verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Setup Instructions

### Option 1: Gmail (Recommended for Development)

1. **Enable 2-Factor Authentication** on your Gmail account:
   - Go to https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate an App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Enter "FareSmart Admin" as the name
   - Click "Generate"
   - Copy the 16-character password (no spaces)

3. **Update your `.env` file**:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-character-app-password
   ```

### Option 2: Other Email Providers

#### Outlook/Hotmail
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

#### Yahoo Mail
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_USER=your-email@yahoo.com
SMTP_PASS=your-app-password
```

#### Custom SMTP Server
```env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_USER=your-email@domain.com
SMTP_PASS=your-password
```

### Option 3: Production Email Services (Recommended for Production)

For production, consider using professional email services:

#### SendGrid
1. Sign up at https://sendgrid.com
2. Create an API key
3. Update `.env`:
   ```env
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_USER=apikey
   SMTP_PASS=your-sendgrid-api-key
   ```

#### AWS SES
1. Set up AWS SES
2. Get SMTP credentials
3. Update `.env`:
   ```env
   SMTP_HOST=email-smtp.region.amazonaws.com
   SMTP_PORT=587
   SMTP_USER=your-ses-smtp-username
   SMTP_PASS=your-ses-smtp-password
   ```

#### Mailgun
1. Sign up at https://www.mailgun.com
2. Get SMTP credentials
3. Update `.env`:
   ```env
   SMTP_HOST=smtp.mailgun.org
   SMTP_PORT=587
   SMTP_USER=your-mailgun-username
   SMTP_PASS=your-mailgun-password
   ```

## Testing Email Configuration

After updating your `.env` file:

1. Restart your backend server:
   ```bash
   npm run dev
   ```

2. Try signing up a new user through the app

3. Check your email inbox (and spam folder) for the OTP

## Troubleshooting

### Error: "Invalid login"
- Make sure you're using an App Password (not your regular Gmail password)
- For Gmail, ensure 2-Factor Authentication is enabled

### Error: "Connection timeout"
- Check your firewall settings
- Verify SMTP_HOST and SMTP_PORT are correct
- Some networks block SMTP ports - try port 465 with `secure: true` in emailService.ts

### Error: "Authentication failed"
- Double-check SMTP_USER and SMTP_PASS in `.env`
- Make sure there are no extra spaces or quotes
- For Gmail, regenerate your App Password

### Emails going to spam
- This is normal for development emails
- For production, set up SPF, DKIM, and DMARC records
- Use a professional email service (SendGrid, AWS SES, etc.)

## Security Notes

1. **Never commit `.env` file** to version control
2. **Use App Passwords** instead of your main email password
3. **Rotate credentials** regularly in production
4. **Use environment-specific** email services for production

## Example Complete `.env` File

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/faresmart

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRES_IN=7d

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

