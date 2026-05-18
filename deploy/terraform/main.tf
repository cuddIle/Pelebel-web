resource "google_sql_database_instance" "main" {
  name                = "pelebel-db"
  project             = var.project_id
  region              = var.region
  database_version    = "POSTGRES_18"
  deletion_protection = true

  settings {
    tier    = "db-perf-optimized-N-8"
    edition = "ENTERPRISE_PLUS"

    database_flags {
      name  = "cloudsql.iam_authentication"
      value = "on"
    }

    maintenance_window {
      day  = 1
      hour = 0
    }

    password_validation_policy {
      complexity                  = "COMPLEXITY_DEFAULT"
      disallow_username_substring = true
      enable_password_policy      = true
      min_length                  = 12
      reuse_interval              = 5
    }

    ip_configuration {
      ipv4_enabled = true
    }
  }
}

resource "google_sql_database" "main" {
  name     = "pelebel"
  instance = google_sql_database_instance.main.name
  project  = var.project_id
}

resource "google_sql_user" "admin" {
  name     = "admin"
  instance = google_sql_database_instance.main.name
  password = var.db_password
  project  = var.project_id

  lifecycle {
    ignore_changes = [password]
  }
}

resource "google_cloud_run_v2_service" "app" {
  name     = "pelebel"
  project  = var.project_id
  location = var.region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = "pelebel-cloudrun-sa@${var.project_id}.iam.gserviceaccount.com"
    timeout         = "30s"

    volumes {
      name = "cloudsql"
      cloud_sql_instance {
        instances = ["${var.project_id}:${var.region}:${google_sql_database_instance.main.name}"]
      }
    }

    containers {
      image = "europe-west1-docker.pkg.dev/${var.project_id}/pelebel-docker/pelebel:latest"

      ports {
        name           = "http1"
        container_port = 8080
      }

      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
      }

      volume_mounts {
        name       = "cloudsql"
        mount_path = "/cloudsql"
      }

      env {
        name  = "NODE_ENV"
        value = "production"
      }

      env {
        name  = "NEXT_PUBLIC_APP_URL"
        value = "https://pelebel.org"
      }

      dynamic "env" {
        for_each = [
          "DATABASE_URL", "BETTER_AUTH_SECRET",
          "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET",
          "FACEBOOK_CLIENT_ID", "FACEBOOK_CLIENT_SECRET",
          "RESEND_API_KEY", "RESEND_FROM_EMAIL",
          "ARGON2_TIME_COST", "ARGON2_MEMORY_COST", "ARGON2_PARALLELISM",
        ]
        content {
          name = env.value
          value_source {
            secret_key_ref {
              secret  = env.value
              version = "latest"
            }
          }
        }
      }

      startup_probe {
        http_get {
          path = "/api/health"
          port = 8080
        }
        initial_delay_seconds = 10
        period_seconds        = 5
        failure_threshold     = 6
        timeout_seconds       = 3
      }

      liveness_probe {
        http_get {
          path = "/api/health"
          port = 8080
        }
        period_seconds    = 30
        failure_threshold = 3
        timeout_seconds   = 3
      }
    }
  }

  traffic {
    percent = 100
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
  }
}

resource "google_cloud_run_v2_service_iam_member" "public" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.app.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
