# myzaffah

An Arabic-only, right-to-left wedding planning app for couples and families in the Arab world, with a vendor marketplace and a separate vendor login.

Try it in a browser: https://medicinecalc.github.io/myzaffah/ (built from the `gh-pages` branch).

Plan: [Arabic wedding planning app plan](https://claude.ai/artifact/7gERgvEfusHa6DZ5Dj9dmY)

## What is here

| Folder | What it is |
| --- | --- |
| `apps/mobile` | The mobile app (iOS, Android and web) built with Expo, Expo Router and TypeScript |
| `docs/screenshots` | Screenshots of each screen, taken from the web build |

The back end is not built yet. The app runs on sample data in `apps/mobile/src/data`, and keeps what you do (favourites, ratings, checklist) on the device.

## Design

The look follows the approved [design mockups](https://claude.ai/artifact/K7EJcoG9zSFKKWieTqxDcW): deep green and gold, a gold 8-point star pattern over green areas, arch-shaped photo frames taken from Arabic doorways, Amiri for headings, Aref Ruqaa calligraphy for the tagline, and IBM Plex Sans Arabic for body text. Colours and fonts live in `apps/mobile/src/theme.ts`; shared pieces live in `apps/mobile/src/components`.

## Screens

**Couples:** welcome, sign-in by phone or email code, onboarding (country, city, date with Hijri, events, men's and women's sections or together, budget), home (countdown with Hijri date, category circles, top rated in your city, category tiles), category listing (city, distance in km, sort, women-only staff filter), vendor page (swipeable gallery, facts, work, couples' photos, rating summary, packages, quote request), in-app chat with vendors (phone numbers, emails and social handles are masked before a booking), guest list by household with WhatsApp invitations as a paid add-on, RSVP tracking and a downloadable invitation card, writing a rating, favourites, checklist, budget with private mahr and shabka lines, account and country switch.

**Vendors (separate login):** sign-in, application form with previous-work photos and the vendor agreement, dashboard with free bookings left (20 free), leads with quote and chat, storefront (short description, photo and video upload with the consent rule), ratings with public replies and disputes, account with service area in km and subscription status.

## Run it

```bash
cd apps/mobile
npm install
npx expo start        # then press w for web, or scan the QR code with Expo Go
npm run typecheck
```

To update the browser version: `npx expo export --platform web`, copy `dist/index.html` to `dist/404.html`, add an empty `dist/.nojekyll`, and push `dist` to the `gh-pages` branch.

Right-to-left is forced on iOS and Android through `app.json` (`expo-localization` with `forcesRTL`). On a first launch on a device, close and reopen the app once so the right-to-left layout takes effect.

## Desktop website

On a computer (a browser window 1000 px or wider) the web version is a full website instead of the phone app:

- The top bar has the country and city picker (a drop-down of countries with a side menu of cities), the language and the currency. Picking a city in another country switches to that country's currency.
- A top menu replaces the bottom tabs. "الخدمات" opens a menu of all 23 vendor categories in groups.
- The home page has a large search (service, city, distance in km), category tiles, top-rated vendors and the planning tools.
- Category pages have filters down the side and a grid of vendors.
- Vendor pages have a photo mosaic and a quote box that stays in view while scrolling.
- Planning shows the countdown, checklist, budget and guests on one dashboard.
- Other screens sit in a centred column under the same menu.

The desktop pieces live in `apps/mobile/src/components/web/`, and `useWide()` in `src/lib/layout.ts` decides which layout to show. Screenshots: `docs/screenshots/desktop/`.

## Languages and currency

Arabic is the default. English and French are available from the language picker at the top of the welcome and home screens (and in Account). Arabic is right-to-left; English and French switch the layout to left-to-right. Every UI string goes through `t()` in `src/lib/i18n.ts`, with the Arabic text as the key and English and French in `src/lib/translations.ts`. Vendor names, descriptions, reviews and chats stay as people wrote them.

The currency picker sits beside it. Prices are stored in each vendor's own currency and shown in the chosen one (`src/lib/currency.ts`); picking a country resets the currency to that country's own. SAR, AED, JOD, BHD, OMR and QAR are pegged and IQD and LBP use the central bank rates; the Kuwaiti dinar (pegged to a basket) and the euro use sample rates until the back end supplies live rates.

Countries: Saudi Arabia, the UAE, Jordan, Iraq, Kuwait, Qatar, Bahrain, Oman and Lebanon, each with its main cities (`src/data/regions.ts`). Lebanon defaults to US dollars because weddings there are priced in dollars; the Lebanese pound is still in the currency picker.

## Rules the code follows

- Arabic only, right-to-left first: use `start`/`end`, never `left`/`right`, for spacing and position.
- All numbers go through `src/lib/format.ts`: Arabic-Indic digits in Arabic, Western digits in English and French.
- Wrap every new UI string in `t()` and add its English and French to `src/lib/translations.ts`.
- Couples and vendors never share a login.

## Al-Dana, the yearly vendor honor

Al-Dana ("the pearl", الدانة) is myzaffah's yearly honor for vendors, in the spirit of a Michelin star but drawn as a pearl (`src/lib/honors.ts`, `src/components/Pearl.tsx`). Strong reviews only make a vendor eligible (rated 4.7 or higher from at least 50 reviews); an admin grants it by hand for that year at `/admin/honors`, and nothing is given automatically. Honored vendors show a pearl badge on their cards and a banner on their page, couples can filter search results to honorees, and vendors see their status on their dashboard. The admin page has no sign-in yet; the back end will put it behind an admin login.
