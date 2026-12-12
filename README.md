# Thozhuvam

A dairy app for Tamil Nadu that works for the farmer, not just the milk counter. The name *thozhuvam* (தொழுவம்) means cattle shed: one place for everything a dairy farmer needs.

One Android app, two roles chosen at sign-in:

- **Farmer:** today's earnings, milk slips with a visible edit history, a passbook, profit per cow, fat % alerts, a next-month income forecast, a health calendar and a feed log.
- **Milk centre:** fast number-pad milk entry that reads each pour aloud, a live shift board, shift locking, farmer queries, a farmers-at-risk list, payment runs, a rate chart, feed sales, dispatch and reports.

English by default, with a full Tamil switch.

> Frontend stage. All data is sample data held in memory (`src/data/seed.ts`). The backend (Supabase) comes next.

## Run it

```bash
npm install
npx expo start
```

- **Android phone:** install Expo Go from the Play Store and scan the QR code.
- **Browser:** press `w`. On desktop the app shows in a phone-sized column.

Sample logins: farmer code `1024`, PIN `1234`. Centre staff code `01`, PIN `0000`. The sign-in screen also has a button that fills in the PIN.

## Stack

- Expo SDK 58, React Native, TypeScript, Expo Router
- Reanimated for motion, react-native-svg for charts, cow avatars and the logo
- Baloo Thambi 2 and Hind Madurai, both of which cover Tamil and Latin
- expo-speech for read-aloud, expo-haptics for touch feedback

## Structure

```
src/
  app/            screens (Expo Router)
    farmer/       farmer tabs and detail screens
    centre/       centre tabs and tools
  data/           types, sample data, store, insights (forecast, fat trend, risk)
  i18n/           English and Tamil strings
  theme/          colours, fonts, formatting
  ui/             design system: cards, buttons, charts, motion, cow avatars, tab bar
```

## Design notes

- Built for first-time smartphone users. Key numbers are 32px or larger, every icon has a label, touch targets are at least 54px, and there is read-aloud on the key screens.
- Trust is a feature: shifts lock when closed, and any later edit shows the farmer the old value, the new value and the reason.
- Predictions use plain statistics (14-day averages, a lactation factor, 7-day vs 30-day fat) and always show a range, never a single "AI" number.
- Motion: counting numbers, charts that draw themselves, a milk-wave card, a springy tab bar, a success burst on save. Motion turns off when the phone's reduce-motion setting is on.

## Next: backend

Supabase tables are already sketched in the product plan: centres, staff, farmers, cows, rate_charts, collections, collection_edits, flags, payments, feed_sales, feed_logs, health_events, insights. The store in `src/data/store.tsx` is the single place to swap for real queries.
