# Polyclincs

A Docker Compose development stack with a React/Vite frontend, Django REST Framework API, and MariaDB database.

## Run the application

1. Copy `.env.example` to `.env` and set your local passwords and Django secret key.
2. Start the services:

   ```sh
   docker compose up --build
   ```

3. Open the frontend at <http://localhost:5173>.

The API is available at <http://localhost:8000/api/health/> and the Django admin at <http://localhost:8000/admin/>. The health endpoint checks the API and its MariaDB connection.

Docker Compose waits for MariaDB to become healthy, then applies Django migrations before starting the API. MariaDB data is persisted in the `mariadb_data` volume.

To stop the services, run `docker compose down`. To also remove the persisted database, run `docker compose down -v`.

## Services

| Service | Address |
| --- | --- |
| React frontend | <http://localhost:5173> |
| Django REST API | <http://localhost:8000/api/> |
| Django admin | <http://localhost:8000/admin/> |
| MariaDB | `localhost:3306` |
