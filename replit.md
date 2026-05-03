# AuraX — Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains the AuraX mobile app (Expo) and an Express API server.

## AuraX App

**AuraX** is a gamified, AI-powered personality and charisma upgrade app for teenagers (ages 15–22). Dark luxury UI with neon aesthetic.

### Design Tokens
- Background: `#06060A`, Card: `#0D0D15`, Border: `#1C1C2E`
- Primary: `#9061F9`, NeonPink: `#F472B6`, NeonGreen: `#34D399`, NeonYellow: `#FBBF24`, NeonCyan: `#22D3EE`
- Fonts: `@expo-google-fonts/nunito` — regular/semiBold/bold/extraBold via `constants/typography.ts`

### Key Files
- `artifacts/aurax/context/AppContext.tsx` — global state, UserStats type, all actions
- `artifacts/aurax/app/(tabs)/_layout.tsx` — routing guard (onboarding redirect) + tab layout
- `artifacts/aurax/app/onboarding.tsx` — 4-step onboarding flow (archetype → goals → anxiety → plan)
- `artifacts/aurax/components/AnimatedTabBar.tsx` — custom gradient pill tab bar (5 tabs)
- `artifacts/aurax/components/RadarChart.tsx` — 6-axis SVG charisma radar chart
- `artifacts/aurax/components/ScoreRing.tsx` — animated SVG score ring
- `artifacts/aurax/components/StatBar.tsx` — animated horizontal stat bar
- `artifacts/aurax/components/BreathingCircle.tsx` — box breathing animation

### Screens (tabs)
- `app/(tabs)/index.tsx` — Home: charisma score ring, stats, missions preview, tools grid, predictive insights
- `app/(tabs)/missions.tsx` — Missions: progress counter, mission cards, streaks
- `app/(tabs)/practice.tsx` — Practice: vocal recording, Day 1 vs Now comparison, waveform, Pro gate (3 free/day)
- `app/(tabs)/social.tsx` — Social: animated leaderboard with podium, weekly challenges, activity feed
- `app/(tabs)/profile.tsx` — Profile: avatar, stats grid, 6-axis radar DNA, milestones, settings

### Modal Screens
- `app/scan.tsx` — AI scan: text input → scanning animation → 6-axis radar results + coaching insights
- `app/paywall.tsx` — Pro upgrade: monthly/annual pricing toggle, feature comparison, testimonials, social proof
- `app/versions.tsx` — Personality versions: channel different mindsets
- `app/anxiety.tsx` — Reset Mode: box breathing, 5-4-3-2-1 grounding, affirmations
- `app/camera.tsx` — Camera AI: presence/posture/expression analysis

### State (AppContext)
- `user`: name, xp, xpToNext, level, streak, pro, goals[], archetype, practiceSessions, practiceHistory[], totalMissionsCompleted, onboarded
- `personality`: confidence, expressiveness, presence, communication (drives radar chart)
- `missions`: Mission[] with completed/xp state
- `versions`: Version[] with gradientColors, traits, tagline
- Storage key: `aurax_app_state_v2`

### Key Features
- **Charisma Score**: hero metric derived from AI scan (4 dimensions → avg)
- **Charisma DNA**: 6-axis radar chart (Confidence, Clarity, Warmth, Authority, Expressiveness, Listening)
- **Pro/Freemium gate**: 3 free practice sessions/day; paywall with annual/monthly pricing toggle
- **Leaderboard**: animated rankings with podium, XP bars, streak badges, period filter (week/month/all)
- **Day 1 vs Now**: vocal progress comparison card in Practice tab
- **Waveform animation**: live animated bars during recording
- **Milestones**: 6 achievement badges on profile

## Stack

- **Monorepo tool**: pnpm workspaces
- **Mobile**: Expo Router v6, React Native, expo-linear-gradient, expo-blur, expo-haptics, react-native-svg, react-native-reanimated, AsyncStorage
- **API**: Express 5, PostgreSQL + Drizzle ORM, Zod validation
- **Build**: esbuild (API), Expo bundler (mobile)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/aurax run dev` — run Expo dev server
- `pnpm --filter @workspace/api-server run dev` — run API server
