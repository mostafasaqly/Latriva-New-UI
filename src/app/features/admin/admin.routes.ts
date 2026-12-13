import { Routes } from '@angular/router';
import { roleRoutes } from '@layouts/app-shell/role-routes';

const bookDrawer = () => import('./books/book-drawer').then((m) => m.BookDrawer);
const courseDrawer = () => import('./courses/course-drawer').then((m) => m.CourseDrawer);
const paymentDrawer = () => import('./payments/payment-drawer').then((m) => m.PaymentDrawer);
const userDrawer = () => import('./users/user-drawer').then((m) => m.UserDrawer);

/** Details / edit / new drawers over the users list. */
const USER_DRAWERS: Routes = [
  { path: 'new', data: { mode: 'new' }, loadComponent: userDrawer },
  { path: ':id', data: { mode: 'view' }, loadComponent: userDrawer },
  { path: ':id/edit', data: { mode: 'edit' }, loadComponent: userDrawer },
];

/**
 * Admin area (Stitch admin screens). Drawers ("… Drawer" screens) are child routes of their list
 * page, so a details or edit URL can be shared and the list stays behind the drawer.
 */
export default roleRoutes(
  'admin',
  {
    overview: () => import('./overview/overview').then((m) => m.AdminOverview),
    users: () => import('./users/users').then((m) => m.AdminUsers),
    'link-requests': () =>
      import('./link-requests/link-requests').then((m) => m.AdminLinkRequests),
    books: () => import('./books/books').then((m) => m.AdminBooks),
    courses: () => import('./courses/courses').then((m) => m.AdminCourses),
    subscriptions: () =>
      import('./subscriptions/subscriptions').then((m) => m.AdminSubscriptions),
    payments: () => import('./payments/payments').then((m) => m.AdminPayments),
    'audit-log': () => import('./tools/audit-log').then((m) => m.AuditLog),
    'coupons': () => import('./tools/coupons').then((m) => m.Coupons),
    'roles-permissions': () => import('./tools/roles-permissions').then((m) => m.RolesPermissions),
    'plans-editor': () => import('./tools/plans-editor').then((m) => m.PlansEditor),
    'grading-policies': () => import('./tools/grading-policies').then((m) => m.GradingPolicies),
    'announcements': () => import('./tools/announcements-center').then((m) => m.AnnouncementsCenter),
    'support-tickets': () => import('./tools/support-tickets').then((m) => m.SupportTickets),
    'content-moderation': () => import('./tools/content-moderation').then((m) => m.ContentModeration),
    'ai-usage': () => import('./tools/ai-usage').then((m) => m.AiUsage),
    'reports': () => import('./tools/reports-exports').then((m) => m.ReportsExports),
    'schools': () => import('./tools/schools').then((m) => m.Schools),
    'email-templates': () => import('./tools/email-templates').then((m) => m.EmailTemplates),
    'system-health': () => import('./tools/system-health').then((m) => m.SystemHealth),
    settings: () => import('./settings/settings').then((m) => m.AdminSettings),
  },
  {
    children: {
      users: USER_DRAWERS,
      // `…/new` and `…/:id` share one drawer (the id is "new" for a new item).
      books: [{ path: ':id', loadComponent: bookDrawer }],
      courses: [{ path: ':id', loadComponent: courseDrawer }],
      payments: [{ path: ':id', loadComponent: paymentDrawer }],
    },
  },
);
