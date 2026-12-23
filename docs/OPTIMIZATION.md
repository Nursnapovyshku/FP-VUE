# Optimization

## What we changed
- On-demand components: Vite imports only the Ant Design components that we use (vite.config.js)
- Debounce: search sends one request 400 ms after the last letter (useFilters.js)
- Sorting works in the browser and does not send a request
- Pagination: the catalog draws 12 cards on a page

Route lazy loading was in the project from the start (router/index.js).
Without it the main JS file is 1104 KB, with it 347 KB.

## Metrics
| Metric | Before | After |
|---|---|---|
| Lighthouse performance | 43 | 77 |
| First Contentful Paint | 3.8 s | 2.3 s |
| Largest Contentful Paint | 5.0 s | 3.9 s |
| Total Blocking Time | 2250 ms | 280 ms |
| Cumulative Layout Shift | 0.092 | 0.106 |
| Page weight | 668 KB | 418 KB |
| Main JS file | 1608 KB | 347 KB |
| Requests while typing "Smart Campus" | 12 | 1 |
| Requests to change sorting | 1 | 0 |
| DOM elements in the catalog | 10119 | 408 |
| Time to open the catalog | 3.1 s | 0.36 s |

## How we measured
- Two production builds: before and after, with the same database of 500 test projects
- Lighthouse: mobile mode, page /projects, 3 runs, median
- Catalog time: browser test with a 4x slower CPU, 5 runs, median
- To repeat: npm run server, npm run build, npm run preview, then Lighthouse in Chrome DevTools

## What we can improve next
- Pagination on the server, because the server still sends all projects
- Smaller layout shift: a skeleton with the same size as the cards
- Virtual scrolling for very long lists
