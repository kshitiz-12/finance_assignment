# Financy

A small finance manager built with Expo and React Native. It’s meant to feel like a proper fintech app: gradients, glass-style cards, dark mode, and smooth motion—without needing a server. Everything lives on your device.

## What you can do

- Track income and expenses with amount, category, date, and optional notes.
- Use predefined categories and create custom categories (Profile -> Categories).
- See monthly summary (income, expenses, remaining) on the Balances screen.
- View trends and day-wise observations with modern chart cards.
- Use profile photo upload, multi-currency formatting, and dark/light theme.

## Stack

Expo (~54), TypeScript, React Navigation, Reanimated, Gesture Handler, AsyncStorage, Expo Image Picker, Blur, and Linear Gradient.

## Local setup

```bash
cd finance-app
npm install
npx expo start
```

## Project structure (high level)

- `App.tsx` - providers and app navigator
- `src/screens/` - feature screens
- `src/components/` - reusable UI components
- `src/context/` - app state (theme, auth, transactions, categories, currency)
- `src/utils/storage.ts` - persisted local data keys and helpers

## Play Store ready configuration

The project is now configured for Android release builds:

- Android package id: `com.adity.financy` (`app.json`)
- Android versionCode: `1` (`app.json`)
- iOS buildNumber: `1` (`app.json`)
- Runtime version policy: `appVersion`
- EAS build profiles via `eas.json` (preview APK + production AAB)

### Build commands

```bash
# Internal test APK
npm run build:android:preview

# Production Play Store bundle (.aab)
npm run build:android

# Submit built artifact to Play Console via EAS Submit
npm run submit:android
```

### One-time setup before first release

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Then follow prompts for Android keystore (let EAS manage it if you prefer).

## Release checklist for Play Console

- App name, short description, full description
- App icon (512x512), feature graphic (1024x500), screenshots
- Privacy policy URL
- Data safety form answers
- Content rating questionnaire
- Contact details
- Upload `.aab` from production build

## Notes

- If `com.adity.financy` is already taken in Play Console, change `expo.android.package` in `app.json` before first production release.
- Bump `expo.version` for each new release; `autoIncrement` in `eas.json` handles versionCode progression.

---

Built as a coursework project - ready for Play Store release flow.
