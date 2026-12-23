# myzaffah

An Arabic-first, right-to-left wedding planning app for couples and families in the Arab world, with a vendor marketplace and a separate vendor login.

Try it in a browser: https://medicinecalc.github.io/myzaffah/ (built from the `gh-pages` branch).

Plan: [Arabic wedding planning app plan](https://claude.ai/artifact/7gERgvEfusHa6DZ5Dj9dmY)

## What is here

| Folder | What it is |
| --- | --- |
| `apps/mobile` | The mobile app (iOS, Android and web) built with Expo, Expo Router and TypeScript |
| `docs/screenshots` | Screenshots of each screen, taken from the web build |

The back end is not built yet. The app runs on sample data in `apps/mobile/src/data`, and keeps what you do (favourites, ratings, checklist) on the device.

## Design

The look follows the approved [design mockups](https://claude.ai/artifact/K7EJcoG9zSFKKWieTqxDcW): deep green and gold, with royal blue and crimson added for a Moroccan, royal feel (zellige star bands, the arch-and-star logo in `src/components/Logo.tsx`), a gold 8-point star pattern over green areas, arch-shaped photo frames taken from Arabic doorways, Amiri for headings, Aref Ruqaa calligraphy for the tagline, and IBM Plex Sans Arabic for body text. Colours and fonts live in `apps/mobile/src/theme.ts`; shared pieces live in `apps/mobile/src/components`.

## Screens

Anyone can browse without an account (`/browse`): every category, vendor, price and article. An account is needed only to chat, save, plan or book. Visitors without an account never see a way to reach a vendor or a person: phone numbers, emails, WhatsApp, websites and social handles are hidden wherever they were written (descriptions, packages, policies, reviews, articles), video links and couples' photos ask them to sign up, and reviewers show only an initial (`src/lib/privacy.ts`). Signed-in couples see a vendor's contact details once a booking with that vendor is confirmed. All Arabic text is formal Arabic (فصحى).

**Couples:** welcome, sign-in by phone or email code (new accounts add the other one too), onboarding (country, city, date with Hijri, events, men's and women's sections or together), home, category listing (city, distance in km, women-run filter, al-Dana filter), vendor page (gallery, video links, packages or "price on request", cancellation policy, couples' photos, reviews), chat with vendors (photos; phone numbers, emails and links stay hidden until a booking is confirmed in the app), booking offers accepted in the chat with the vendor's own cancellation policy, my bookings with "report a problem" (to the vendor first, then to the admins), reviews only after a booking, planning tools (checklist, wedding-day schedule, seating chart with men's and women's tables, invitation card in four styles with an optional couple photo, guest page and RSVP link, shared planning team with edit or view-only access), guest list by household with free WhatsApp sending and a personal RSVP link for each household, articles, account with premium extras (printed cards, live streaming) and account deletion. The budget was removed at sam's request.

**Vendor pricing:** counted from the day a vendor is approved: free for the first 180 days, then a small flat monthly fee until the end of the first year, then the full monthly price. No commission on bookings. Amounts are not set yet and there is no billing in the app (`src/lib/pricing.ts`).

**Trying the vendor side:** apply at `/auth/vendor-apply`, then approve the application in the admin area (`/admin`, sign in with owner@myzaffah.com and any 6 digits), then sign in at `/auth/vendor-login` with the phone or email you applied with. A ready-made vendor account is at vendor@myzaffah.com. Everything is saved in the browser for now, so a vendor and a couple only see each other's messages in the same browser; a back end is needed for different devices.

**Vendors (separate login):** application with licence (trade licence, commercial registration, municipal permit or freelance licence), licence number, expiry and photo, premises and work photos, women-run declaration and the myzaffah guidelines; dashboard; leads; booking offers from the chat; bookings and reports; storefront (up to 40 photos, video links, cancellation policy, price on request, up to 5 imported past-client reviews that admins check); reviews with replies and reports.

**Admins (`/admin`):** sign in with a code to a contact on the admin list (demo: owner@myzaffah.com). Vendor applications (approve, ask for more, reject), booking problems that vendors did not resolve and reported reviews, imported reviews, al-Dana (grant at `/admin/honors`, then announce: one article per country and an email to each honoree), Founding Vendor badges (up to 20 hand-picked vendors per city), articles, and admins (only the owner adds or removes them).

**Public pages:** `/rsvp/<code>` wedding page where a guest replies, `/articles`, `/legal/terms`, `/legal/privacy`, `/legal/vendor-agreement` (first drafts, to be reviewed by a lawyer in each country).

Until the back end exists, everything is stored on the device, so an RSVP made on a guest's phone does not reach the couple's phone yet.

## Run it

```bash
cd apps/mobile
npm install
npx expo start        # then press w for web, or scan the QR code with Expo Go
npm run typecheck
```

To update the browser version: `npx expo export --platform web`, then `python3 scripts/add-version-check.py` (it writes `dist/404.html`, `dist/.nojekyll` and `dist/version.json`, and makes returning visitors pick up a new build without a manual refresh), and push `dist` to the `gh-pages` branch.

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

Al-Dana ("the pearl", الدانة) is myzaffah's yearly honor for vendors, in the spirit of a Michelin star but drawn as a pearl (`src/lib/honors.ts`, `src/components/Pearl.tsx`). Strong reviews only make a vendor eligible (rated 4.7 or higher from at least 50 reviews); an admin grants it by hand for that year at `/admin/honors`, and nothing is given automatically. Honored vendors show a pearl badge on their cards and a banner on their page, couples can filter search results to honorees, and vendors see their status on their dashboard. It sits behind the admin sign-in; the yearly announcement is made from the admin dashboard.
