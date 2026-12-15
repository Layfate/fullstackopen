# Part 3 · Phonebook

The final phonebook uses an Express API, a Mongoose model, and a React frontend. The [in-memory backend](earlier/index.js) preserves the first eight exercises and can also serve the frontend introduced in the next section. [Full Stack Open Part 3](https://fullstackopen.com/en/part3/)

## Run the final app

Use Node.js 22.13 or later on the 22 line, or Node.js 24 or later. From this directory, install the dependencies with `npm ci`. In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is disabled.

Copy [.env.example](.env.example) to `.env` and set `MONGODB_URI` to a running local MongoDB instance or your Atlas database. For Atlas, create a database user and allow the IP addresses that will connect to the cluster. In the driver connection string, select a database name such as `phonebook`. [Set up an Atlas connection](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

Start the API and frontend in separate terminals.

```sh
npm run dev
npm run dev:frontend
```

Open `http://localhost:5173`. The Vite server forwards `/api` and `/info` to Express on port 3001 by default. Set `PORT` in `.env` to change the Express port and the Vite proxy target together.

To try the production build locally, stop the development API and run the following from `part3`. Open `http://localhost:3001` to use the frontend bundle served by Express. The API is available at `/api/persons`, and `/info` shows the current contact count and request time.

```sh
npm run build
npm start
```

Add a contact, search by name, and submit the exact same name with a different phone number to try the update confirmation. Each saved entry can also be deleted. Names need three or more characters. Phone numbers need eight or more characters and a two- or three-digit prefix, one hyphen, and a sequence of digits.

## Run the in-memory exercises

After installing dependencies in `part3`, run `npm start` from `earlier/` or run `npm --prefix earlier start` from `part3`. Use the corresponding `npm run dev` command to enable file watching. Open `http://localhost:3001/api/persons` for the starter list and `/info` for the count. [Node.js and Express exercises](https://fullstackopen.com/en/part3/node_js_and_express/)

For exercise 3.9, keep the in-memory server running and start the frontend with `npm run dev:frontend:memory` from `part3`. This mode submits duplicate names to the API so you can observe its response. For a same-origin test of exercise 3.11, run `npm run build -- --mode memory` and visit the Express address. Rebuild with `npm run build` when you switch to the final MongoDB server. [Connecting and building the frontend](https://fullstackopen.com/en/part3/deploying_app_to_internet/)

## MongoDB command line

From `part3`, list or add records using `MONGODB_URI` from `.env` or the environment.

```sh
node mongo.js
node mongo.js "Test Contact" 040-1234567
```

For the exact exercise 3.12 invocation, set `MONGODB_URI_TEMPLATE` in `.env` to the Atlas driver connection string with `{password}` in the password position. Keep the placeholder in the template and pass your actual password as the first argument. [Command-line database exercise](https://fullstackopen.com/en/part3/saving_data_to_mongo_db/#exercise-3-12)

```sh
node mongo.js "yourpassword"
node mongo.js "yourpassword" "Another Contact" 09-1234556
```

## Exercise map

| Exercises | Implementation and checks |
| --- | --- |
| 3.1–3.6 | [In-memory server](earlier/index.js) with the starter list, info page, lookups, deletion, random IDs, and request validation. |
| 3.7, 3.8* | [Morgan middleware](middleware.js) uses the `tiny` summary and logs JSON bodies for POST in development. |
| 3.9 | [React API calls](src/persons.js), [Vite proxy](vite.config.mjs), and frontend memory mode. |
| 3.10–3.11 | Internet deployment of the in-memory backend, then Express serving the production frontend. Follow the Render steps below. |
| 3.12 | [MongoDB CLI](mongo.js) adds and lists entries. |
| 3.13–3.16 | [Mongoose model](models/person.js), [routes](routes/persons.js), and [error middleware](middleware.js) cover database reads, writes, deletes, and API errors. |
| 3.17*, 3.18* | [React form](src/App.jsx) confirms number replacements before `PUT`. [API routes](routes/persons.js) and the [app](app.js) read individual people and count contacts through MongoDB. |
| 3.19*, 3.20* | [Schema validators](models/person.js) check names and number format. `runValidators` applies the rules to `PUT`, and the React form displays API errors. |
| 3.21 | Verify the production build locally, then deploy and verify the MongoDB-backed app. Follow the Render steps below. |
| 3.22 | [ESLint](eslint.config.mjs) checks the source with `npm run lint`. |

## Test the API

Open [requests.http](requests.http) in VS Code with the REST Client extension, or use the same URLs and JSON in Postman. The file includes requests for every route, including the malformed ID and invalid phone-number cases. Set `@baseUrl` to the address of the relevant server.

Run `npm test` for API and CLI integration tests. This launches a temporary MongoDB instance and downloads a MongoDB binary on the first run if needed. Run `npm run lint` to check the source.

## Host the service on Render

Create a Render **Web Service** with the **Node** runtime. Connect this GitHub repository, select the `main` branch, and set **Root Directory** to `part3`. [Render Express guide](https://render.com/docs/deploy-node-express-app) · [Render root directories](https://render.com/docs/monorepo-support)

| Exercise | Render build command | Render start command |
| --- | --- | --- |
| 3.10 | `npm ci --include=dev` | `npm --prefix earlier start` |
| 3.11 | `npm ci --include=dev && npm run build -- --mode memory` | `npm --prefix earlier start` |
| 3.21 | `npm ci --include=dev && npm run build` | `npm start` |

Use Node.js 24 and let Render supply `PORT`. For 3.21, set `MONGODB_URI` in the Render environment settings to your Atlas connection string, including the database name. Add the service's outbound IP ranges to the Atlas network access list. The Render build generates `dist/` and Express serves both the frontend and API from the same service. [Render Node version](https://render.com/docs/node-version) · [Render outbound IP addresses](https://render.com/docs/outbound-ip-addresses)

With the service running, set `@baseUrl` in [requests.http](requests.http) to the service URL and verify `/api/persons` and `/info`. For 3.11 and 3.21, open `/` and use the UI to add and delete a sample contact. For 3.21, also verify that you can replace a number and that the saved changes survive a reload. Record the working service URL in the [main README](../README.md#submission).
