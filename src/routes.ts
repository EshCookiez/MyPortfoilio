import { index, route, type RouteConfig } from '@react-router/dev/routes';

/**
 * One file per page. The case studies have fixed addresses, so an unknown one lands on the 404 page.
 * To add a page: a route here, its address and search text in content/pages.ts.
 */
export default [
  index('routes/home.tsx'),
  route('work', 'routes/work.tsx'),
  route('work/homes-ph', 'routes/homes-ph.tsx'),
  route('work/pickleplay', 'routes/pickleplay.tsx'),
  route('work/homes-ph-mobile', 'routes/homes-ph-mobile.tsx'),
  route('work/fitquest', 'routes/fitquest.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
