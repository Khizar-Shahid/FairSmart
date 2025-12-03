# Push Code to GitHub - Step by Step

## Step 1: Configure Git (if not already done)

```bash
git config --global user.name "Khizar-Shahid"
git config --global user.email "your-email@example.com"
```

Replace `your-email@example.com` with your actual GitHub email.

## Step 2: Initialize Git (if not done)

```bash
git init
```

## Step 3: Add All Files

```bash
git add .
```

## Step 4: Create Initial Commit

```bash
git commit -m "Initial commit: FareSmart Admin Module"
```

## Step 5: Set Main Branch

```bash
git branch -M main
```

## Step 6: Add GitHub Remote

```bash
git remote add origin https://github.com/Khizar-Shahid/FairSmart.git
```

## Step 7: Push to GitHub

```bash
git push -u origin main
```

You'll be prompted for your GitHub username and password (or personal access token).

---

## If Repository Already Exists on GitHub

If the repository already has files, you might need to pull first:

```bash
git pull origin main --allow-unrelated-histories
```

Then push:

```bash
git push -u origin main
```

---

## Using Personal Access Token

If you're using 2FA or prefer tokens:

1. Go to GitHub → Settings → Developer settings → Personal access tokens
2. Generate a new token with `repo` permissions
3. Use the token as your password when pushing






