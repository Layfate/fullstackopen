# Part 2 · Server communication

From the project directory, run `npm ci` and `npm run dev`, then open the address Vite prints. Use `npm run build` to compile a production bundle. The projects require Node.js 22.12+ or 24+.

| Exercises | Project | Notes |
| --- | --- | --- |
| 2.1–2.5 | [courseinfo](courseinfo/) | The `Course` module renders an arbitrary number of parts, with stable list keys and totals calculated using `reduce` (2.3*). |
| 2.6–2.10 | [phonebook](phonebook/) | Controlled inputs, duplicate names, case-insensitive filtering (2.9*), and components for searching, editing, and listing entries. |
| 2.11–2.17* | [phonebook](phonebook/) | The initial read uses an effect. An Axios module handles create, read, replace (2.15*), and delete. The final app asks before replacing a number and shows a distinct error when another client has deleted the entry. |
| 2.18*–2.20* | [countries](countries/) | Country search by name, match-count handling, a detail button on each result, and current weather in the capital. |

### Phonebook server

Run `npm run server` in the `phonebook` directory in a second terminal. JSON Server listens on port 3001 and writes edits to `db.json`. To use a different server URL, set `VITE_PHONEBOOK_API_URL` and restart Vite. To see stale data handling, load the phonebook in two tabs, delete someone in the first, then try to update their number in the second.

### Countries data

The browser reads country data from the [University of Helsinki REST Countries API](https://studies.cs.helsinki.fi/restcountries/) and current weather from [Open-Meteo](https://open-meteo.com/en/docs). Open-Meteo's public endpoint requires Internet access and runs without an API key. Search for `finland` to open a single country or `united` to see a list with detail buttons.

See the [Part 2 course material](https://fullstackopen.com/en/part2/).
