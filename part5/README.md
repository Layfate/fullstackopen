# Part 5 · Bloglist frontend

The app uses the [Part 4 API](../part4). Start that server first, then run:

```sh
cd part5
npm ci
npm run dev
```

Open the URL printed by Vite. Create a user through the Part 4 API before
logging in. The root route is the final bloglist. Visit /classic for the
earlier version with expandable rows and an inline create form. Both views
share the same blog data and login session.

For a disposable local demo, start `npm run start:test` from `part4` after
installing its dependencies. Register a sample account in PowerShell and use
those credentials on the frontend:

```powershell
Invoke-RestMethod http://127.0.0.1:3003/api/users -Method Post -ContentType 'application/json' `
  -Body '{"username":"demo","password":"example-password","name":"Demo User"}'
```

| Exercises | Implemented |
| --- | --- |
| 5.1–5.4 | Classic view, login, session restoration, creating blogs, result messages |
| 5.5–5.12 | Toggleable create form and blog details, liking, sorting, owner-only deletion, ESLint |
| 5.13–5.16 | Classic row and blog-form tests in src/components.test.jsx |
| 5.17–5.23 | Separate Playwright project with the classic UI scenarios |
| 5.24–5.28 | React Router views, detail permissions, updated component and browser tests |
| 5.29–5.31 | Styled-components for forms, navigation, notices, and blog details |

Run the component tests, linter, and production build in part5:

```sh
npm test
npm run lint
npm run build
```

Run the browser tests after installing dependencies in both part4 and part5:

```sh
cd part5/e2e
npm ci
npx playwright install chromium
npm test
```

Playwright launches its own frontend and the Part 4 test API. The API uses a
temporary database. The first E2E run may need to download a MongoDB binary.

[Full Stack Open Part 5](https://fullstackopen.com/en/part5/)
