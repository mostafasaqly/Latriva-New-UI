import { Type } from '@angular/core';
import { Routes } from '@angular/router';
import { Role } from '@core/auth/role';
import { NAV_BY_ROLE } from '@core/navigation/nav.config';

type PageLoader = () => Promise<Type<unknown>>;

const placeholder: PageLoader = () =>
  import('@shared/components/page-placeholder/page-placeholder').then((m) => m.PagePlaceholder);

/**
 * Builds the routes of one role's area: the app shell (sidebar + topbar) with one child per
 * sidebar item. Pages that are not built yet show a placeholder, so the nav always works.
 *
 * @param pages Real page per nav path, e.g. `{ dashboard: () => import('./dashboard/dashboard').then(m => m.Dashboard) }`.
 * @param options.children Child routes of a nav page, by its path (e.g. a details drawer that
 *   opens over the list: the page keeps a `<router-outlet />`).
 * @param options.extra Routes inside the shell that are not in the sidebar (details pages, wizard steps…).
 * @param options.fullscreen Nav pages drawn without the shell (Stitch gives them their own frame,
 *   e.g. the AI chat). They keep the role guard of the parent route.
 * @param options.focus Other pages without the shell that are not in the sidebar (taking a quiz,
 *   flashcards). Give each `data.titleKey`.
 */
export function roleRoutes(
  role: Role,
  pages: Readonly<Record<string, PageLoader>> = {},
  options: {
    children?: Readonly<Record<string, Routes>>;
    extra?: Routes;
    fullscreen?: Readonly<Record<string, PageLoader>>;
    focus?: Routes;
  } = {},
): Routes {
  const { children = {}, extra = [], fullscreen = {}, focus = [] } = options;
  const nav = NAV_BY_ROLE[role];
  const home = nav[0].path;

  return [
    // Listed before the shell so "quiz/take" is not taken for the shell's "quiz" page.
    ...focus.map((route) => ({ ...route, data: { role, ...route.data } })),
    ...nav
      .filter((item) => fullscreen[item.path])
      .map((item) => ({
        path: item.path,
        data: { role, titleKey: item.labelKey, labelKey: item.labelKey },
        loadComponent: fullscreen[item.path],
      })),
    {
      path: '',
      loadComponent: () => import('./app-shell').then((m) => m.AppShell),
      data: { role },
      children: [
        { path: '', pathMatch: 'full', redirectTo: home },
        ...nav
          .filter((item) => !fullscreen[item.path])
          .map((item) => ({
            path: item.path,
            // Tab title "<page> · <role> · Latriva", translated (TranslatedTitleStrategy).
            // `role` too, so pages shared by several roles know whose area they are in.
            data: { role, titleKey: item.labelKey, labelKey: item.labelKey },
            loadComponent: pages[item.path] ?? placeholder,
            ...(children[item.path] ? { children: children[item.path] } : {}),
          })),
        ...extra.map((route) => ({ ...route, data: { role, ...route.data } })),
      ],
    },
  ];
}
