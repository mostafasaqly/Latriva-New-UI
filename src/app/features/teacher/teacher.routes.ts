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
    settings: () => import('../monitoring/settings/settings').then((m) => m.MonitorSettings),
  },
  {
    // Inside the shell, under "Students" in the sidebar.
    extra: [
      {
        path: 'students/:id',
        data: { titleKey: 'nav.students', labelKey: 'nav.students' },
        loadComponent: () =>
          import('../monitoring/student-details/student-details').then((m) => m.StudentDetails),
      },
    ],
  },
);
