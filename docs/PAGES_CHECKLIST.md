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
| 3 | Forgot password *(no Stitch screen — follows Log In)* | — | `/forgot-password` | ✅ | ✅ | ✅ | ✅ | ✅ |

## 2. Student (14)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Student Dashboard | Student Dashboard | `/student/dashboard` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | AI Chat with Books | AI Chat with Books | `/student/chat` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Quiz Setup: Step 1 | Quiz Setup: Step 1 Books | `/student/quiz` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Quiz Setup: Step 2 | Quiz Setup: Step 2 Chapters | `/student/quiz` (step 2) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 | Quiz Setup: Step 3 | Quiz Setup: Step 3 Difficulty | `/student/quiz` (step 3) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 | Quiz Setup: Step 4 | Quiz Setup: Step 4 Questions | `/student/quiz` (step 4) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 | Take Quiz | Take Quiz (Question 3 of 5) | `/student/quiz/take` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 8 | Quiz Results | Quiz Results | `/student/quiz/results` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 9 | Last Night Review | Last Night Review | `/student/last-night-review` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 10 | Daily Review – Flashcards | Daily Review · Flashcards | `/student/daily-review` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 11 | Daily Review – Session Results | Daily Review · Session complete | `/student/daily-review/complete` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 12 | Weak Chapters | Weak Chapters | `/student/weak-chapters` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 13 | Analytics | Analytics | `/student/analytics` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 14 | Subscription | Subscription | `/student/subscription` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 15 | Settings *(no Stitch screen — follows Admin Settings)* | — | `/student/settings` | ✅ | ✅ | ✅ | ✅ | ✅ |

## 3. Teacher (5)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Teacher Overview | Teacher Overview & Student Monitoring | `/teacher/overview` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Teacher Student Details | Teacher Student Details (Ahmed Fawzy) | `/teacher/students/:id` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Teacher Students *(no Stitch screen — list from the overview)* | — | `/teacher/students` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Teacher Link Requests | Teacher Link Requests | `/teacher/link-requests` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 | Teacher Settings *(no Stitch screen — follows Student Settings)* | — | `/teacher/settings` | ✅ | ✅ | ✅ | ✅ | ✅ |

## 4. Parent (5)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Parent Overview | Parent Overview & Student Monitoring | `/parent/overview` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Parent Student Details | Parent Student Details (Yusuf Hassan) | `/parent/children/:id` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Parent Children *(no Stitch screen — list from the overview)* | — | `/parent/children` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Parent Link Requests | Parent Link Requests | `/parent/link-requests` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 | Parent Settings *(no Stitch screen — follows Student Settings)* | — | `/parent/settings` | ✅ | ✅ | ✅ | ✅ | ✅ |

## 5. Admin (12)

| # | Page | Stitch screen | Route | Built | Visual | Responsive | RTL | Quality |
|---|------|---------------|-------|:-----:|:------:|:----------:|:---:|:-------:|
| 1 | Admin Overview | Admin Overview | `/admin/overview` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Admin Users | Admin Users | `/admin/users` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Admin User Details | Admin User Details Drawer | `/admin/users/:id` (+ `/edit`, `/new`; drawer) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Link Requests | Admin Link Requests | `/admin/link-requests` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 | Admin Books | Admin Books | `/admin/books` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 | Admin Edit Book Drawer | Admin Edit Book Drawer | `/admin/books/:id` (+ `/new`; drawer) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 | Admin Courses | Admin Courses | `/admin/courses` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 8 | Admin Edit Course Drawer | Admin Edit Course Drawer | `/admin/courses/:id` (+ `/new`; drawer) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 9 | Admin Subscriptions | Admin Subscriptions | `/admin/subscriptions` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 10 | Admin Payments | Admin Payments | `/admin/payments` | ✅ | ✅ | ✅ | ✅ | ✅ |
| 11 | Admin Payment Details | Admin Payment Details Drawer | `/admin/payments/:id` (drawer) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 12 | Admin Settings | Admin Settings | `/admin/settings` | ✅ | ✅ | ✅ | ✅ | ✅ |

### Admin tool pages (rebuilt 2026-12-15 from the Stitch HTML)

Plans, Audit Log, Coupons, Roles & Permissions, Grading Policies, Support Tickets, Content Moderation, AI Usage, System Health, Schools, Announcements, Email Templates, Reports & Exports (`features/admin/tools/`). Build, i18n check and unit tests pass; browser / RTL / responsive comparison still to do. System Health has no latency chart because the Stitch design has none. Uses the shared `app-modal`.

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
| `app-stepper` (wizard progress, finished steps clickable, compact on narrow widths) | quiz setup, any later wizard |
| Global `.option-card` (selectable tile around a checkbox/radio, `.is-selected`) | quiz setup steps, future pickers |
| `Button` variant `warning` (amber soft) | “Select weak chapters”, weak chapters page |
| `injectPlural()` (`shared/utils/plural.ts`, Intl.PluralRules → `one/few/many…` keys; i18n check accepts per-language plural keys) | counts in every language |
| `QuizService` + `core/data/mock/library.mock.ts` (books with chapters, quiz draft, limits) | quiz setup, take quiz, weak chapters |
| `app-confirm-dialog` (native `<dialog>`, `[(open)]`, danger variant) | take quiz (exit / finish), admin deletes later |
| `roleRoutes(..., { focus })` (full-screen pages outside the sidebar) | take quiz, flashcards |
| `AnswerOption` (`label[appAnswerOption]`, radio answer row) | take quiz, quiz review |
| Quiz session in `QuizService` (`start/answer/goTo/finish/discard`, kept in sessionStorage) + `mock/questions.mock.ts` | take quiz, quiz results |
| `app-score-ring` (donut gauge, tone, content inside, RTL-aware) | quiz results, daily review results, analytics |
| `Segmented` `size="sm"` (compact filter pills) | results breakdown filter, tables |
| `QuestionReview` (accordion row: your / correct answer, explanation, source, Ask AI) | quiz results, mistakes review |
| `ReviewService` + `mock/review.mock.ts` (draft book / chapters / language, sheet built on Regenerate, EN + AR content) | last night review |
| `ReviewToc` (sticky outline, scroll to section, IntersectionObserver highlights the section being read) | last night review, long documents |
| `article[appReviewSection]` (card with tinted icon tile + title, solid brand variant) | last night review |
| Global `.no-print` + shell print styles (sidebar / top bar hidden when printing) | Save as PDF, reports |
| Icons `bulb` `bullets` `download` `arrow-down` `bolt` `sparkles`; tokens `--color-success-border`, `--color-highlight-border-strong` | everywhere |
| `header[appFocusTopbar]` (top bar of full-screen pages: logo + projected title, extras slot, language, Exit; `round` for pill Exit) | take quiz, daily review, session complete |
| `FlashcardsService` + `mock/flashcards.mock.ts` (due cards, run with flip/rate, sessionStorage, streak +1 once finished, review forgotten) | daily review, session complete, dashboard later |
| Daily Review pieces: `FlashcardCard` (3D flip), `StreakPill`, `ReviewAmbient` (background shapes), `CelebrationStar` | daily review screens |
| `WeakChaptersService` + `mock/weak-chapters.mock.ts` (stats joined with library, priority bands, lowest accuracy first) | weak chapters, dashboard / analytics later |
| `StatCard` `layout="inline"` (icon beside label + value) | weak chapters, analytics, admin KPIs |
| Tones `info` (blue) and `violet` | book tags, stat icons |
| `QuizService.focusChapter()` (quiz on one chapter) | “Practice this chapter” |
| `LineChart` (`shared/components/line-chart`: y ticks, dashed goal, soft area, latest-value pill, dates thinned on long/narrow charts, follows RTL, values listed for screen readers) | analytics, parent / admin charts later |
| `Sparkline` + `utils/smooth-path.ts` (tiny smoothed trend line, follows RTL) | analytics KPIs, admin KPIs later |
| `AnalyticsService` + `mock/analytics.mock.ts` (KPIs, weekly accuracy, mastery by book, plan; week minutes from `StudentService`) | analytics |
| Icon `trending-up`; token `--gradient-insight` | analytics |
| `SubscriptionService` + `mock/subscription.mock.ts` (plans, limits, usage states near/full, yearly −20%, plan change kept in localStorage) | subscription, sidebar plan card, admin subscriptions later |
| Sidebar plan card names the current plan (“Basic plan” · “See plans”) | every student page |
| Icons `arrow-up`, `star`; token `--shadow-plan` | subscription |
| `section[appSettingsSection]` (settings card: title, description, `[sectionAction]` slot), `app-setting-row` (title + hint + control, divided rows), `app-switch` (role="switch", `[(checked)]`) | student settings; teacher / parent / admin settings later |
| Global `.select-field` + `.select-field__icon` (native select with chevron, `styles/_forms.scss`) | settings, any form with a select |
| `StudentSettingsService` (grade, daily goal, reminder time, notifications, sharing; localStorage) — the daily goal feeds `StudentService`, so dashboard and analytics follow it | settings, dashboard, analytics |
| `AuthService.updateProfile()`; `PASSWORD_MIN_LENGTH` moved to `core/auth/password.ts` | settings, sign up |
| `app-notifications-menu` (bell + panel, unread dot, “Mark all as read”) + `NotificationsService` (demo items per role, each opens a page of that role) | top bar, every role |
| `app-shell-search` (combobox: role pages, and for students books → quiz step 2, chapters → quiz step 4; arrows / Enter / Escape); `QuizService.focusBook()` | top bar, every role |
| Account menu: Settings link (neutral) above Sign out (danger) | top bar, every role |
| Auth layout reads route data `authPanel` / `authTabs` from the deepest route (tabs hidden on side pages) | auth pages |
| Global form classes `.label` `.input` `.checkbox` `.field-error` `.link` (`styles/_forms.scss`) | every form |
| `features/monitoring`: `MonitoringOverview` + `StudentDetails` (one page for teacher and parent; role from route data, role texts as `key.teacher` / `key.parent`), `li[appStudentCard]` | teacher + parent overview / details |
| `MonitoringService` + `mock/monitoring.mock.ts` (students linked to the signed-in role, status bands <60 / 85+, class totals, week sum, quizzes newest first, weak chapters lowest first) | teacher + parent pages |
| `app-avatar` (tinted initial circle, size input) | monitoring lists; admin users later |
| `roleRoutes` puts `role` in the data of every shell child (nav and extra routes) | pages shared by several roles |
| `BarChart` `[solid]` (every bar in brand colour) | totals without a highlighted day |
| Sidebar link card for teacher / parent (“Link a student” / “Link a child” → Link Requests) | teacher + parent shell |
| Icons `chevron-right`, `chevron-left`, `info` | links with chevrons, notices |
| `shared/components/account-forms`: `ProfileForm` (`[withGrade]`), `PasswordForm` (moved from student settings, keys in root `settings.*`) | student / teacher / parent settings |
| `StudentList` (search, grade, performance filters, empty state) | monitoring overview, Students / Children |
| `LinkRequestsService` + `mock/link-requests.mock.ts` (send, duplicate check, cancel pending, saved per role) | link requests |
| `app-request-progress` (Submitted → Admin review → Linked stepper) | link requests |
| `MonitorSettingsService` (teacher / parent notification switches, saved per role) | teacher + parent settings |
| `app-drawer` (native `<dialog>` side sheet, end side in LTR / start in RTL, Escape / backdrop / close button, `[drawerFooter]` slot) | admin drawers |
| `app-tabs` (tablist with counts, arrow / Home / End keys, RTL-aware) | admin users, link requests |
| `app-donut` (segments + centre value) | admin overview |
| Global `styles/_admin-pages.scss`: page intro, filter bar, search field, table card (+ title), `.data-table`, `.who`, row actions, empty state, `.facts`, `.drawer-actions` | every admin page |
| Button variants `outline-danger`, `success`; `BarChart` `display` label + `--bar-color`; `ConfirmDialog` content slot (extra fields) | admin |
| `roleRoutes(..., { children })` — child routes (drawers) under a nav page | admin drawers |
| Icons activity, upload, megaphone, power, dollar, user-plus, chevron-up; tokens `--color-chart-muted`, `--color-plan-*` | admin |
| `core/data/admin`: models, `stored()` (localStorage signal), mock seed, `AdminUsersService`, `AdminCatalogService`, `AdminBillingService`, `AdminRequestsService`, `AdminSettingsService` (+ specs) | admin pages |
| Sidebar card for admin (“Add a user” → `/admin/users/new`) | admin shell |
| `app-select` + `app-option` (`shared/components/select`): the only dropdown in the app — replaces every native `<select>`. Select-only combobox (arrows, Home/End, Enter/Space, Escape, Tab, type-ahead), list in the top layer (not clipped by drawers / dialogs, flips above near the bottom, RTL-aligned), works with `formControlName` / `ngModel` or `[value]` + `(valueChange)`, `variant="inline"` for toolbars, `--select-padding-block` for shorter fields | every form and filter |
| Chart hover values: shared `chart-tip` mixin (dark pill); bar chart (label · value), line chart (date · value), donut (segment figure and label in the middle), sparkline (nearest point, `labels` for formatted text) | every chart |

## Notes / differences kept on purpose
- **Sign Up — mobile/tablet (≤ 900px):** Stitch stacks the full brand panel above the form, which pushes the form off the first screen. We hide the brand panel at ≤ 900px and show the form first.
- **Sign Up — footer year** comes from the current date instead of the fixed “2025”.
- **Sign Up — validation & a11y** (not drawn in Stitch): errors show after leaving a field or after submit, focus moves to the first invalid field, role pills are a keyboard radio group.
- **Sign Up — yellow card & plant leaves** are not rotated: Stitch uses `rotate-8`/`rotate-12` classes that Tailwind does not define, so the Stitch render shows them straight.
- **Log In — shared frame:** the Stitch “Log in” screen is an earlier draft of the same frame (flat `#483de4` panel, different art, grey tabs with the active tab in dark text). Log in and Sign up are one flow switched by the tabs, so both use the newer Sign Up frame; only the page copy differs (panel title/text from the Log in screen, title capped at 384px like Stitch). The form itself follows the Log in screen (spacing 20px, title mb 28, link 32px below).
- **Log In — no API yet:** any password is accepted and the role comes from the email name (`teacher@…`, `parent@…`, `admin@…`, else student). A safe `returnUrl` (inside the role area only) is followed. “Forgot password?” opens the Forgot password page (no Stitch screen; drawn in the Log In layout without the tabs, email carried over, then a “Check your email” state with Resend / Change email — nothing is sent until the API exists).
- **Log In — dev quick sign-in** (one button per role) is shown only in development builds.
- **Student Dashboard — chart to scale:** Stitch bars and the “Daily goal” line are hand-placed (the 60-min line sits below the 60 bar). Our chart draws bars and the goal on one scale, so heights differ a little; the goal label goes on the side with the lower edge bar so it never covers a value.
- **Student Dashboard — account menu:** Stitch shows only avatar + first name in the topbar; sign-out (not drawn) now lives in a menu that opens from it.
- **Student Dashboard — data:** comes from a typed mock (`StudentService`); topic/book names are data, so they stay in their original language in Arabic UI.
- **Student Dashboard — responsive:** columns follow the content width (container queries): stats 3→1, quick actions 4→2→1, chart/weak topics side by side → stacked.
- **AI Chat — full screen:** as in Stitch, the chat has its own history column (no app sidebar) with “Back to dashboard”; below 900px the history becomes a drawer opened from a menu button.
- **AI Chat — fonts/brand:** the Stitch screen uses Inter and a round logo; we keep Plus Jakarta Sans and the standard logo/language pill for consistency with every other page.
- **AI Chat — behaviour (not drawn in Stitch):** working new chat, search, rename (inline), delete, book picker, General Knowledge toggle (hint text switches On/Off), Attach PDF, Enter to send / Shift+Enter new line, “thinking” dots, in-chat quiz with right/wrong feedback, Copy and Helpful toggles, “Make a quiz” → quiz setup. Replies are placeholders until the AI API exists.
- **AI Chat — mixed languages:** message text uses `dir="auto"` / `<bdi>` so English content reads correctly inside the Arabic UI.
- **Quiz Setup — one page, four steps:** the step is `?step=1..4` (browser Back walks the steps; a step whose earlier choices are missing falls back to the first unfinished one). Finished steps in the stepper are clickable. Focus moves to the step title on each change.
- **Quiz Setup — small Stitch inconsistencies unified:** the four screens differ slightly (“STEP 1 OF 4” uppercase vs “Step 2 of 4”, title 20–24px, summary labels uppercase on step 1 only, stepper with or without a Next on step 4). We use one style for all: “Step n of 4”, 24px title, sentence-case labels, no Next on the last step (Start Quiz is in the summary).
- **Quiz Setup — rules (not drawn in Stitch):** Next is disabled with a hint until a book / a chapter is chosen; removing a book drops its chapters; max questions = chapters × 5, capped at 20 (Free plan), min 5; presets above the max are hidden; estimated time = 1.2 min per question; with no chapters the summary shows “—” and Start Quiz is disabled. “Select weak chapters” adds the weak ones to the selection and hides itself when the chosen books have none.
- **Quiz Setup — responsive:** summary goes below the step card when the content is narrower than 900px; book/chapter grids 2→1 columns, difficulty 3→1; on narrow widths the stepper keeps only the current step's label. The Stitch top bar shows a “Dashboard › Start Quiz” breadcrumb; we keep the shared top bar (search) like every other shell page.
- **Quiz Setup — Start Quiz** always builds a fresh quiz from the current choices (an unfinished one is replaced) and opens `/student/quiz/take`.
- **Take Quiz — full screen** at `/student/quiz/take`, as in Stitch (own top bar: subjects · level, language, Exit quiz). The language pill is the shared one (slightly smaller than in this Stitch screen) for consistency.
- **Take Quiz — behaviour (not drawn in Stitch):** answers are radios (arrow keys work); Previous / Next and the numbered bubbles move between questions; on the last question Next becomes “Finish quiz”, and with unanswered questions a dialog asks first. “Exit quiz” asks before throwing away answers. The quiz survives a page reload (sessionStorage); opening the page directly starts a quiz from the current setup.
- **Take Quiz — progress** is the position (question 3 of 5 = 60%), as in Stitch. Questions are mock data in English (written ones for the Stitch chapters, generic placeholders for the rest) until the AI API exists.
- **Take Quiz — mobile:** the Exit button shows only its icon below 520px (with an accessible name); the bubbles wrap for long quizzes.
- **Quiz Results — follows the Stitch HTML:** the Stitch screenshot is older than its HTML (no Correct / Incorrect / Accuracy cards, rows without padding because `p-4.5` is not a Tailwind class). We built the HTML version: three metric cards and 18px row padding.
- **Quiz Results — data:** comes from the quiz just finished (unanswered = wrong). Headline by score: ≥ 90 Excellent, ≥ 70 Great, ≥ 50 Good effort, else Keep practising. “Focus next on” lists the chapters of the wrong answers (max 3, hidden when all are right). The first mistake starts open, as in Stitch.
- **Quiz Results — behaviour (not drawn in Stitch):** All / Incorrect / Correct filter; rows open and close (several can be open); “Review Mistakes” filters to the mistakes, opens them all and scrolls to the list; “Try Again” retakes the same questions; “Ask AI about this” opens the AI chat. The answer explanation is shown under the answers. With no finished quiz the page shows an empty state with “Start a quiz”.
- **Quiz Results — shell:** inside the app shell like Stitch, with “Start Quiz” highlighted; the Stitch breadcrumb is replaced by the shared top bar.
- **Last Night Review — Regenerate:** book, language and chapters are choices; the sheet below changes only on “Regenerate Review” (mock, ~1 s, with a loading state). The tags above the sheet describe the sheet, not the current choices. Changing the book clears its chapters; no chapters = the whole book.
- **Last Night Review — review language** is separate from the UI language (Arabic sheet in English UI and the other way round); the sheet gets its own `lang`/`dir`. Written content exists for Biology ch. 4–5 (the Stitch chapters) in both languages; other chapters get a generic outline until the AI API exists.
- **Last Night Review — fact order:** facts are grouped by chapter (Ch. 4 facts, then Ch. 5), so “Stomata…” comes before the Ch. 5 fact; Stitch lists the Ch. 5 fact fourth.
- **Last Night Review — Copy / Save as PDF:** Copy puts a plain-text version of the sheet on the clipboard (“Copied” for 2.5 s, announced to screen readers); Save as PDF opens the print dialog with print styles that keep only the title and the sheet.
- **Last Night Review — outline:** links scroll to the section and the section being read is highlighted. Below 900px content width the outline becomes a row of pills above the sheet (not sticky). Language segmented uses the shared control (14px text vs 12px in Stitch). The Stitch breadcrumb is replaced by the shared top bar.
- **Daily Review — full screen** like Stitch (no sidebar): the sidebar item opens the flashcards; the summary is `/student/daily-review/complete`. The top bar is the shared FocusTopbar (also used by Take Quiz now), with the language pill and Exit in our standard style. On phones the streak pill shows only “🔥 12” (full text for screen readers).
- **Daily Review — flow (not drawn in Stitch):** each card starts on its question (“Question” pill, “Tap the card to see the answer”); tapping flips it (3D turn, none with reduced motion). Knew It / Forgot It are disabled until the answer shows. Keys: Space/Enter flip, 1 = forgot, 2 = knew. Exit keeps progress (the run resumes next time, it survives a reload). After the last card the summary opens.
- **Daily Review — rating colours:** Stitch’s muted red/green (#df8585 / #7bb5a2) give white text only 2.3–2.7:1; we use the Stitch hover shades / a slightly darker green (#d67676 / #5f9e89) to reach 3:1 for the large labels. Emoji 🔥 is drawn with our flame icon.
- **Session complete — data:** counts come from the run just finished; Mastery = knew ÷ cards. The streak goes up by one once a session is finished today (12 → 13, as across the two Stitch screens); the 7 circles tick the last seven streak days. “Review N forgotten cards” starts a run with only those cards (hidden when none were forgotten). With no finished run the page shows an empty state with “Start today’s review”.
- **Daily Review — cards** are mock (12 due cards in English, card 4 is the Stitch one) until the API exists; the sidebar badge (12) still comes from the dashboard data.
- **Weak Chapters — data:** priority comes from accuracy (< 60% high, < 70% medium, else low), which gives exactly the Stitch badges; the list is sorted by accuracy. The stats and “Mistakes by book” follow the filters. Bars are scaled to the book with the most misses (Stitch’s bars use an unstated scale). “Practiced …” uses the browser’s relative-time wording (“yesterday”, “5 days ago”, Arabic too).
- **Weak Chapters — filters:** Stitch’s “Course” and “Book” lists are placeholders (“Grade 10 Biology”, “Textbook A”); we list the subjects as courses and the books of the chosen course. With no match the list shows a message and “Clear filters”.
- **Weak Chapters — actions:** “Practice This Chapter” sets up a 5-question quiz on that chapter and opens the last setup step (review + Start Quiz); “Ask AI” opens the AI chat.
- **Weak Chapters — library aligned with Stitch:** chapter names/numbers now match this screen (Math ch. 3 “Quadratic Equations”, ch. 6 “Trigonometry”, Chemistry ch. 2 “Chemical Bonds”); the “Weak” flags in quiz setup are the three high-priority chapters.
- **Weak Chapters — badge contrast:** “High priority” uses dark amber text on amber-500 (Stitch: white, about 2:1). Arabic “Ask AI” is “اسأل المساعد” to fit the button. The odd last card spans both columns, as in Stitch.
- **Analytics — data:** the study-week bars, best day and “goal met” come from the dashboard data (same week, goal 60 min); weak points and focus areas come from `WeakChaptersService` (focus tips are per chapter in the translations). Dates and weekdays are relative to today, so the plan starts tomorrow (Stitch: Thursday).
- **Analytics — charts:** the learning-progress chart is a real chart (6 / 12 weeks toggle). Stitch puts “Goal 80%” and the 82% pill together at the end; we keep that, and on narrow charts the goal label moves to the start of its line. The study chart reuses `app-bar-chart` (one highlighted bar, today); Stitch also tints Tuesday and its last two bars do not render.
- **Analytics — plan:** the empty circles tick a session off (crossed out, “Start …” moves to the next open day); “Start Thursday’s session” opens Daily Review, a chapter quiz (last setup step) or the AI chat. Stitch’s “Ask AI about mitosis phases” becomes “Ask AI about Cell Division” (chapter name, translatable). Four days then three on desktop, two columns on tablet, one on phones.
- **Subscription — prices are not editable here:** Stitch shows “PRICE (EDITABLE)” inputs and “Click a price to edit it” — a design placeholder note. A student cannot set prices, so prices are plain text from `SubscriptionService` (the admin plan pages will edit them). The subtitle and footer note were reworded to match.
- **Subscription — behaviour:** Monthly / Yearly switches every card (yearly: 20% off per month and “Billed $X a year”). Upgrade / switch buttons ask for confirmation, then the plan, limits, usage bars, “Your plan” badge and the sidebar card update and a confirmation line appears (mock, kept in localStorage). On the top plan the current-plan card says so instead of offering an upgrade. The current-plan card always says “Billed monthly” until billing is real.
- **Subscription — sidebar card:** Stitch draws it as “Basic plan / See plans” on this screen (other screens: “Free plan / Upgrade to Pro”, a plan that does not exist). It now follows the real plan on every page.
- **Subscription — layout:** the comparison table fits phones (no inner scroll): narrower cells and wrapped feature names. Plan cards are three across from tablet width.
- **Student Settings — no Stitch screen:** built on request, in the layout of “Admin Settings” (one card per topic, toggle rows, account actions last). Sections: Profile (name, email, grade), Language, Study preferences (daily goal, reminder time), Notifications, Privacy (share progress with linked parents/teachers), Account security (change password inline, sign out).
- **Student Settings — behaviour:** profile changes update the name in the top bar; the daily goal changes the goal lines on the dashboard and in analytics; the reminder time is disabled while the daily reminder is off. Everything is kept locally until the API exists; changing the password only validates (current, 8+ characters, matching) and reports success.
- **Top bar (all roles) — not drawn in Stitch beyond the bar itself:** the bell opens a notifications panel (full width under the bar on phones); the search lists matching pages, books and chapters (Arabic matches page names; book and chapter titles are English). As in Stitch, the search field is hidden on phones.
- **Teacher / Parent — one implementation:** the four Stitch screens share one layout, so both roles use `features/monitoring`. Copy that only fits one role is split per role (parent: “Children”, “Your children”, “All children” instead of the Stitch “Students” wording).
- **Teacher / Parent — shell:** the Stitch sidebars list pages that are not planned (Classes, Assignments, Reports / Weekly reports, Quiz results…) and a breadcrumb top bar. We keep our nav (Overview, Students/Children, Link Requests, Settings) and the shared top bar (search, language, notifications, account). The Stitch “Create a class” card becomes “Link a student” (no classes in the product); the parent “Link a child” card follows Stitch. Both open Link Requests.
- **Teacher / Parent — data:** mock figures add up to the Stitch numbers (74%, 3h 34m / 3h 22m, report averages). Week charts show the last 7 days ending today (weekday labels follow the date), quiz times are relative.
- **Teacher / Parent — behaviour (not drawn in Stitch):** search / grade / performance filters work together with an empty state and “Clear filters”; an odd last student card spans the row (as on the parent screen); “View report” opens the details page at the report; “Download report” opens print (Save as PDF); “Send report by email” is simulated until the API exists (button turns to “Report sent” with a status line); an unknown or unlinked student id shows “Student not found”.
- **Teacher / Parent — Students / Children:** no Stitch screen; the page reuses the overview list (filters, cards) with a “Link a student / child” button. Details pages keep that nav item highlighted.
- **Teacher / Parent — Link Requests:** requests are listed newest first (Stitch shows approved before rejected); a request sent just now reads “This minute” instead of “Just now”. Not drawn in Stitch: form validation (email or student ID like ST-10234), duplicate pending request check, cancel confirm dialog, “Request again” refills the form, “View linked accounts” opens Students / Children. The parent “Class” field becomes “Your relationship”.
- **Teacher / Parent — Settings:** no Stitch screen; same cards as Student Settings (profile without grade, language, notifications, security).
- **Admin — shell:** our nav and top bar are kept (no breadcrumb). Link Requests sits right after Users. Drawers are child routes (`users/:id`, `books/:id`, `courses/:id`, `payments/:id`; `new` creates), so a drawer URL can be shared and the list stays behind it.
- **Admin — data:** mock data, kept in localStorage (`latriva.admin.*`) until the API exists; counts are derived from it, so some numbers differ from Stitch (e.g. user tab counts). Dates in tables are relative to today. Amounts are always written `$63,020` (also in Arabic; Arabic locales write “US$”), cents shown when present (`$230.40`).
- **Admin Overview — revenue:** the latest month is the live MRR from the plans ($63K; Stitch $74k); the chip reads “+x% since <month>”. The donut order follows Stitch. Quick actions: Announce opens a dialog (audience + message, simulated), Export downloads a CSV — neither is drawn in Stitch.
- **Admin Users / drawers not drawn in Stitch:** edit and add-user forms (unique email check), deactivate confirm, activate / approve pending accounts. Filters live in the URL (the overview links to pending accounts).
- **Admin Link Requests:** newest first; “Approve all verified” approves only requests with all three checks; Reject asks for a reason (pre-selected from the failed check) shown on the card afterwards.
- **Admin Books / Courses:** PDF upload checks type and size (50 MB) and shows “Processing” for a few seconds (mock). A book belongs to one course: ticking it in a course moves it there; deleting a course keeps its books without a course.
- **Admin Subscriptions:** plan limits left empty mean unlimited; prices and the recommended plan save together (“Save pricing”), and the MRR figures follow. Cancel asks first; Reactivate sets a new renewal date. KPI cards use the shared stat card (with icons).
- **Admin Payments:** the first KPI is “Revenue, last 30 days” (Stitch: “this month”, which would read $0 early in a month with relative mock dates). Refund only for paid payments (confirm); the receipt downloads as a text file until the API exists. Processing fee = 2.9% + $0.30.
- **Admin Settings:** platform form validates email and URL; preferences save on change; language segmented switches the UI language; security reuses the shared password form.
- **All roles — full width:** the shell content is no longer capped at 1280px (nor Link Requests 1040px / Last Night Review 1152px): pages fill wide screens and adapt with container queries. Reading widths stay where they help (chat messages, flashcards, quiz question).

## Round 2 (Stitch "new pages for all roles", 53 screens + grouped sidebars)

All built from the Stitch screens (built 2026-12-13, mock data, not yet committed). Nav is grouped (`nav.groups.*`, `NavItem.group`).

- **Student** (`features/student/tools`): Grading System, Achievements, Leaderboard, Study Planner, Mistakes Notebook, Bookmarks, Quiz History, Study Notes, Exam Countdown, Certificates, Invoices; Profile / Notifications / Help Center from `features/shared-pages`.
- **Teacher** (`features/teacher/tools`): Classes, Question Bank, Gradebook, Assignments, Class Reports, Quiz Builder, Announcements, Calendar & Schedule, Public Profile, Book Assignment, At-Risk Students, Messages; Weak Chapters reuses the student page; Notifications / Help from shared-pages.
- **Parent** (`features/parent/tools`, scope `parent`): Grades & Report Card, Weekly Reports, Study Time Controls, Rewards & Goals, Billing & Family Plan, Calendar, Compare Children, Messages with Teachers (same component as teacher Messages); Weak Chapters / Subscription / Quiz Results reuse the student pages; Profile / Notifications / Help from shared-pages.
- **Admin** (`features/admin/tools`): Audit Log, Coupons, Roles & Permissions, Plans Editor, Grading Policies, Announcements Center, Support Tickets, Content Moderation, AI Usage & Costs, Reports & Exports, Schools, Email Templates, System Health.
- **Shared** (`features/shared-pages`, scope `pages`): Notifications, Profile, Help & FAQ, Terms & Privacy (`/terms`), Onboarding wizard (`/onboarding`). 404 uses the existing not-found page.

Notes / deviations:
- Screens 59–69 and 70–88 were built from the screen titles and the few screenshots viewed (report card, weekly reports, teacher screens 55–60), not pixel-matched one by one — compare against Stitch and adjust.
- Teacher/parent/admin data is mock and local (no API). The 404/Access-denied variant of Stitch is not separate.
- Study Planner and Teacher Calendar use native `<select>` in their inline add forms (should become `app-select`); Calendar's add form keeps a "Today" panel with sample events.
- Parent Messages shares the teacher Messages component and detects the role from the URL.
- Not visually / responsively / RTL checked in a browser yet.
