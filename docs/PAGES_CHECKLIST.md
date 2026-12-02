# Latriva — Pages checklist (Stitch → Angular)

Source of truth: Stitch project **Smart Learning Platform** (`8485651331029543323`).
Pages are built in this exact order; the next page starts only when the current row is fully checked.

**Columns**
- **Built**: Angular page done, using shared components + design tokens, texts in `public/i18n` (en + ar).
- **Visual**: compared side by side with the Stitch render at 1440px; differences fixed.
- **Responsive**: checked at Desktop 1440 / Tablet 820 / Mobile 390, no horizontal scroll (`scrollWidth <= innerWidth`).
- **RTL**: checked in Arabic.
- **Quality**: `ng build` (strict) clean, tests pass, `npm run i18n:check` clean.

Legend: ✅ done · 🔄 in progress · ⬜ not started · ⚠️ needs a decision

## 1. Authentication (2)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Sign Up | Sign Up (1440px) | `/sign-up` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Log In | Log in & Sign up (1440px) | `/login` | ✅ | ✅ | ✅ | ✅ | ✅ |

## 2. Student (14)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Student Dashboard | Student Dashboard | `/student/dashboard` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | AI Chat with Books | AI Chat with Books | `/student/chat` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Quiz Setup: Step 1 | Quiz Setup: Step 1 Books | `/student/quiz` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | Quiz Setup: Step 2 | Quiz Setup: Step 2 Chapters | `/student/quiz` (step 2) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 5 | Quiz Setup: Step 3 | Quiz Setup: Step 3 Difficulty | `/student/quiz` (step 3) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 6 | Quiz Setup: Step 4 | Quiz Setup: Step 4 Questions | `/student/quiz` (step 4) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 7 | Take Quiz | Take Quiz (Question 3 of 5) | `/student/quiz/take` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 8 | Quiz Results | Quiz Results | `/student/quiz/results` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 9 | Last Night Review | Last Night Review | `/student/last-night-review` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 10 | Daily Review – Flashcards | Daily Review · Flashcards | `/student/daily-review` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 11 | Daily Review – Session Results | Daily Review · Session complete | `/student/daily-review/complete` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 12 | Weak Chapters | Weak Chapters | `/student/weak-chapters` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 13 | Analytics | Analytics | `/student/analytics` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 14 | Subscription | Subscription | `/student/subscription` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## 3. Teacher (3)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Teacher Overview | Teacher Overview & Student Monitoring | `/teacher/overview` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Teacher Student Details | Teacher Student Details (Ahmed Fawzy) | `/teacher/students/:id` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | Teacher Library | ⚠️ no "Library" screen in Stitch (closest: Teacher Link Requests) | — | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## 4. Parent (3)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Parent Overview | Parent Overview & Student Monitoring | `/parent/overview` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Parent Student Details | Parent Student Details (Yusuf Hassan) | `/parent/children/:id` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | Parent Library | ⚠️ no "Library" screen in Stitch (closest: Parent Link Requests) | — | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## 5. Admin (12)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Admin Overview | Admin Overview | `/admin/overview` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Admin Users | Admin Users | `/admin/users` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | Admin User Details | Admin User Details Drawer | `/admin/users/:id` (drawer) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | Link Requests | Admin Link Requests | `/admin/link-requests` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 5 | Admin Books | Admin Books | `/admin/books` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 6 | Admin Edit Book Drawer | Admin Edit Book Drawer | `/admin/books/:id` (drawer) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 7 | Admin Courses | Admin Courses | `/admin/courses` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 8 | Admin Edit Course Drawer | Admin Edit Course Drawer | `/admin/courses/:id` (drawer) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 9 | Admin Subscriptions | Admin Subscriptions | `/admin/subscriptions` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 10 | Admin Payments | Admin Payments | `/admin/payments` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 11 | Admin Payment Details | Admin Payment Details Drawer | `/admin/payments/:id` (drawer) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 12 | Admin Settings | Admin Settings | `/admin/settings` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## Shared components created along the way

Recorded here so later pages reuse them instead of rebuilding.

| Component | Used by |
|-----------|---------|
| `app-button` (`appButton`) | everywhere |
| `app-icon` | everywhere |
| `app-brand-logo` | landing, shell, auth |
| `app-language-switch` | landing, shell, auth |
| `app-password-input` (CVA, show/hide) | sign up, log in, settings |
| `app-choice-group` (CVA radio pills) | sign up (role), quiz setup |
| `app-segmented` (tabs, link or value mode) | auth tabs, filters |
| `AuthLayout` + `AuthIllustration` (routed frame; panel copy from route data `authPanel`) | sign up, log in |
| `features/auth/auth-form.scss` (shared auth form styles) | sign up, log in |
| `homeAfterSignIn()` / `mockRoleFor()` (`core/auth/role.ts`) | sign up, log in |
| `app-stat-card` (KPI card, projected extra) | student dashboard, overviews, analytics |
| `app-action-card` (shortcut tile link) | student dashboard |
| `app-progress-bar` (tone, aria progressbar) | dashboard, weak chapters, analytics |
| `app-bar-chart` (to-scale bars + goal line) | dashboard, analytics, student details |
| `relativeTime` pipe (Intl, follows language) | activity lists |
| Global `tone-*` classes (`styles/_tones.scss`) and `.card` `.card__header` `.card__title` `.chip` `.icon-tile` (`styles/_surfaces.scss`) | every app page |
| `AccountMenu` (topbar profile + sign out), nav badges (`NavItem.badge`), bell unread dot | app shell (all roles) |
| `StudentService` + `core/data/mock` (mock data, swap for API later) | student pages |
| `roleRoutes(..., { fullscreen })` (role page without the shell) | student chat |
| `ChatService` + `core/data/mock/chat.mock.ts` | student chat |
| Chat pieces: `ChatHistory`, `ChatContext`, `ChatComposer`, `AnswerMessage`, `QuizMessage`, `SourceChip` (`features/student/chat`) | student chat (SourceChip reusable for book references) |
| Global form classes `.label` `.input` `.checkbox` `.field-error` `.link` (`styles/_forms.scss`) | every form |

## Notes / differences kept on purpose
- **Sign Up — mobile/tablet (≤ 900px):** Stitch stacks the full brand panel above the form, which pushes the form off the first screen. We hide the brand panel at ≤ 900px and show the form first.
- **Sign Up — footer year** comes from the current date instead of the fixed “2025”.
- **Sign Up — validation & a11y** (not drawn in Stitch): errors show after leaving a field or after submit, focus moves to the first invalid field, role pills are a keyboard radio group.
- **Sign Up — yellow card & plant leaves** are not rotated: Stitch uses `rotate-8`/`rotate-12` classes that Tailwind does not define, so the Stitch render shows them straight.
- **Log In — shared frame:** the Stitch “Log in” screen is an earlier draft of the same frame (flat `#483de4` panel, different art, grey tabs with the active tab in dark text). Log in and Sign up are one flow switched by the tabs, so both use the newer Sign Up frame; only the page copy differs (panel title/text from the Log in screen, title capped at 384px like Stitch). The form itself follows the Log in screen (spacing 20px, title mb 28, link 32px below).
- **Log In — no API yet:** any password is accepted and the role comes from the email name (`teacher@…`, `parent@…`, `admin@…`, else student). A safe `returnUrl` (inside the role area only) is followed. “Forgot password?” has no screen in Stitch yet, so it does not navigate.
- **Log In — dev quick sign-in** (one button per role) is shown only in development builds.
- **Student Dashboard — chart to scale:** Stitch bars and the “Daily goal” line are hand-placed (the 60-min line sits below the 60 bar). Our chart draws bars and the goal on one scale, so heights differ a little; the goal label goes on the side with the lower edge bar so it never covers a value.
- **Student Dashboard — account menu:** Stitch shows only avatar + first name in the topbar; sign-out (not drawn) now lives in a menu that opens from it.
- **Student Dashboard — data:** comes from a typed mock (`StudentService`); topic/book names are data, so they stay in their original language in Arabic UI.
- **Student Dashboard — responsive:** columns follow the content width (container queries): stats 3→1, quick actions 4→2→1, chart/weak topics side by side → stacked.
- **AI Chat — full screen:** as in Stitch, the chat has its own history column (no app sidebar) with “Back to dashboard”; below 900px the history becomes a drawer opened from a menu button.
- **AI Chat — fonts/brand:** the Stitch screen uses Inter and a round logo; we keep Plus Jakarta Sans and the standard logo/language pill for consistency with every other page.
- **AI Chat — behaviour (not drawn in Stitch):** working new chat, search, rename (inline), delete, book picker, General Knowledge toggle (hint text switches On/Off), Attach PDF, Enter to send / Shift+Enter new line, “thinking” dots, in-chat quiz with right/wrong feedback, Copy and Helpful toggles, “Make a quiz” → quiz setup. Replies are placeholders until the AI API exists.
- **AI Chat — mixed languages:** message text uses `dir="auto"` / `<bdi>` so English content reads correctly inside the Arabic UI.
