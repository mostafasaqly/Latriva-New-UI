import { roleRoutes } from '@layouts/app-shell/role-routes';

/**
 * Parent area. Register each page as it gets built, keyed by its nav path.
 * Every page is shared with the teacher area (`features/monitoring`).
 */
export default roleRoutes(
  'parent',
  {
    overview: () =>
      import('../monitoring/overview/overview').then((m) => m.MonitoringOverview),
    children: () =>
      import('../monitoring/students/students').then((m) => m.MonitoringStudents),
    'link-requests': () =>
      import('../monitoring/link-requests/link-requests').then((m) => m.LinkRequests),
    'grades-report-card': () => import('./tools/grades-report-card').then((m) => m.ParentReportCard),
    'weekly-reports': () => import('./tools/weekly-reports').then((m) => m.WeeklyReports),
    'study-time-controls': () => import('./tools/study-time-controls').then((m) => m.StudyTimeControls),
    'rewards-goals': () => import('./tools/rewards-goals').then((m) => m.RewardsGoals),
    'billing-family-plan': () => import('./tools/billing-family-plan').then((m) => m.BillingFamilyPlan),
    'calendar-deadlines': () => import('./tools/calendar-deadlines').then((m) => m.CalendarDeadlines),
    'compare-children': () => import('./tools/compare-children').then((m) => m.CompareChildren),
    'messages-teachers': () => import('../teacher/tools/messages').then((m) => m.Messages),
    notifications: () => import('../shared-pages/notifications').then((m) => m.Notifications),
    profile: () => import('../shared-pages/profile').then((m) => m.Profile),
    'help-faq': () => import('../shared-pages/help').then((m) => m.Help),
    'weak-chapters': () => import('../student/weak-chapters/weak-chapters').then((m) => m.WeakChapters),
    subscription: () => import('../student/subscription/subscription').then((m) => m.Subscription),
    'quiz-results': () => import('../student/tools/quiz-history').then((m) => m.QuizHistory),
    settings: () => import('../monitoring/settings/settings').then((m) => m.MonitorSettings),
  },
  {
    // Inside the shell, under "Children" in the sidebar.
    extra: [
      {
        path: 'children/:id',
        data: { titleKey: 'nav.children', labelKey: 'nav.children' },
        loadComponent: () =>
          import('../monitoring/student-details/student-details').then((m) => m.StudentDetails),
      },
    ],
  },
);
