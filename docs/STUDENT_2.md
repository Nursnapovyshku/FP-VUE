# Student 2: Projects and Smart Matching

## My part
- Home page, project catalog, search, filters and sorting
- Project details and application form
- Smart Matching and favorites

## How it works
- Smart Matching: matched skills / required skills * 100 (useMatching.js)
- computed: recalculates the match and the sorted list when data changes
- watch: loads projects again when filters change
- props: the parent sends a project to ProjectCard
- emits: ProjectCard tells the parent about clicks
- composables: reusable logic (useMatching, useFilters)
- Pinia: stores projects and favorites
- Dynamic routing: /projects/:id reads the id from the URL
- Axios: sends HTTP requests to the Express API
