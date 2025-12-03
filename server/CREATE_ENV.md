# Create .env File

Since `.env` files are protected, please create it manually:

## Steps:

1. Navigate to the `server` directory
2. Create a new file named `.env` (with the dot at the beginning)
3. Copy and paste the following content:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/faresmart
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars-please-use-a-strong-random-string
JWT_EXPIRES_IN=7d
NODE_ENV=development

# Email Configuration (for OTP verification)
# See EMAIL_SETUP.md for detailed instructions
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Windows (PowerShell):
```powershell
cd server
New-Item -Path .env -ItemType File
# Then open .env and paste the content above
```

## Windows (Command Prompt):
```cmd
cd server
type nul > .env
# Then open .env in notepad and paste the content above
```

## Mac/Linux:
```bash
cd server
touch .env
# Then open .env in your editor and paste the content above
```

## Important Notes:

1. **JWT_SECRET**: Change this to a secure random string in production! You can generate one using:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **MONGODB_URI**: If your MongoDB is running on a different port or host, update this accordingly.

3. **PORT**: If port 3000 is already in use, change it to another port (e.g., 3001) and update the frontend API config accordingly.

4. **Email Configuration**: For OTP email verification, you need to configure SMTP settings. See `EMAIL_SETUP.md` for detailed instructions on setting up Gmail or other email providers.

