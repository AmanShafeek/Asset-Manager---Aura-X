# 🌌 AuraX Workspace

AuraX is a premium, gamified, and AI-powered personality and charisma upgrade application tailored for teenagers (ages 15–22). It features a sleek, dark-luxury user interface with a vibrant neon aesthetic, designed to keep users engaged as they build social confidence and communication skills.

This repository is structured as a **pnpm workspace monorepo** containing the Expo mobile application, the Express API server, database utilities, and shared library packages.

---

## 🏗️ Monorepo Architecture

The workspace is organized to separate concerns while sharing code efficiently between the client application and the API server:

```
├── artifacts/
│   ├── aurax/              # Expo Mobile Application (React Native)
│   ├── api-server/         # Express API Server
│   └── mockup-sandbox/     # Isolated sandbox for testing UI/UX mockups
├── lib/
│   ├── db/                 # Database Schema & Drizzle ORM Configuration
│   ├── api-client-react/   # Shared React API Client Hooks
│   ├── api-spec/           # Shared API specifications
│   └── api-zod/            # Shared Zod validation schemas
└── scripts/                # Helper deployment and build scripts
```

---

## 📱 AuraX Mobile Application (`artifacts/aurax`)

AuraX features an immersive dark theme utilizing premium neon color tokens:
- **Background**: `#06060A` | **Card**: `#0D0D15` | **Border**: `#1C1C2E`
- **Aesthetic Neon Colors**: Primary Purple (`#9061F9`), Pink (`#F472B6`), Green (`#34D399`), Yellow (`#FBBF24`), Cyan (`#22D3EE`)
- **Typography**: Google Fonts Nunito (Regular, Semi-Bold, Bold, Extra-Bold)

### Key Screens & Flows
1. **Interactive Onboarding (`app/onboarding.tsx`)**: A smooth 4-step onboarding flow identifying the user's charisma archetype, goals, communication anxieties, and auto-generating their custom growth plan.
2. **Dashboard / Home (`app/(tabs)/index.tsx`)**: Highlights the user's overall Charisma Score ring, current statistics, daily missions preview, and dynamic AI-driven coaching insights.
3. **Missions (`app/(tabs)/missions.tsx`)**: Daily challenges, progress trackers, and streaks to reward continuous practice.
4. **Vocal Practice Lab (`app/(tabs)/practice.tsx`)**: Features real-time voice recording, waveform visualization, and a "Day 1 vs. Now" progress comparison. Free tier users get 3 practices daily.
5. **Social Arena & Leaderboard (`app/(tabs)/social.tsx`)**: Weekly/monthly podiums, animated rankings with XP indicators, and activity feeds.
6. **Charisma DNA Profile (`app/(tabs)/profile.tsx`)**: Displaying unlocked milestones, personal statistics, and a custom **6-axis Charisma DNA Radar Chart**.

### Key Modals & Tool Sheets
* **AI Chat & Scanning (`app/scan.tsx`)**: Analyze text interactions to provide immediate, actionable feedback on tone and charisma dimensions.
* **Camera AI (`app/camera.tsx`)**: Focuses on posture, eye contact, and facial expression analysis using device camera.
* **Reset Mode (`app/anxiety.tsx`)**: Box breathing guides, grounding techniques (5-4-3-2-1), and confidence-boosting affirmations.
* **Pro Paywall (`app/paywall.tsx`)**: Pricing tier switcher (monthly/annual) showcasing premium testimonials and features.

---

## ⚡ Tech Stack

* **Package Manager**: `pnpm` workspaces
* **Mobile Front-end**: Expo Router v6, React Native, `expo-linear-gradient`, `expo-blur`, `expo-haptics`, `react-native-svg`, `react-native-reanimated`, `@expo-google-fonts/nunito`
* **API Backend**: Express 5, PostgreSQL + Drizzle ORM, Zod validator schemas
* **Build Tools**: `esbuild` (API), Expo Bundler (Mobile)

---

## 🛠️ Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [pnpm](https://pnpm.io/) (`npm i -g pnpm`)

### Installation

Install all project dependencies from the root directory:
```bash
pnpm install
```

### Development Scripts

Run scripts from the workspace root or filter by packages:

| Command | Description |
| :--- | :--- |
| `pnpm run typecheck` | Performs full TypeScript typecheck across all monorepo packages. |
| `pnpm --filter @workspace/aurax run dev` | Starts the Expo development server for the mobile application. |
| `pnpm --filter @workspace/api-server run dev` | Runs the Express API backend server. |
| `pnpm run build` | Compiles the shared libraries and builds packages. |

---

## 🔒 Security & Supply Chain Safety

This workspace has strict package security controls configured in `pnpm-workspace.yaml`:
* **Minimum Release Age**: All non-excluded npm packages must be published for at least **1 day (1440 minutes)** before installation to prevent zero-day supply chain package injections.
* **Excluded Scopes**: Safe/internal scopes such as `@replit/*` are permitted immediately.
