# WarungPay Mobile App

A React Native mobile application for WarungPay - Solana-powered POS system for Malaysian MSMEs.

## Features

### Core Features
- **QR Code Payments**: Generate QR codes for Solana USDC payments
- **Real-time Monitoring**: Live payment detection and confirmation
- **Transaction History**: Complete transaction tracking and management
- **Analytics Dashboard**: Sales insights and business metrics

### Advanced Features
- **Biometric Authentication**: Fingerprint/Face ID security
- **Push Notifications**: Real-time payment alerts
- **Offline Support**: Continue operations without internet
- **Multi-Currency**: Support for USDC, USDT, and DAI
- **Customer Management**: Customer profiles and loyalty programs
- **Inventory Management**: Product catalog and stock tracking

## Tech Stack

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **TypeScript**: Type-safe development
- **React Navigation**: Navigation and routing
- **AsyncStorage**: Local data persistence
- **Expo Notifications**: Push notifications
- **Expo Local Authentication**: Biometric authentication
- **Solana Web3.js**: Blockchain integration

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd WarungPay/mobile
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Install Expo CLI globally**
   ```bash
   npm install -g @expo/cli
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   expo start
   ```

## Development

### Running on iOS Simulator
```bash
npm run ios
# or
expo start --ios
```

### Running on Android Emulator
```bash
npm run android
# or
expo start --android
```

### Running on Physical Device
1. Install Expo Go app on your device
2. Scan the QR code from the terminal
3. The app will load on your device

## Project Structure

```
mobile/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Card.tsx
│   ├── screens/            # App screens
│   │   ├── POSScreen.tsx
│   │   ├── QRCodeScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   ├── AnalyticsScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── OnboardingScreen.tsx
│   ├── services/           # API and business logic
│   │   ├── api.ts
│   │   ├── payment.ts
│   │   ├── notifications.ts
│   │   └── biometric.ts
│   └── utils/              # Utility functions
│       └── currency.ts
├── App.tsx                 # Main app component
├── app.json               # Expo configuration
├── eas.json               # EAS Build configuration
└── package.json           # Dependencies and scripts
```

## Configuration

### Environment Variables
Create a `.env` file in the mobile directory:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
EXPO_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
EXPO_PUBLIC_SOLANA_USDC_MINT=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v
```

### App Configuration
Update `app.json` with your app details:
- Bundle identifier (iOS)
- Package name (Android)
- App icons and splash screen
- Permissions

## Building for Production

### Using EAS Build

1. **Install EAS CLI**
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**
   ```bash
   eas login
   ```

3. **Configure project**
   ```bash
   eas build:configure
   ```

4. **Build for iOS**
   ```bash
   eas build --platform ios
   ```

5. **Build for Android**
   ```bash
   eas build --platform android
   ```

### Local Builds

For local builds, you'll need to eject from Expo managed workflow:

```bash
expo eject
```

Then follow platform-specific build instructions.

## Deployment

### App Store (iOS)

1. **Build production version**
   ```bash
   eas build --platform ios --profile production
   ```

2. **Submit to App Store**
   ```bash
   eas submit --platform ios
   ```

### Google Play Store (Android)

1. **Build production version**
   ```bash
   eas build --platform android --profile production
   ```

2. **Submit to Google Play**
   ```bash
   eas submit --platform android
   ```

## Testing

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run e2e
```

## Security Considerations

- **Biometric Authentication**: Secure access to sensitive features
- **Secure Storage**: Sensitive data stored using Expo SecureStore
- **API Security**: All API calls use HTTPS
- **Wallet Security**: Private keys never stored in the app

## Performance Optimization

- **Image Optimization**: Optimized images and icons
- **Code Splitting**: Lazy loading of screens
- **Memory Management**: Proper cleanup of resources
- **Network Optimization**: Efficient API calls and caching

## Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npx expo start --clear
   ```

2. **iOS build issues**
   ```bash
   cd ios && pod install && cd ..
   ```

3. **Android build issues**
   ```bash
   npx expo run:android --clear
   ```

### Debug Mode
Enable debug mode in development:
```bash
expo start --dev-client
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Roadmap

### Upcoming Features
- [ ] Multi-language support (Bahasa Malaysia, English)
- [ ] Advanced reporting and analytics
- [ ] Integration with accounting software
- [ ] Staff management features
- [ ] Multi-store support
- [ ] Customer loyalty programs
- [ ] Inventory management
- [ ] Offline transaction sync
- [ ] Advanced security features
- [ ] Performance optimizations
