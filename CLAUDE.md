# Claude Code Configuration - RWA MVP Update

## Project Overview
Real World Asset (RWA) tokenization and management MVP built with Node.js.

## Commands
- **Install dependencies**: `npm install`
- **Run dev server**: `npm run dev`
- **Run tests**: `npm test`
- **Run linter**: `npm run lint`

## Architecture
- Pure Node.js HTTP server (no frameworks)
- Route handlers in `src/routes/`
- Data models in `src/models/`
- Utility functions in `src/utils/`

## Conventions
- Use CommonJS modules (`require`/`module.exports`)
- Tests use Node.js built-in test runner (`node:test`)
- Test files are co-located with source files using `.test.js` suffix
- JSON API responses with proper HTTP status codes

## Session Start
On session start, run:
```bash
npm test
```
This ensures the test suite passes before making changes.
