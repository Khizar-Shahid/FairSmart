# 📧 Email Configuration & Testing Guide

This guide will walk you through setting up email for OTP verification and testing it.

## 🚀 Quick Start (Gmail - Recommended for Development)

### Step 1: Enable 2-Factor Authentication

1. Go to https://myaccount.google.com/security
2. Scroll to "How you sign in to Google"
3. Click on **2-Step Verification**
4. Follow the prompts to enable it (you'll need your phone)

### Step 2: Generate App Password

1. Go to https://myaccount.google.com/apppasswords
   - If you don't see this link, make sure 2-Step Verification is enabled first
2. Under "Select app", choose **Mail**
3. Under "Select device", choose **Other (Custom name)**
4. Enter: **FareSmart Admin**
5. Click **Generate**
6. **Copy the 16-character password** (it looks like: `abcd efgh ijkl mnop`)
   - ⚠️ **Important**: Copy it now - you won't see it again!

### Step 3: Update Your .env File

1. Open `server/.env` in a text editor
2. Add or update these lines:

```env
# Email Configuration (for OTP verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password
```

**Example:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=john.doe@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
```

⚠️ **Note**: Remove spaces from the app password when pasting (or keep them, both work)

### Step 4: Test Email Configuration

Run the test script to verify everything works:

```powershell
cd server
node test-email.js
```

**Expected Success Output:**
```
📧 Testing Email Configuration...

Configuration:
  SMTP Host: smtp.gmail.com
  SMTP Port: 587
  SMTP User: your-email@gmail.com
  SMTP Pass: ***mnop

1. Verifying SMTP connection...
   ✅ SMTP connection successful!

2. Sending test email...
   ✅ Test email sent successfully!
   📬 Check your inbox: your-email@gmail.com
   📧 Message ID: <message-id>

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Email configuration is working correctly!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 5: Check Your Email

1. Open your email inbox
2. Look for an email with subject: **"FareSmart Admin - Email Configuration Test"**
3. Check your **Spam/Junk folder** if you don't see it
4. The email should contain a 6-digit OTP code

### Step 6: Restart Backend Server

After confirming the test email works:

```powershell
# Stop your current server (Ctrl+C)
# Then restart it
npm run dev
```

---

## 🧪 Testing the Full Signup Flow

### 1. Start Your Servers

**Terminal 1 (Backend):**
```powershell
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```powershell
# In project root
npm start
```

### 2. Test Signup

1. Open your app (web browser, emulator, or physical device)
2. Click **"Sign Up"** on the login screen
3. Fill in the signup form:
   - Full Name: `Test User`
   - Email: `test@example.com` (use a real email you can access)
   - Password: `password123`
   - Confirm Password: `password123`
   - Role: Select `Admin` or `Service Provider`
4. Click **"Sign Up"**

### 3. Verify OTP

1. You should be redirected to the OTP Verification screen
2. Check your email inbox for the OTP
3. Enter the 6-digit OTP code
4. Click **"Verify OTP"**

### 4. Login

1. After successful verification, you'll be redirected to the login screen
2. Login with your credentials
3. You should now be able to access the dashboard!

---

## 🔧 Troubleshooting

### ❌ Error: "Invalid login" or "Authentication failed"

**Solution:**
- Make sure you're using an **App Password**, not your regular Gmail password
- Verify 2-Factor Authentication is enabled
- Check for extra spaces in `.env` file
- Regenerate the App Password and try again

### ❌ Error: "Connection timeout" or "ECONNREFUSED"

**Solution:**
- Check your firewall settings
- Verify `SMTP_HOST` and `SMTP_PORT` are correct
- Some networks block SMTP - try using mobile hotspot
- For Gmail, try port `465` with `secure: true` (requires code change)

### ❌ Test email not received

**Solution:**
1. Check your **Spam/Junk folder**
2. Wait a few minutes (sometimes emails are delayed)
3. Verify the email address in `.env` is correct
4. Check Gmail's "Less secure app access" (if applicable)
5. Try generating a new App Password

### ❌ "Missing required environment variables"

**Solution:**
- Make sure all 4 email variables are in `server/.env`:
  - `SMTP_HOST`
  - `SMTP_PORT`
  - `SMTP_USER`
  - `SMTP_PASS`
- Check for typos in variable names
- Make sure there are no spaces around the `=` sign

---

## 📋 Complete .env File Example

Your `server/.env` should look like this:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/faresmart

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRES_IN=7d

# Email Configuration (for OTP verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password
```

---

## 🌐 Alternative Email Providers

### Outlook/Hotmail

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

### Yahoo Mail

```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_USER=your-email@yahoo.com
SMTP_PASS=your-app-password
```

### SendGrid (Production)

1. Sign up at https://sendgrid.com
2. Create an API key
3. Update `.env`:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

---

## ✅ Verification Checklist

- [ ] 2-Factor Authentication enabled on Gmail
- [ ] App Password generated and copied
- [ ] `.env` file updated with email configuration
- [ ] Test script (`node test-email.js`) runs successfully
- [ ] Test email received in inbox
- [ ] Backend server restarted
- [ ] Signup flow tested and working
- [ ] OTP email received during signup
- [ ] OTP verification successful
- [ ] Login works after email verification

---

## 🆘 Still Having Issues?

1. **Check the test script output** - it provides specific error messages
2. **Review EMAIL_SETUP.md** - detailed setup instructions
3. **Check server logs** - look for error messages when sending emails
4. **Verify .env file** - make sure variables are set correctly
5. **Try a different email provider** - Gmail, Outlook, or SendGrid

---

## 📝 Notes

- **Development**: Gmail with App Password works great
- **Production**: Use professional services like SendGrid, AWS SES, or Mailgun
- **Security**: Never commit `.env` file to version control
- **Spam**: Development emails may go to spam - this is normal

---

**Need more help?** Check `server/EMAIL_SETUP.md` for detailed instructions on all email providers.

