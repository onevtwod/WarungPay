# WarungPay UI/UX Design Specification

## 🎨 Design Philosophy

WarungPay follows a **utilitarian, mobile-first design approach** optimized for Malaysian MSMEs operating in various lighting conditions and environments (roadside stalls, night markets, etc.).

### Core Design Principles
- **High Contrast**: Maximum readability in bright sunlight and dim lighting
- **Large Touch Targets**: Easy interaction for all finger sizes
- **Minimal Cognitive Load**: Calculator-like simplicity
- **Speed Over Beauty**: Functionality prioritized over aesthetics
- **Accessibility First**: WCAG 2.1 AA compliance

## 📱 Screen Specifications

### 1. Onboarding Screen (3-Step Flow)

#### Step 1: Wallet Connection
```
┌─────────────────────────────────────┐
│ ← Back                    Setup    │ ← Header (Blue #2563EB)
├─────────────────────────────────────┤
│                                     │
│            🏦 Wallet Icon           │ ← Large icon (Blue #2563EB)
│                                     │
│     Connect Your Wallet             │ ← Title (24px, Bold)
│   Connect your Solana wallet to     │ ← Description (16px, Gray)
│     start accepting payments         │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │  🏦 Connect Phantom Wallet      │ │ ← Primary button (Purple #7C3AED)
│ └─────────────────────────────────┘ │
│                                     │
│              or                     │ ← Divider text (14px, Gray)
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ Enter Wallet Address Manually   │ │ ← Input field (Gray border)
│ │ 9WzDXwBbmkg8ZTbNMqUxvQRAyr...   │ │ ← Placeholder text
│ └─────────────────────────────────┘ │
│                                     │
│                                     │
│ [Previous]              [Next] →    │ ← Navigation (Gray/Blue)
└─────────────────────────────────────┘
```

#### Step 2: Business Information
```
┌─────────────────────────────────────┐
│ ← Back                    Setup    │ ← Header (Blue #2563EB)
├─────────────────────────────────────┤
│ ████████████░░░░░░░░░░░░░░░░░░░░░░░░ │ ← Progress bar (Blue)
│ Step 2 of 3              67%        │ ← Progress text
├─────────────────────────────────────┤
│                                     │
│            🏪 Building Icon         │ ← Large icon (Blue #2563EB)
│                                     │
│     Business Information            │ ← Title (24px, Bold)
│      Tell us about your business    │ ← Description (16px, Gray)
│                                     │
│ Business Name *                     │ ← Label (14px, Medium)
│ ┌─────────────────────────────────┐ │
│ │ Warung Pak Ali                  │ │ ← Input field
│ └─────────────────────────────────┘ │
│                                     │
│ Business Type *                     │ ← Label (14px, Medium)
│ ┌─────────────────────────────────┐ │
│ │ Select business type ▼          │ │ ← Dropdown
│ └─────────────────────────────────┘ │
│                                     │
│ Location                            │ ← Label (14px, Medium)
│ ┌─────────────────────────────────┐ │
│ │ 📍 Kuala Lumpur, Malaysia       │ │ ← Input with icon
│ └─────────────────────────────────┘ │
│                                     │
│ [Previous]              [Next] →    │ ← Navigation
└─────────────────────────────────────┘
```

#### Step 3: Contact Information
```
┌─────────────────────────────────────┐
│ ← Back                    Setup    │ ← Header (Blue #2563EB)
├─────────────────────────────────────┤
│ ████████████████████████░░░░░░░░░░░░ │ ← Progress bar (Blue)
│ Step 3 of 3              100%       │ ← Progress text
├─────────────────────────────────────┤
│                                     │
│            📞 Phone Icon            │ ← Large icon (Blue #2563EB)
│                                     │
│     Contact Information             │ ← Title (24px, Bold)
│     How can customers reach you?    │ ← Description (16px, Gray)
│                                     │
│ Phone Number *                      │ ← Label (14px, Medium)
│ ┌─────────────────────────────────┐ │
│ │ 📞 +60 12-345 6789              │ │ ← Input with icon
│ └─────────────────────────────────┘ │
│                                     │
│ Email (Optional)                    │ ← Label (14px, Medium)
│ ┌─────────────────────────────────┐ │
│ │ ✉️ your@email.com               │ │ ← Input with icon
│ └─────────────────────────────────┘ │
│                                     │
│                                     │
│ [Previous]      [✓ Complete Setup]  │ ← Navigation (Green)
└─────────────────────────────────────┘
```

### 2. POS Screen (Main Interface)

```
┌─────────────────────────────────────┐
│           WarungPay                 │ ← Header (Blue #2563EB)
│         Warung Pak Ali              │ ← Business name (Light blue)
│         Food Stall                  │ ← Business type (Lighter blue)
├─────────────────────────────────────┤
│                                     │
│ ┌─────────────────────────────────┐ │
│ │           MYR 0.00              │ │ ← Amount display (36px, Bold)
│ │    Enter amount to generate     │ │ ← Instruction (14px, Gray)
│ │           QR code               │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─┐ ┌─┐ ┌─┐ ┌─┐ ┌─┐               │ ← Quick amounts
│ │5│ │10│ │20│ │50│ │100│              │ ← (Gray buttons)
│ └─┘ └─┘ └─┘ └─┘ └─┘               │
│                                     │
│ ┌─┐ ┌─┐ ┌─┐                       │ ← Number pad
│ │1│ │2│ │3│                       │ ← (Large buttons, 48px)
│ └─┘ └─┘ └─┘                       │
│ ┌─┐ ┌─┐ ┌─┐                       │
│ │4│ │5│ │6│                       │
│ └─┘ └─┘ └─┘                       │
│ ┌─┐ ┌─┐ ┌─┐                       │
│ │7│ │8│ │9│                       │
│ └─┘ └─┘ └─┘                       │
│ ┌─┐ ┌─┐ ┌─┐                       │
│ │C│ │0│ │⌫│                       │ ← Clear, Zero, Backspace
│ └─┘ └─┘ └─┘                       │
│ ┌─────────────────────────────────┐ │
│ │               .                 │ │ ← Decimal button
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │        Generate QR Code         │ │ ← Primary action (Green #059669)
│ └─────────────────────────────────┘ │
│                                     │
├─────────────────────────────────────┤
│ 📜 History    ⚙️ Settings           │ ← Bottom navigation (Gray)
└─────────────────────────────────────┘
```

### 3. QR Code Screen (Payment Display)

```
┌─────────────────────────────────────┐
│ ← Back        Payment QR Code       │ ← Header (Blue #2563EB)
├─────────────────────────────────────┤
│                                     │
│ ┌─────────────────────────────────┐ │
│ │           MYR 12.50             │ │ ← Amount display (24px, Bold)
│ │         2.6474 USDC             │ ← USDC amount (18px, Gray)
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │        ██████████████           │ │ ← QR Code (280x280px)
│ │      ██          ██  ██         │ │ ← White background
│ │    ██  ██      ██  ██  ██       │ │ ← Black border (2px)
│ │  ██      ██  ██      ██    ██   │ │
│ │  ██  ██  ██  ██  ██  ██  ██ ██  │ │
│ │  ██  ██  ██  ██  ██  ██  ██ ██  │ │
│ │  ██      ██  ██      ██    ██   │ │
│ │    ██  ██      ██  ██  ██       │ │
│ │      ██          ██  ██         │ │
│ │        ██████████████           │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 🔄 Waiting for payment...           │ ← Status (18px, Medium)
│ Time elapsed: 01:23                 │ ← Timer (14px, Gray)
│                                     │
│ Ask customer to scan this QR code   │ ← Instruction (14px, Gray)
│ with their Solana wallet app        │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │      Cancel Transaction         │ │ ← Cancel button (Gray #6B7280)
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### 4. Payment Confirmation Screen (Success)

```
┌─────────────────────────────────────┐
│        Payment Received!            │ ← Header (Green #059669)
├─────────────────────────────────────┤
│                                     │
│                                     │
│            ✅ Check Icon            │ ← Large icon (96px, Green #059669)
│                                     │
│ ┌─────────────────────────────────┐ │
│ │           MYR 12.50             │ │ ← Amount (32px, Bold, Green)
│ │         2.6474 USDC             │ ← USDC (18px, Green)
│ │                                 │ │
│ │ Transaction ID: tx_abc123...    │ ← Transaction ID (14px, Gray)
│ └─────────────────────────────────┘ │
│                                     │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │        New Transaction          │ │ ← Primary action (Blue #2563EB)
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### 5. Transaction History Screen

```
┌─────────────────────────────────────┐
│ ← Back      Transaction History     │ ← Header (Blue #2563EB)
├─────────────────────────────────────┤
│                                     │
│ ┌─────────────────────────────────┐ │
│ │        MYR 150.75               │ ← Summary (24px, Bold)
│ │       31.8924 USDC              │ ← USDC total (24px, Bold)
│ └─────────────────────────────────┘ │
│                                     │
│ [All] [Today] [Week] [Month]        │ ← Filter buttons (Blue/Gray)
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 💰 MYR 25.50        completed   │ ← Transaction item
│ │    5.4040 USDC                  │ ← USDC amount (14px, Gray)
│ │    14:30  25/01/2024            │ ← Time/Date (12px, Gray)
│ │    ID: tx_abc123                │ ← Transaction ID (12px, Gray)
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 💰 MYR 12.00        completed   │ ← Transaction item
│ │    2.5400 USDC                  │
│ │    13:45  25/01/2024            │
│ │    ID: tx_def456                │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 💰 MYR 8.75         completed   │ ← Transaction item
│ │    1.8520 USDC                  │
│ │    12:15  25/01/2024            │
│ │    ID: tx_ghi789                │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 📊 Export Data                  │ ← Export button (Gray)
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## 🎨 Color Palette

### Primary Colors
- **Primary Blue**: `#2563EB` (Buttons, headers, active states)
- **Success Green**: `#059669` (Success states, confirmations)
- **Warning Orange**: `#EA580C` (Warnings, alerts)
- **Error Red**: `#DC2626` (Errors, failures)

### Neutral Colors
- **Text Primary**: `#111827` (Main text)
- **Text Secondary**: `#6B7280` (Secondary text)
- **Text Tertiary**: `#9CA3AF` (Helper text)
- **Background**: `#FFFFFF` (Main background)
- **Background Secondary**: `#F9FAFB` (Card backgrounds)
- **Border**: `#E5E7EB` (Borders, dividers)

### Status Colors
- **Completed**: `#059669` (Green)
- **Pending**: `#F59E0B` (Yellow)
- **Failed**: `#DC2626` (Red)
- **Cancelled**: `#6B7280` (Gray)

## 📏 Typography Scale

### Font Family
- **Primary**: Geist Sans (Clean, modern, highly legible)
- **Monospace**: Geist Mono (For transaction IDs, codes)

### Font Sizes
- **Display**: 48px (Hero text, large amounts)
- **Heading 1**: 32px (Screen titles)
- **Heading 2**: 24px (Section titles)
- **Heading 3**: 20px (Card titles)
- **Body Large**: 18px (Important text)
- **Body**: 16px (Standard text)
- **Body Small**: 14px (Secondary text)
- **Caption**: 12px (Helper text, IDs)

### Font Weights
- **Bold**: 700 (Titles, amounts, important text)
- **Semibold**: 600 (Buttons, labels)
- **Medium**: 500 (Emphasized text)
- **Regular**: 400 (Body text)

## 🎯 Touch Targets & Spacing

### Touch Targets
- **Minimum Size**: 44px × 44px (iOS/Android standard)
- **Recommended Size**: 48px × 48px (Number pad buttons)
- **Large Actions**: 56px × 56px (Primary buttons)

### Spacing Scale
- **XS**: 4px (Tight spacing)
- **S**: 8px (Small spacing)
- **M**: 16px (Medium spacing)
- **L**: 24px (Large spacing)
- **XL**: 32px (Extra large spacing)
- **2XL**: 48px (Section spacing)

### Grid System
- **Container Width**: 375px (iPhone SE) to 428px (iPhone Pro Max)
- **Content Padding**: 16px (Horizontal), 24px (Vertical)
- **Card Padding**: 16px
- **Button Padding**: 12px horizontal, 16px vertical

## ♿ Accessibility Features

### Visual Accessibility
- **Color Contrast**: Minimum 4.5:1 ratio for normal text, 3:1 for large text
- **Focus Indicators**: Clear focus rings for keyboard navigation
- **Text Scaling**: Support for system font size preferences
- **Color Independence**: Information not conveyed by color alone

### Motor Accessibility
- **Large Touch Targets**: Minimum 44px touch areas
- **Gesture Alternatives**: Tap alternatives for swipe gestures
- **Error Prevention**: Confirmation dialogs for destructive actions
- **Auto-focus**: Logical focus order and auto-focus management

### Cognitive Accessibility
- **Clear Navigation**: Consistent navigation patterns
- **Error Messages**: Clear, actionable error messages
- **Loading States**: Clear feedback for loading and processing
- **Simple Language**: Plain language throughout the interface

## 📱 Responsive Design

### Breakpoints
- **Mobile**: 320px - 768px (Primary target)
- **Tablet**: 768px - 1024px (Secondary)
- **Desktop**: 1024px+ (Tertiary)

### Mobile-First Approach
- Design starts with mobile constraints
- Progressive enhancement for larger screens
- Touch-first interaction model
- Optimized for one-handed use

### Device Considerations
- **iPhone SE**: 375px width (Minimum viable screen)
- **iPhone 14**: 390px width (Common screen size)
- **iPhone 14 Pro Max**: 428px width (Largest common screen)
- **Android**: Various sizes, 360px-428px range

## 🔄 Animation & Transitions

### Animation Principles
- **Purposeful**: Animations serve functional purposes
- **Fast**: Quick transitions (150-300ms)
- **Smooth**: Eased transitions for natural feel
- **Accessible**: Respect reduced motion preferences

### Transition Types
- **Screen Transitions**: Slide animations between screens
- **Button States**: Subtle hover/press feedback
- **Loading States**: Spinner animations for processing
- **Success States**: Check mark animations for confirmations

### Performance
- **Hardware Acceleration**: Use transform and opacity for smooth animations
- **Reduced Motion**: Respect `prefers-reduced-motion` setting
- **Frame Rate**: Maintain 60fps for smooth animations

This UI/UX specification ensures WarungPay provides an optimal experience for Malaysian MSMEs while maintaining accessibility and performance standards.
