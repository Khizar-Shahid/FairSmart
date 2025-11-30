# Expo SDK 54 Upgrade Steps

## Commands to Run (in order):

### 1. Install Expo SDK 54 and fix dependencies
```bash
npx expo install --fix
```

This will automatically update all Expo-related packages to SDK 54 compatible versions.

### 2. Install all updated dependencies
```bash
npm install
```

### 3. Check for any issues
```bash
npx expo-doctor
```

This will check for common problems and suggest fixes.

### 4. Clear cache (recommended)
```bash
npx expo start --clear
```

This clears the Metro bundler cache to avoid any caching issues.

## After Upgrade:

### Test the app:
```bash
npm start
```

Then press:
- `w` for web
- `a` for Android
- `i` for iOS

## If you encounter errors:

1. **Delete node_modules and reinstall:**
   ```bash
   rm -rf node_modules
   npm install
   ```

2. **Clear Expo cache:**
   ```bash
   npx expo start --clear
   ```

3. **Check TypeScript errors:**
   ```bash
   npx tsc --noEmit
   ```

## What Changed:

- Expo: 49.0.0 → 54.0.0
- React: 18.2.0 → 18.3.1
- React Native: 0.72.6 → 0.76.5
- All Expo packages updated to SDK 54 compatible versions

