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
