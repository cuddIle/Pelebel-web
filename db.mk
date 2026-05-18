# start the local postgres container in the background
db-local-up:
	docker compose -f docker/docker-compose.yml up -d

# stop the local postgres container
db-local-down:
	docker compose -f docker/docker-compose.yml down

# create a new migration and apply it to the local dev database
db-migrate-dev: db-generate
	DATABASE_URL="$(DATABASE_URL_LOCAL)" npx prisma migrate dev

# drop and recreate the local dev database and reapply all migrations
db-reset: db-generate
	DATABASE_URL="$(DATABASE_URL_LOCAL)" npx prisma migrate reset

# regenerate the Prisma client from the schema
db-generate:
	npx prisma generate
