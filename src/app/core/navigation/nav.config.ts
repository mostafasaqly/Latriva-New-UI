import { IconName } from '@shared/components/icon/icons';
import { Role } from '@core/auth/role';
import { NavBadge } from './nav-badges';

export interface NavItem {
  /** Translation key, e.g. 'nav.dashboard' (public/i18n/<lang>.json). */
  readonly labelKey: string;
  /** Path relative to the role's home, e.g. 'dashboard' → /student/dashboard. */
  readonly path: string;
  readonly icon: IconName;
  /** Optional counter next to the label (e.g. cards due today). */
  readonly badge?: NavBadge;
  /** Section heading the item sits under (translation key); a new heading starts where it changes. */
  readonly group: string;
}

/**
 * Sidebar of each role, taken from the Stitch screens. The role's routes are generated from
 * this list (see `role-routes.ts`), so a link here can never point to a missing page.
 * The first item is the role's landing page after sign-in.
 */
export const NAV_BY_ROLE: Readonly<Record<Role, readonly NavItem[]>> = {
  student: [
    { labelKey: 'nav.dashboard', path: 'dashboard', icon: 'dashboard', group: 'nav.groups.coreLearning' },
    { labelKey: 'nav.chat', path: 'chat', icon: 'chat', group: 'nav.groups.coreLearning' },
    { labelKey: 'nav.quiz', path: 'quiz', icon: 'play', group: 'nav.groups.coreLearning' },
    { labelKey: 'nav.lastNightReview', path: 'last-night-review', icon: 'moon', group: 'nav.groups.coreLearning' },
    { labelKey: 'nav.dailyReview', path: 'daily-review', icon: 'layers', group: 'nav.groups.coreLearning', badge: 'dueCards' },
    { labelKey: 'nav.weakChapters', path: 'weak-chapters', icon: 'alert', group: 'nav.groups.coreLearning' },
    { labelKey: 'nav.studyPlanner', path: 'study-planner', icon: 'calendar', group: 'nav.groups.studyTools' },
    { labelKey: 'nav.mistakesNotebook', path: 'mistakes-notebook', icon: 'bullets', group: 'nav.groups.studyTools' },
    { labelKey: 'nav.bookmarks', path: 'bookmarks', icon: 'star', group: 'nav.groups.studyTools' },
    { labelKey: 'nav.studyNotes', path: 'study-notes', icon: 'file', group: 'nav.groups.studyTools' },
    { labelKey: 'nav.examCountdown', path: 'exam-countdown', icon: 'clock', group: 'nav.groups.studyTools' },
    { labelKey: 'nav.analytics', path: 'analytics', icon: 'chart', group: 'nav.groups.progressRewards' },
    { labelKey: 'nav.quizHistory', path: 'quiz-history', icon: 'activity', group: 'nav.groups.progressRewards' },
    { labelKey: 'nav.gradingSystem', path: 'grading-system', icon: 'target', group: 'nav.groups.progressRewards' },
    { labelKey: 'nav.achievements', path: 'achievements', icon: 'sparkle', group: 'nav.groups.progressRewards' },
    { labelKey: 'nav.leaderboard', path: 'leaderboard', icon: 'trending-up', group: 'nav.groups.progressRewards' },
    { labelKey: 'nav.certificates', path: 'certificates', icon: 'graduation', group: 'nav.groups.progressRewards' },
    { labelKey: 'nav.profile', path: 'profile', icon: 'user', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.notifications', path: 'notifications', icon: 'bell', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.subscription', path: 'subscription', icon: 'card', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.invoices', path: 'invoices', icon: 'wallet', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.helpCenter', path: 'help-center', icon: 'help-circle', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings', group: 'nav.groups.accountSupport' },
  ],
  teacher: [
    { labelKey: 'nav.overview', path: 'overview', icon: 'dashboard', group: 'nav.groups.classroomTeaching' },
    { labelKey: 'nav.classes', path: 'classes', icon: 'book', group: 'nav.groups.classroomTeaching' },
    { labelKey: 'nav.students', path: 'students', icon: 'users', group: 'nav.groups.classroomTeaching' },
    { labelKey: 'nav.linkRequests', path: 'link-requests', icon: 'link', group: 'nav.groups.classroomTeaching' },
    { labelKey: 'nav.assignments', path: 'assignments', icon: 'list', group: 'nav.groups.classroomTeaching' },
    { labelKey: 'nav.quizBuilder', path: 'quiz-builder', icon: 'play', group: 'nav.groups.classroomTeaching' },
    { labelKey: 'nav.questionBank', path: 'question-bank', icon: 'stack', group: 'nav.groups.classroomTeaching' },
    { labelKey: 'nav.gradebook', path: 'gradebook', icon: 'bullets', group: 'nav.groups.progressInsights' },
    { labelKey: 'nav.classReports', path: 'class-reports', icon: 'chart', group: 'nav.groups.progressInsights' },
    { labelKey: 'nav.weakChapters', path: 'weak-chapters', icon: 'alert', group: 'nav.groups.progressInsights' },
    { labelKey: 'nav.bookAssignment', path: 'book-assignment', icon: 'book-open', group: 'nav.groups.progressInsights' },
    { labelKey: 'nav.atRiskStudents', path: 'at-risk-students', icon: 'flame', group: 'nav.groups.progressInsights' },
    { labelKey: 'nav.announcements', path: 'announcements', icon: 'megaphone', group: 'nav.groups.communicationSchedule' },
    { labelKey: 'nav.messages', path: 'messages', icon: 'chat-bubble', group: 'nav.groups.communicationSchedule' },
    { labelKey: 'nav.calendarSchedule', path: 'calendar-schedule', icon: 'calendar', group: 'nav.groups.communicationSchedule' },
    { labelKey: 'nav.publicProfile', path: 'public-profile', icon: 'user', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.notifications', path: 'notifications', icon: 'bell', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.helpFaq', path: 'help-faq', icon: 'help-circle', group: 'nav.groups.accountSupport' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings', group: 'nav.groups.accountSupport' },
  ],
  parent: [
    { labelKey: 'nav.overview', path: 'overview', icon: 'dashboard', group: 'nav.groups.familyMonitoring' },
    { labelKey: 'nav.myChildren', path: 'children', icon: 'users', group: 'nav.groups.familyMonitoring' },
    { labelKey: 'nav.linkRequests', path: 'link-requests', icon: 'link', group: 'nav.groups.familyMonitoring' },
    { labelKey: 'nav.compareChildren', path: 'compare-children', icon: 'layers', group: 'nav.groups.familyMonitoring' },
    { labelKey: 'nav.weeklyReports', path: 'weekly-reports', icon: 'chart', group: 'nav.groups.academicProgress' },
    { labelKey: 'nav.gradesReportCard', path: 'grades-report-card', icon: 'list', group: 'nav.groups.academicProgress' },
    { labelKey: 'nav.quizResults', path: 'quiz-results', icon: 'play', group: 'nav.groups.academicProgress' },
    { labelKey: 'nav.weakChapters', path: 'weak-chapters', icon: 'book-open', group: 'nav.groups.academicProgress' },
    { labelKey: 'nav.studyTimeControls', path: 'study-time-controls', icon: 'clock', group: 'nav.groups.controlsEngagement' },
    { labelKey: 'nav.rewardsGoals', path: 'rewards-goals', icon: 'sparkle', group: 'nav.groups.controlsEngagement' },
    { labelKey: 'nav.calendarDeadlines', path: 'calendar-deadlines', icon: 'calendar', group: 'nav.groups.controlsEngagement' },
    { labelKey: 'nav.messagesTeachers', path: 'messages-teachers', icon: 'chat-bubble', group: 'nav.groups.controlsEngagement' },
    { labelKey: 'nav.notifications', path: 'notifications', icon: 'bell', group: 'nav.groups.accountBilling' },
    { labelKey: 'nav.profile', path: 'profile', icon: 'user', group: 'nav.groups.accountBilling' },
    { labelKey: 'nav.subscription', path: 'subscription', icon: 'card', group: 'nav.groups.accountBilling' },
    { labelKey: 'nav.billingFamilyPlan', path: 'billing-family-plan', icon: 'wallet', group: 'nav.groups.accountBilling' },
    { labelKey: 'nav.helpFaq', path: 'help-faq', icon: 'help-circle', group: 'nav.groups.accountBilling' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings', group: 'nav.groups.accountBilling' },
  ],
  admin: [
    { labelKey: 'nav.overview', path: 'overview', icon: 'dashboard', group: 'nav.groups.platformUsers' },
    { labelKey: 'nav.users', path: 'users', icon: 'users', group: 'nav.groups.platformUsers' },
    { labelKey: 'nav.linkRequests', path: 'link-requests', icon: 'link', group: 'nav.groups.platformUsers' },
    { labelKey: 'nav.schools', path: 'schools', icon: 'home', group: 'nav.groups.platformUsers' },
    { labelKey: 'nav.books', path: 'books', icon: 'book', group: 'nav.groups.contentCurriculum' },
    { labelKey: 'nav.courses', path: 'courses', icon: 'graduation', group: 'nav.groups.contentCurriculum' },
    { labelKey: 'nav.gradingPolicies', path: 'grading-policies', icon: 'bullets', group: 'nav.groups.contentCurriculum' },
    { labelKey: 'nav.contentModeration', path: 'content-moderation', icon: 'eye', group: 'nav.groups.contentCurriculum' },
    { labelKey: 'nav.subscriptions', path: 'subscriptions', icon: 'card', group: 'nav.groups.billingGrowth' },
    { labelKey: 'nav.plansEditor', path: 'plans-editor', icon: 'settings', group: 'nav.groups.billingGrowth' },
    { labelKey: 'nav.payments', path: 'payments', icon: 'wallet', group: 'nav.groups.billingGrowth' },
    { labelKey: 'nav.coupons', path: 'coupons', icon: 'dollar', group: 'nav.groups.billingGrowth' },
    { labelKey: 'nav.announcementsCenter', path: 'announcements', icon: 'megaphone', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.supportTickets', path: 'support-tickets', icon: 'help-circle', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.aiUsage', path: 'ai-usage', icon: 'sparkle', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.reportsExports', path: 'reports', icon: 'chart', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.auditLog', path: 'audit-log', icon: 'activity', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.rolesPermissions', path: 'roles-permissions', icon: 'user', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.emailTemplates', path: 'email-templates', icon: 'send', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.systemHealth', path: 'system-health', icon: 'activity', group: 'nav.groups.operationsSystem' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings', group: 'nav.groups.operationsSystem' },
  ],
};
