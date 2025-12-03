# 🔧 Fix: "App passwords not available" Error

## Problem
When you go to https://myaccount.google.com/apppasswords, you see:
- **"The setting you are looking for is not available for your account"**
- A broken robot illustration

## Solution: Enable 2-Step Verification First

App passwords are only available **after** you enable 2-Step Verification.

---

## Step-by-Step Fix

### Step 1: Enable 2-Step Verification

1. **Go to Google Account Security:**
   - Open: https://myaccount.google.com/security
   - Sign in if prompted

2. **Find 2-Step Verification:**
   - Scroll down to **"How you sign in to Google"** section
   - Look for **"2-Step Verification"**
   - Click on it

3. **Turn it ON:**
   - Click **"Get Started"** button
   - Follow the prompts:
     - Enter your phone number
     - Choose verification method (Text message or Phone call)
     - Enter the code you receive
     - Click **"Turn On"**

4. **Verify it's enabled:**
   - You should see **"2-Step Verification"** is now **ON**
   - You may see a confirmation message

### Step 2: Wait a Few Minutes

- Sometimes Google needs a few minutes to activate app passwords
- Wait 2-3 minutes after enabling 2-Step Verification

### Step 3: Try App Passwords Again

1. **Go back to App Passwords:**
   - https://myaccount.google.com/apppasswords
   - Or: Security page → 2-Step Verification → Scroll down → "App passwords"

2. **You should now see the App Passwords page** (not the error)

3. **Generate your password:**
   - Select app: **"Mail"**
   - Select device: **"Other (Custom name)"**
   - Enter: **"FareSmart Admin"**
   - Click **"Generate"**
   - Copy the 16-character password

---

## Alternative: If You Can't Enable 2-Step Verification

If you can't enable 2-Step Verification (e.g., work/school account restrictions), use a different email provider:

### Option 1: Use Outlook/Hotmail (No App Password Needed)

1. Use your Outlook/Hotmail account
2. Update `server/.env`:
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-outlook-password
```

### Option 2: Use SendGrid (Free Tier)

1. Sign up at: https://sendgrid.com (free tier: 100 emails/day)
2. Create an API key in dashboard
3. Update `server/.env`:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

### Option 3: Use a Different Personal Gmail Account

- Use a personal Gmail account (not work/school)
- Enable 2-Step Verification on that account
- Generate app password

---

## Quick Checklist

- [ ] Go to https://myaccount.google.com/security
- [ ] Enable 2-Step Verification
- [ ] Wait 2-3 minutes
- [ ] Go to https://myaccount.google.com/apppasswords
- [ ] Generate app password
- [ ] Copy the password
- [ ] Update `server/.env` file

---

## Still Seeing the Error?

**Check these:**

1. **Is 2-Step Verification actually ON?**
   - Go to: https://myaccount.google.com/security
   - Verify it says "ON" under 2-Step Verification

2. **Is this a work/school account?**
   - Work/school accounts may have restrictions
   - Try using a personal Gmail account instead

3. **Did you wait a few minutes?**
   - Google sometimes needs time to activate the feature

4. **Try signing out and signing back in:**
   - Clear browser cache
   - Sign out of Google
   - Sign back in
   - Try the app passwords link again

---

## Next Steps After Getting App Password

Once you have the app password:

1. **Update `server/.env`:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password
```

2. **Test it:**
```powershell
cd server
node test-email.js
```

3. **Check your email inbox** for the test email!

---

**Need more help?** Let me know what happens when you try to enable 2-Step Verification!



