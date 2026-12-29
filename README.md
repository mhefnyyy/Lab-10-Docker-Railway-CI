# Course Management API: Docker, Railway and CI/CD

The Express and MongoDB course API from Lab 9, now packaged with **Docker**, tested by **GitHub Actions** and deployed on **Railway**.

**Live:** https://lab-10-docker-railway-ci-production.up.railway.app

CSE343 Web Development, Lab 10, Ain Shams University. By Marwan Hefny.

## Run it with Docker

You need [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/), open and running. This starts the API and its own MongoDB, so no Atlas account is needed:

```bash
git clone https://github.com/mhefnyyy/Lab-10-Docker-Railway-CI.git
cd Lab-10-Docker-Railway-CI
docker compose up --build
```

Open http://localhost:5000. To add the sample courses (this deletes the existing ones first), run this in a second terminal:

```bash
docker compose exec api npm run seed
```

### Only the API container

To use your own database, copy `.env.example` to `.env`, put your connection string in `MONGO_URI`, then:

```bash
docker build -t course-api .
docker run --env-file .env -p 5000:5000 course-api
```

Inside a container `localhost` is the container itself. To reach a MongoDB running on your laptop, use `host.docker.internal`.

## Environment variables

| Variable | Used for | Locally | On Railway |
|---|---|---|---|
| `PORT` | Port the server listens on | 5000 by default | Set by Railway |
| `MONGO_URI` | MongoDB connection string | `.env` or `compose.yaml` | `${{MongoDB.MONGO_URL}}` |

`.env` is listed in `.gitignore` and `.dockerignore`, so it is never committed or copied into the image.

## Tests and CI

```bash
npm install
npm test
```

`app.test.js` checks that `GET /api/health` returns 200 and `{ "status": "ok" }`. On every push and pull request to `main`, `.github/workflows/ci.yml` runs the test, builds the Docker image, starts the API with MongoDB, and checks it with both `docker compose` and `docker run`. If **Wait for CI** is turned on in Railway, a failed run stops the deployment.

## Endpoints

| Method | URL | What it does | Mongoose function |
|---|---|---|---|
| GET | `/api/health` | Check that the server is up | none |
| GET | `/courses` | Get all courses | `Course.find()` |
| GET | `/courses?category=Design` | Get courses in one category | `Course.find({ category })` |
| GET | `/courses/:id` | Get one course | `Course.findById(id)` |
| POST | `/courses` | Create a course | `Course.create(data)` |
| PUT | `/courses/:id` | Update the fields you send | `Course.updateOne(filter, update)` |
| DELETE | `/courses/:id` | Delete a course | `Course.deleteOne(filter)` |
| PATCH | `/courses/:id/enroll` | Bonus: add 1 enrolled student | `updateOne` with `$inc` |

Example body for `POST /courses`:

```json
{
  "title": "Express Routers Deep Dive",
  "description": "Middleware, routers and MongoDB in practice.",
  "instructor": "Marwan Hefny",
  "price": 15,
  "category": "Web Development"
}
```

`enrolledStudents` is optional and defaults to `0`.

Errors come back as JSON:

| Status | When |
|---|---|
| 400 | Missing or invalid fields, negative price, bad id, broken JSON |
| 404 | No course with that id, or an unknown route |
| 415 | The body is not JSON (in Postman choose Body -> raw -> JSON) |

## Testing with Postman

Import `Lab10-Courses.postman_collection.json` into Postman, then run the **CRUD (run in order)** folder. The **Error cases** folder checks the 400 responses.

## Project structure

```
app.js             builds the Express app: middleware, health check, router
server.js          connects to MongoDB and starts listening
app.test.js        test for /api/health (Jest and Supertest)
Dockerfile         recipe for the API image
.dockerignore      files kept out of the image
compose.yaml       runs the API and MongoDB together
.github/workflows/ci.yml   the CI workflow
routes/courses.js  the /courses router: all CRUD endpoints
models/Course.js   the Course schema and model
public/            static page (index.html, style.css, script.js)
seed.js            inserts sample courses
.env.example       template for .env (MONGO_URI and PORT)
```
