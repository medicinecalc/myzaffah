# myzaffah

An Arabic-only, right-to-left wedding planning app for couples and families in the Arab world, with a vendor marketplace and a separate vendor login.

Plan: [Arabic wedding planning app plan](https://claude.ai/artifact/7gERgvEfusHa6DZ5Dj9dmY)

## What is here

| Folder | What it is |
| --- | --- |
| `apps/mobile` | The mobile app (iOS, Android and web) built with Expo, Expo Router and TypeScript |
| `docs/screenshots` | Screenshots of each screen, taken from the web build |

The back end is not built yet. The app runs on sample data in `apps/mobile/src/data`, and keeps what you do (favourites, ratings, checklist) on the device.

## Screens

**Couples:** welcome, sign-in by phone or email code, onboarding (country, city, date with Hijri, events, separate or mixed halls, budget), home with all vendor categories, category listing (city, distance in km, sort, women-only filter), vendor page (swipeable photo and video gallery, work, couples' photos, ratings, packages, quote request), writing a rating, favourites, checklist, budget with private mahr and shabka lines, account and country switch.

**Vendors (separate login):** sign-in, application form with the vendor agreement, dashboard with free bookings left (20 free), leads, storefront (short description, photo and video upload with the consent rule), ratings with public replies and disputes.

## Run it

```bash
cd apps/mobile
npm install
npx expo start        # then press w for web, or scan the QR code with Expo Go
npm run typecheck
```

Right-to-left is forced on iOS and Android through `app.json` (`expo-localization` with `forcesRTL`). On a first launch on a device, close and reopen the app once so the right-to-left layout takes effect.

## Rules the code follows

- Arabic only, right-to-left first: use `start`/`end`, never `left`/`right`, for spacing and position.
- All numbers shown to people use Arabic-Indic digits through `src/lib/format.ts`.
- Couples and vendors never share a login.
