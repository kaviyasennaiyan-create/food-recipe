# RecipeHub — Recipe Management System

RecipeHub is a three-view recipe sharing app: Home / Login, Explore Recipes, and My Recipes. The React + Bootstrap frontend talks to a Django REST Framework API. The database is MySQL; uploaded photos are stored locally under `backend/media/` during development.

## Features

- Register, log in, refresh JWT access tokens, and log out (refresh-token blacklist).
- Browse and search recipes by name, description, or ingredients; filter by category.
- Expand recipe details in a modal, including ingredients and cooking steps.
- Add/remove favourites. Favourite records are private to their owner.
- Create, edit, and delete your own recipes with an optional image.
- My Recipes has sections for your recipes and favourites.
- Authenticated API writes, recipe ownership permissions, password validation, duplicate-favourite protection, and image type/size checks.
- Responsive cream, terracotta, and white interface.

## Project layout

```text
recipe_management/          # Project root (the RecipeHub project directory)
├── backend/
│   ├── manage.py
│   ├── recipehub/           # Django settings and URL configuration
│   └── recipes/             # API, models, admin, tests, category seed command
├── frontend/
│   ├── index.html
│   └── src/                 # React app, pages, components, styles, API client
├── README.md
└── .gitignore
```

## Requirements

- Python 3.10 or newer
- Node.js 18 or newer and npm
- MySQL 8.x (or compatible MySQL server)

## Setup on Windows / VS Code

Open two integrated terminals at the project root.

### 1. Configure MySQL

In MySQL Workbench or the MySQL command line, create a database and a dedicated account. Change the sample password to a strong one:

```sql
CREATE DATABASE recipehub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'recipehub_user'@'localhost' IDENTIFIED BY 'change-this-password';
GRANT ALL PRIVILEGES ON recipehub.* TO 'recipehub_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Start the Django API (Terminal 1)

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend\.env` and set `DJANGO_SECRET_KEY` and the MySQL credentials created above. In particular set `DB_PASSWORD` to the password from the SQL commands. Then run:

```powershell
python manage.py makemigrations recipes
python manage.py migrate
python manage.py seed_categories
python manage.py createsuperuser
python manage.py check
python manage.py runserver
```

The API is at `http://127.0.0.1:8000/api/`; Django admin is at `http://127.0.0.1:8000/admin/`.

### 3. Start the React app (Terminal 2)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`. To use another API address, set `VITE_API_URL` in `frontend\.env` (for example `http://127.0.0.1:8000/api`). Keep `FRONTEND_ORIGIN` in `backend\.env` aligned with the frontend origin.

### Alternative SQLite development mode

MySQL is the default and recommended database. For a quick local check without MySQL, set `DB_ENGINE=sqlite` in `backend\.env` before migrating. Remove that setting and migrate again against MySQL when switching databases; SQLite and MySQL have separate schemas/data.

### Windows PowerShell activation policy

If PowerShell blocks virtual environment activation for the current terminal, use:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

## API reference

Base URL: `http://127.0.0.1:8000/api`. Protected endpoints use:

```http
Authorization: Bearer <access-token>
Content-Type: application/json
```

`POST /register/` and `POST /login/` return `access` and `refresh` JWTs. Access tokens last 30 minutes; refresh tokens last 7 days and are rotated. The React client refreshes access automatically once after a 401. For image uploads use `multipart/form-data`; do not manually set its `Content-Type` header.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/register/` | No | Create an account and receive tokens |
| POST | `/login/` | No | Obtain tokens |
| POST | `/login/refresh/` | Refresh token | Refresh access token |
| POST | `/logout/` | Access token | Blacklist the submitted refresh token |
| GET | `/recipes/` | No | List recipes |
| POST | `/recipes/` | Yes | Create a recipe |
| GET | `/recipes/{id}/` | No | Read recipe details |
| PUT/PATCH | `/recipes/{id}/` | Owner | Update a recipe |
| DELETE | `/recipes/{id}/` | Owner | Delete a recipe |
| GET | `/recipes/?search=pasta` | No | Search recipe name, description, and ingredients |
| GET | `/recipes/?category=2` | No | Filter by category ID |
| GET | `/categories/` | No | List categories |
| GET | `/my-recipes/` | Yes | List the signed-in user's recipes |
| GET | `/favourites/` | Yes | List the signed-in user's favourites |
| POST | `/favourites/` | Yes | Favourite a recipe |
| DELETE | `/favourites/{id}/` | Owner | Remove your favourite |

Recipe JSON fields: `recipe_name`, `description`, `ingredients` (newline-delimited text), `instructions` (newline-delimited steps), `category` (category ID), `cooking_time` (minutes), and `difficulty` (`easy`, `medium`, or `hard`). A recipe image can be omitted. Accepted image formats are JPEG, PNG, and WebP; maximum size is 5 MB.

Common statuses: `200` successful read/update, `201` created, `204` deleted/logged out, `400` invalid input, `401` missing/invalid authentication, `403` authenticated but not allowed, and `404` resource absent or not owned by the current user.

## Postman testing guide

Create a Postman environment with:

- `baseUrl`: `http://127.0.0.1:8000/api`
- `access`: initially blank
- `refresh`: initially blank
- `recipeId`, `categoryId`, and `favouriteId`: initially blank

For each protected call, choose **Authorization → Bearer Token** and use `{{access}}`. JSON examples below use `Content-Type: application/json`.

1. **Register** — `POST {{baseUrl}}/register/`:

   ```json
   {"username":"sam-cooks","email":"sam@example.com","password":"Kitchen-Table-2026!"}
   ```

   Expected `201`; response includes `user`, `access`, and `refresh`. Save both token values in the environment. Django's password validators may reject weak/common passwords.

2. **Login** — `POST {{baseUrl}}/login/`:

   ```json
   {"username":"sam-cooks","password":"Kitchen-Table-2026!"}
   ```

   Expected `200`, e.g. `{"refresh":"<jwt>","access":"<jwt>"}`. Store returned values.

3. **Categories** — `GET {{baseUrl}}/categories/`. Expected `200`, e.g. `[{"id":1,"name":"Breakfast"},{"id":2,"name":"Dinner"}]`. Use an actual returned ID as `categoryId`.

4. **Create recipe without a photo** — authenticated `POST {{baseUrl}}/recipes/`:

   ```json
   {
     "recipe_name":"Weeknight tomato pasta",
     "description":"A bright, quick dinner.",
     "ingredients":"200 g pasta\n2 ripe tomatoes\n1 tbsp olive oil",
     "instructions":"Boil the pasta until just tender.\nWarm tomatoes with olive oil.\nToss together and serve.",
     "category":2,
     "cooking_time":25,
     "difficulty":"easy"
   }
   ```

   Expected `201` with recipe ID, category label, creator, and image URL. Save `id` as `recipeId`.

5. **Create recipe with photo** — authenticated `POST {{baseUrl}}/recipes/`, select **Body → form-data**, add text fields matching the JSON fields above and a key named `image` whose type is **File**. Choose a `.jpg`, `.png`, or `.webp` below 5 MB. Postman supplies the multipart boundary. An unsupported or oversized image returns `400`.

6. **List, search, and filter** — `GET {{baseUrl}}/recipes/`, then `GET {{baseUrl}}/recipes/?search=pasta`, then `GET {{baseUrl}}/recipes/?category={{categoryId}}`. Expected `200` paginated responses with a `count` and `results` array. Use `category_name` to filter by category name if preferred.

7. **Details and update** — `GET {{baseUrl}}/recipes/{{recipeId}}/`; update using owner-authenticated `PATCH {{baseUrl}}/recipes/{{recipeId}}/` and body `{"description":"Updated description."}`. Both return `200` with the recipe.

8. **My Recipes** — authenticated `GET {{baseUrl}}/my-recipes/`. Expected `200` containing recipes created by the current user only.

9. **Favourite / unfavourite** — authenticated `POST {{baseUrl}}/favourites/` with `{"recipe": {{recipeId}}}`. Expected `201` and a favourite ID; save it as `favouriteId`. `GET {{baseUrl}}/favourites/` lists the current user's saved recipes. `DELETE {{baseUrl}}/favourites/{{favouriteId}}/` returns `204`. Adding the same recipe twice returns `400`.

10. **Ownership checks** — register/login a second user and use their access token to `PATCH` or `DELETE` the first user's recipe. Expected `403`. Their `/my-recipes/` and `/favourites/` remain user-specific. Deleting a favourite belonging to another user returns `404`.

11. **Logout** — with the matching access token, `POST {{baseUrl}}/logout/`:

   ```json
   {"refresh":"{{refresh}}"}
   ```

   Expected `204`; using the blacklisted refresh token at `/login/refresh/` should fail. To test required auth, omit the bearer token from `/my-recipes/` or `POST /recipes/`; expected `401`.

## Tests and checks

With the backend virtual environment activated and a database configured:

```powershell
cd backend
python manage.py test recipes
python manage.py check
```

Build the frontend:

```powershell
cd frontend
npm run build
```

Before deploying, set `DJANGO_DEBUG=False`, use a secret key that is not checked into source control, configure production hosts and HTTPS, serve user media from protected/appropriate storage, and restrict CORS to the actual frontend domain. The development server's media serving is intended only for local development.

## Notes

- Category rows are created via `python manage.py seed_categories`; users may also manage them in Django admin.
- The project intentionally has only three main user-facing views. Recipe details, sign-in, and registration are presented within those views rather than separate pages.
- Postman is an API-testing option; no Postman-specific runtime dependency is needed.
