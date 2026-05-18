TF_DIR = deploy/terraform
TF_VARS = -var="project_id=$(GCP_PROJECT_ID)" -var="region=$(GCP_REGION)"
TF_DB_PASS = $$(grep '^DATABASE_URL=' $(CURDIR)/.env.private | sed 's|.*://[^:]*:\([^@]*\)@.*|\1|')



# ----------- Build & Deploy -----------

# build and push docker image tagged as latest
gc-build:
	gcloud builds submit \
		--config=deploy/cloudbuild-build.yaml \
		--project=$(GCP_PROJECT_ID) \
		--substitutions=_TAG=latest \
		.
	docker pull $(GCP_IMAGE):latest

# build and push a dev image tagged as dev-{branch} (7-day TTL via cleanup policy)
gc-dev-build:
	$(eval BRANCH := $(shell git rev-parse --abbrev-ref HEAD | tr '/' '-'))
	gcloud builds submit \
		--config=deploy/cloudbuild-build.yaml \
		--project=$(GCP_PROJECT_ID) \
		--substitutions=_TAG=dev-$(BRANCH) \
		.
	docker pull $(GCP_IMAGE):dev-$(BRANCH)

# deploy the latest image to Cloud Run and print the service URL
gc-deploy:
	gcloud run services update $(GCP_SERVICE_NAME) \
		--image=$(GCP_IMAGE):latest \
		--region=$(GCP_REGION) \
		--project=$(GCP_PROJECT_ID)



# ----------- Teraform -----------

# initialize teraform
gc-tf-init:
	cd $(TF_DIR) && terraform init

# preview teraform changes without deploying
gc-tf-plan:
	@cd $(TF_DIR) && terraform plan $(TF_VARS) -var="db_password=$(TF_DB_PASS)"

# deploy teraform
gc-tf-apply:
	@cd $(TF_DIR) && terraform apply $(TF_VARS) -var="db_password=$(TF_DB_PASS)"



# ----------- Secrets -----------

# push all secrets from .env.private to Secret Manager
gc-secrets-push:
	@grep -v '^#' .env.private | grep -v '^$$' | grep '=' | grep -v '^DATABASE_URL_LOCAL=' | while IFS='=' read -r key value; do \
		echo "-> $$key"; \
		if gcloud secrets describe $$key --project=$(GCP_PROJECT_ID) >/dev/null 2>&1; then \
			printf "%s" "$$value" | gcloud secrets versions add $$key --data-file=- --project=$(GCP_PROJECT_ID); \
		else \
			printf "%s" "$$value" | gcloud secrets create $$key --data-file=- --replication-policy="automatic" --project=$(GCP_PROJECT_ID); \
		fi; \
	done

# pull all secrets from Secret Manager into .env.private
gc-secrets-pull:
	@> .env.private
	@for key in DATABASE_URL BETTER_AUTH_SECRET \
		GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET \
		FACEBOOK_CLIENT_ID FACEBOOK_CLIENT_SECRET \
		RESEND_API_KEY RESEND_FROM_EMAIL \
		ARGON2_TIME_COST ARGON2_MEMORY_COST ARGON2_PARALLELISM; do \
		value=$$(gcloud secrets versions access latest --secret=$$key --project=$(GCP_PROJECT_ID) 2>/dev/null) && \
		echo "$$key=$$value" >> .env.private && \
		echo "<- $$key"; \
	done



# start local Cloud SQL proxy tunnel for direct DB access
gc-db-proxy:
	cloud-sql-proxy $(GCP_SQL_CONN_NAME)


# ----------- Initial Setup -----------

# authenticate gcloud CLI and configure docker to push to Artifact Registry
gc-login:
	gcloud auth login
	gcloud auth configure-docker $(GCP_REGION)-docker.pkg.dev --quiet
	gcloud config set project $(GCP_PROJECT_ID)

# one-time project setup: enable APIs, create artifact repo, service account, IAM roles, Terraform state bucket, and dev image cleanup policy
gc-setup: gc-enable-apis gc-create-artifact-repo gc-create-sa gc-grant-sa-roles gc-tf-create-state-bucket gc-set-dev-cleanup-policy

# enable all required GCP APIs
gc-enable-apis:
	gcloud services enable \
		run.googleapis.com \
		sqladmin.googleapis.com \
		secretmanager.googleapis.com \
		artifactregistry.googleapis.com \
		cloudbuild.googleapis.com \
		--project=$(GCP_PROJECT_ID)

# create the docker image repository in Artifact Registry
gc-create-artifact-repo:
	gcloud artifacts repositories create $(GCP_ARTIFACT_REPO) \
		--repository-format=docker \
		--location=$(GCP_REGION) \
		--project=$(GCP_PROJECT_ID)

# create the service account used by Cloud Run
gc-create-sa:
	gcloud iam service-accounts create $(GCP_SA_NAME) \
		--display-name="Pelebel Cloud Run SA" \
		--project=$(GCP_PROJECT_ID)

# grant the service account and Cloud Build SA the required IAM roles
gc-grant-sa-roles:
	gcloud projects add-iam-policy-binding $(GCP_PROJECT_ID) \
		--member="serviceAccount:$(GCP_SA_EMAIL)" \
		--role="roles/cloudsql.client"
	gcloud projects add-iam-policy-binding $(GCP_PROJECT_ID) \
		--member="serviceAccount:$(GCP_SA_EMAIL)" \
		--role="roles/secretmanager.secretAccessor"
	$(eval CLOUDBUILD_SA := $(shell gcloud projects describe $(GCP_PROJECT_ID) --format='value(projectNumber)')@cloudbuild.gserviceaccount.com)
	gcloud projects add-iam-policy-binding $(GCP_PROJECT_ID) \
		--member="serviceAccount:$(CLOUDBUILD_SA)" \
		--role="roles/run.admin"
	gcloud projects add-iam-policy-binding $(GCP_PROJECT_ID) \
		--member="serviceAccount:$(CLOUDBUILD_SA)" \
		--role="roles/iam.serviceAccountUser"

# create the GCS bucket used to store Terraform state (one-time per environment)
gc-tf-create-state-bucket:
	gcloud storage buckets create gs://pelebel-terraform-state \
		--project=$(GCP_PROJECT_ID) \
		--location=$(GCP_REGION) \
		--uniform-bucket-level-access

# set a 7-day cleanup policy on the Artifact Registry repo for dev- tagged images
gc-set-dev-cleanup-policy:
	gcloud artifacts repositories set-cleanup-policies $(GCP_ARTIFACT_REPO) \
		--project=$(GCP_PROJECT_ID) \
		--location=$(GCP_REGION) \
		--policy=deploy/dev-cleanup-policy.json
