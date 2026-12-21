import type { Route } from './types';

interface Compiled {
  route: Route;
  regex: RegExp;
  names: string[];
}

function compile(route: Route): Compiled[] {
  return route.paths.map(path => {
    const names: string[] = [];
    const source = path
      .replace(/\/+$/, '')
      .split('/')
      .map(segment => {
        if (segment.startsWith(':')) {
          names.push(segment.slice(1));
          return '([^/]+)';
        }
        return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      })
      .join('/');
    return { route, regex: new RegExp(`^${source}/?$`, 'i'), names };
  });
}

/** Finds the route for a method and path, like Express would. */
export function matchRoute(
  routes: Route[],
  method: string,
  path: string,
): { route: Route; params: Record<string, string> } | undefined {
  const m = method.toLowerCase();
  for (const route of routes) {
    if (route.method !== m) continue;
    for (const { regex, names } of compile(route)) {
      const hit = regex.exec(path);
      if (!hit) continue;
      const params: Record<string, string> = {};
      names.forEach((name, i) => {
        try {
          params[name] = decodeURIComponent(hit[i + 1]);
        } catch {
          params[name] = hit[i + 1];
        }
      });
      return { route, params };
    }
  }
  return undefined;
}
