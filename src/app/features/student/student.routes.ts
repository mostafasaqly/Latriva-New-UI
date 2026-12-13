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
    'grading-system': () => import('./tools/grading-system').then((m) => m.GradingSystem),
    achievements: () => import('./tools/achievements').then((m) => m.Achievements),
    leaderboard: () => import('./tools/leaderboard').then((m) => m.Leaderboard),
    'study-planner': () => import('./tools/study-planner').then((m) => m.StudyPlanner),
    'mistakes-notebook': () => import('./tools/mistakes-notebook').then((m) => m.MistakesNotebook),
    bookmarks: () => import('./tools/bookmarks').then((m) => m.Bookmarks),
    'quiz-history': () => import('./tools/quiz-history').then((m) => m.QuizHistory),
    'study-notes': () => import('./tools/study-notes').then((m) => m.StudyNotes),
    'exam-countdown': () => import('./tools/exam-countdown').then((m) => m.ExamCountdown),
    certificates: () => import('./tools/certificates').then((m) => m.Certificates),
    invoices: () => import('./tools/invoices').then((m) => m.Invoices),
    notifications: () => import('../shared-pages/notifications').then((m) => m.Notifications),
    profile: () => import('../shared-pages/profile').then((m) => m.Profile),
    'help-center': () => import('../shared-pages/help').then((m) => m.Help),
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
        path: 'certificates/:id',
        data: { titleKey: 'nav.certificates', labelKey: 'nav.certificates' },
        loadComponent: () => import('./tools/certificate-view').then((m) => m.CertificateView),
      },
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
