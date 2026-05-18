# install gcloud, cloud-sql-proxy, docker via brew then run yarn install
setup: install-deps install

# install system dependencies via brew
install-deps:
	brew install google-cloud-sdk
	brew install cloud-sql-proxy
	brew install docker

# install node dependencies
install:
	yarn install

# start dev server
dev: env
	bash -c 'set -a; [ -f .env.local ] && . ./.env.local; set +a; yarn dev'

# next.js dev server reads a single .env — merge public and private vars into it (local only)
env:
	cat .env.public .env.private > .env
