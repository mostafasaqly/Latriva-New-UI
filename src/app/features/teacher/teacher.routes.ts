import { roleRoutes } from '@layouts/app-shell/role-routes';

/**
 * Teacher area. Register each page as it gets built, keyed by its nav path.
 * Every page is shared with the parent area (`features/monitoring`).
 */
export default roleRoutes(
  'teacher',
  {
    overview: () =>
      import('../monitoring/overview/overview').then((m) => m.MonitoringOverview),
    students: () =>
      import('../monitoring/students/students').then((m) => m.MonitoringStudents),
    'link-requests': () =>
      import('../monitoring/link-requests/link-requests').then((m) => m.LinkRequests),
    classes: () => import('./tools/classes').then((m) => m.Classes),
    'question-bank': () => import('./tools/question-bank').then((m) => m.QuestionBank),
    gradebook: () => import('./tools/gradebook').then((m) => m.Gradebook),
    assignments: () => import('./tools/assignments').then((m) => m.Assignments),
    'class-reports': () => import('./tools/class-reports').then((m) => m.ClassReports),
    'quiz-builder': () => import('./tools/quiz-builder').then((m) => m.QuizBuilder),
    announcements: () => import('./tools/announcements').then((m) => m.Announcements),
    'calendar-schedule': () => import('./tools/calendar-schedule').then((m) => m.CalendarSchedule),
    'public-profile': () => import('./tools/public-profile').then((m) => m.PublicProfile),
    'book-assignment': () => import('./tools/book-assignment').then((m) => m.BookAssignment),
    'at-risk-students': () => import('./tools/at-risk-students').then((m) => m.AtRiskStudents),
    messages: () => import('./tools/messages').then((m) => m.Messages),
    notifications: () => import('../shared-pages/notifications').then((m) => m.Notifications),
    'help-faq': () => import('../shared-pages/help').then((m) => m.Help),
    'weak-chapters': () => import('../student/weak-chapters/weak-chapters').then((m) => m.WeakChapters),
    settings: () => import('../monitoring/settings/settings').then((m) => m.MonitorSettings),
  },
  {
    // Inside the shell, under "Students" in the sidebar.
    extra: [
      {
        path: 'assignments/:id',
        data: { titleKey: 'nav.assignments', labelKey: 'nav.assignments' },
        loadComponent: () => import('./tools/assignment-details').then((m) => m.AssignmentDetails),
      },
      {
        path: 'classes/:id',
        data: { titleKey: 'nav.classes', labelKey: 'nav.classes' },
        loadComponent: () => import('./tools/class-details').then((m) => m.ClassDetails),
      },
      {
        path: 'students/:id',
        data: { titleKey: 'nav.students', labelKey: 'nav.students' },
        loadComponent: () =>
          import('../monitoring/student-details/student-details').then((m) => m.StudentDetails),
      },
    ],
  },
);
