# Lifestyle 2027

A manual lifestyle tracker from January 1 through December 31, 2027. The local app opens directly to the dashboard with no login.

## Run locally

1. Use Node.js 24 and run `npm ci`.
2. Run `npm run db:local` in one terminal and leave it running. This starts local Prisma PostgreSQL without a cloud account. If the CLI can't download its launcher through your configured npm registry, run `npm_config_registry="$(npm config get registry)" npm run db:local`.
3. In a second terminal, copy `.env.example` to `.env`. Fill in `DATABASE_URL` and `SHADOW_DATABASE_URL` with the direct `postgres://` URLs printed by the database. Leave `OWNER_USER_ID=local-owner` for the first profile.
4. Run `npm run db:setup` to apply the database migration and seed the owner, challenge, workout schedule and prizes. The seed can be rerun without creating duplicate logs or overwriting them.
5. Run `npm run dev`, then open [http://127.0.0.1:3000](http://127.0.0.1:3000). For a production build on your own machine, use `npm run build` and `npm start`.

The app also works with a normal PostgreSQL instance; set `DATABASE_URL` to that instance and apply the same migration. The shadow URL is for `prisma migrate dev`, not for normal app traffic. With Neon, use the pooled URL for runtime `DATABASE_URL` and keep its direct URL in `DATABASE_URL_UNPOOLED`; Prisma CLI migrations use the direct URL automatically.

For an existing install, run `npx prisma db seed` with that install's database configuration to update the challenge dates and replace its workout schedule with the current plan. Saved entries and prize claims are not overwritten. Entries outside the challenge dates are excluded from history and progress.

## First release

- **Theme:** press the moon icon at the top of the side panel to switch between violet Light mode and lime Dark mode. The app follows your device until you make a choice, then saves that choice in this browser.
- **Dashboard:** choose Fitness, Diet, Hair care or Skincare in the sidebar to see one large journey at a time. Fitness lets you switch between the walking and workout scenes. Gift boxes beside each journey show unlock requirements; open the dedicated Prize Shelf from the side panel to see all gifts. The app name, page links (Dashboard, Today, History, Prize Shelf) and journey controls all live in the left side panel, so the game scene gets the full remaining width; on phones the panel stacks above the page. Prizes stay hidden until you open an unlocked box. At 100%, each journey shows a "You won this game!" badge. Fitness, Hair care and Skincare also show looping fireworks (static with reduced motion). Before the challenge starts, use the preview controls (or open `/?module=hair&preview=50`) to try a progress level without changing your logs; previews are disabled once the challenge start date arrives.
- **Journey progress:** the current count and milestone details appear at the top right of each dashboard journey, above the artwork.
- **Fitness scenes:** the hiker grips a curved rope on her way to a castle flanked by dragons, then raises a shining sword at the castle gate. At the top of the workout staircase, she lifts the gold trophy overhead. At 100%, both scenes turn to night with a mix of red, gold, silver and blue fireworks.
- **365-step staircases:** Workout and Skincare both draw all 365 stairs inside the original image size. The workout staircase shows 365 thin stairs with numbered markers every 30 stairs, and it scales 192 qualifying workouts to 365 stairs. The skincare red carpet splits each of its 12 monthly flights into one thin carpeted step per full-routine day. Completed stairs light up, and the skincare wardrobe still changes each month, ending with the crown, gown, and fireworks.
- **Progress meters:** Diet, Hair care, and Skincare show a neon-green bar with the percentage inside, to the left of their gift boxes. Progress is based on qualifying months out of 12, weeks out of 52, or days out of 365, respectively (for example, 3 of 365 skincare days is 0.8%). Fitness has no meter.
- **Diet journey:** the 12 monthly scenes start at home, move to park paths in months 3–5, alternate between cardio and strength gyms in months 6–10, then return outdoors for the last two months.
- **Seed to bloom:** the Hair care garden begins with a seed. It sprouts after the first qualifying week, grows leaves starting at week 13, forms buds at week 39, and opens into a flower with fireworks at week 52. The garden grows with qualifying hair-care weeks, not calendar time; the existing prize requirements are unchanged.
- **Today:** Fitness (walking and workouts), Diet, Skincare, and Hair care sit in four columns on desktop and reflow on smaller screens. Monday to Friday each show that day's workout pair (Mon legs + core, Tue arms + cardio, Wed core + chest, Thu cardio + legs, Fri chest + arms), its exercise list, and a 60-minute plan: 5 minutes to warm up, 30 and 20 minutes for the two workout blocks, and 5 minutes to cool down. Each section appears twice per week, once in each block. Saturday and Sunday are workout rest days. Hair care has separate daily checkboxes for combing, hair oil and hair serum (a day counts toward the 5 daily-care days a week only when all three are ticked), plus washing, conditioning, and a mask on Tuesdays and Saturdays. Diet and skincare can still be logged daily.
- **History:** reopen a date within the challenge to edit or backfill it. Any date in the challenge can be logged, including future dates. Dates are based on the owner's time zone (`Asia/Kolkata` initially).

Use **Save entry** at the top right of the daily entry form to save changes for the selected date.

Walking counts at 7,000 steps or more. Walking and full-routine skincare each target 365 successful days; diet and skincare progress span 12 months, and hair care targets 52 qualifying weeks. Other targets are working defaults, defined in `src/lib/challenge.ts` and applied in `src/lib/progress.ts`. Open an unlocked gift box to reveal the prize photo with a confetti burst (static with reduced motion). Tick **Prize claimed** to move it from the gift boxes to **Claimed gifts** on the Prize Shelf, where its photo and unlock milestone appear. Open a claimed gift and untick the checkbox to move it back. Preview mode can reveal sample unlocks but cannot save claims, and is only available before the challenge starts. Reminders and fitness-device sync are not in this version.

The hair-care goal is 52 qualifying weeks. Its 7-day tracking weeks are anchored to the challenge start date (January 1, 2027) so the challenge can count a full year's worth of weeks without losing a week to calendar boundaries.

## Data ownership and hosting

Each user can own multiple challenges. Daily entries, plans and prizes belong to a challenge, and each challenge can have only one log per calendar date. Server actions resolve the owner and challenge on the server every time; no posted user or challenge ID is trusted.

`OWNER_USER_ID` selects whose data the app reads; it **does not authenticate visitors**. Keep this release on loopback or behind a private gateway covering every route, including form submissions. Do not publish it directly to the internet. To support multiple people later, use the signed-in user's ID in the server-side resolver and retain challenge ownership checks.
