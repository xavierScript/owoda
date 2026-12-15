# Owoda Mobile (Android)

Native Android app for **Owoda**, scaffolded from the official Solana Mobile Expo template (`npx solana-mobile@latest create mobile --template expo-kit-wallet`) using `@solana/kit`, `@wallet-ui/react-native-kit` and Uniwind.

See the root [README.md](../README.md) for architecture, CoinGecko endpoints, verified Devnet transactions and tester notes.

## Setup

```bash
cp .env.example .env
# EXPO_PUBLIC_API_URL points to the Render proxy (never place CoinGecko API keys here)
npm install
npm run android
```

## Cloud APK Builds (EAS)

```bash
# Standalone Devnet preview APK:
npx eas-cli build --platform android --profile preview

# Signed release APK for Solana dApp Store:
npx eas-cli build --platform android --profile dapp-store
```
