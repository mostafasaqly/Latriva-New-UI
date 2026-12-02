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
  },
  {
    // Stitch draws the AI chat full screen, with its own history column.
    fullscreen: { chat: () => import('./chat/chat').then((m) => m.Chat) },
    // Focus screens without the sidebar (Stitch draws them full screen).
    focus: [
      {
        path: 'quiz/take',
        data: { titleKey: 'nav.quiz' },
        loadComponent: () => import('./quiz-take/take-quiz').then((m) => m.TakeQuiz),
      },
    ],
  },
);
