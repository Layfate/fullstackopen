# Part 4 · Blog list backend

An Express API backed by MongoDB, with bcrypt password hashing, JWT authentication, and tests for exercises 4.1–4.23, including the starred exercises. [Full Stack Open Part 4](https://fullstackopen.com/en/part4/)

## Run locally

Requires Node.js 22.3 or later. Run the commands from `part4`. In PowerShell, use `npm.cmd` if the execution policy blocks `npm.ps1`.

```sh
npm ci
npm test
```

API tests start a temporary local MongoDB instance through `mongodb-memory-server-core`. The first run downloads and caches a MongoDB binary. You can run just the helper tests with `node --test tests/list_helper.test.js`.

For persistent development data, copy `.env.example` to `.env`, set `MONGODB_URI` to a local MongoDB database or an Atlas URI, and set `SECRET` to a random signing secret. You can generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Run `npm run dev` for watch mode or `npm start` for a single server process. With `NODE_ENV=production`, set the configuration in the process environment.

For a disposable backend without configuring `.env`, run `npm run start:test`. It starts its own MongoDB instance and listens on `127.0.0.1:3003`. `PORT` overrides the HTTP port. `POST /api/testing/reset` clears the isolated test data and returns `204`. Restarting this mode starts an empty database. The Part 5 Playwright suite uses this command.

## API

| Method and path | Request | Success |
| --- | --- | --- |
| `GET /api/users` | Public | `200` with users and their blogs |
| `POST /api/users` | JSON with `username`, `password`, and optional `name` | `201` with the created user |
| `POST /api/login` | JSON with `username` and `password` | `200` with `token`, `username`, and `name` |
| `GET /api/blogs` | Public | `200` with blogs and their creators |
| `POST /api/blogs` | Bearer token and JSON with `title`, `url`, optional `author`, and optional `likes` | `201` with the created blog |
| `PUT /api/blogs/:id` | Bearer token and JSON with `likes` | `200` with the updated blog |
| `DELETE /api/blogs/:id` | Creator's bearer token | `204` |

Login tokens expire after one hour. Send the token as `Authorization: Bearer <token>` on blog writes. The API gets the creator from the token. Any signed-in user can set the likes count. Usernames are unique. Usernames and passwords need at least three characters, and passwords can contain up to 72 UTF-8 bytes. Likes must be a non-negative integer and default to `0` for new blogs. Errors return JSON with an `error` message.

## Exercise map

| Exercises | Implementation |
| --- | --- |
| 4.1–4.2 | [Application setup](app.js) and [server entry point](index.js) |
| 4.3–4.7 | [Blog statistics](utils/list_helper.js) and [unit tests](tests/list_helper.test.js) |
| 4.8–4.14 | [Blog routes](controllers/blogs.js) and [API tests](tests/blog_api.test.js) |
| 4.15–4.17 | [User routes](controllers/users.js) and [blog ownership](models/user.js) |
| 4.18–4.23 | [Login](controllers/login.js), [token and user middleware](utils/middleware.js), and [authentication tests](tests/blog_api.test.js) |

`Blog.user` stores the creator's ID. Mongoose populates that reference when returning a blog and derives `User.blogs` from the same field. Creating or deleting a blog takes one database write for the relationship.
