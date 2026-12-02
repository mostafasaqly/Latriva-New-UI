import { roleRoutes } from '@layouts/app-shell/role-routes';

/**
 * Student area. Register each page as it gets built, keyed by its nav path.
 * Pages not listed here show a placeholder.
 */
export default roleRoutes(
  'student',
  {
    dashboard: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
    quiz: () => import('./quiz-setup/quiz-setup').then((m) => m.QuizSetup),
    'weak-chapters': () => import('./weak-chapters/weak-chapters').then((m) => m.WeakChapters),
    analytics: () => import('./analytics/analytics').then((m) => m.Analytics),
    subscription: () => import('./subscription/subscription').then((m) => m.Subscription),
    settings: () => import('./settings/settings').then((m) => m.Settings),
    'last-night-review': () =>
      import('./last-night-review/last-night-review').then((m) => m.LastNightReview),
  },
  {
    // Stitch draws the AI chat full screen, with its own history column.
    fullscreen: {
      chat: () => import('./chat/chat').then((m) => m.Chat),
      'daily-review': () => import('./daily-review/daily-review').then((m) => m.DailyReview),
    },
    // Inside the shell, not in the sidebar ("Start Quiz" stays highlighted).
    extra: [
      {
        path: 'quiz/results',
        data: { titleKey: 'nav.quiz', labelKey: 'nav.quiz' },
        loadComponent: () => import('./quiz-results/quiz-results').then((m) => m.QuizResults),
      },
    ],
    // Focus screens without the sidebar (Stitch draws them full screen).
    focus: [
      {
        path: 'quiz/take',
        data: { titleKey: 'nav.quiz' },
        loadComponent: () => import('./quiz-take/take-quiz').then((m) => m.TakeQuiz),
      },
      {
        path: 'daily-review/complete',
        data: { titleKey: 'nav.dailyReview' },
        loadComponent: () => import('./daily-review/review-complete').then((m) => m.ReviewComplete),
      },
    ],
  },
);
