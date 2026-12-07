#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Skrip Deploy LingkarUMKM ke Google Cloud Run (Jakarta) + Supabase/Neon Gratis
# Jalankan dari dalam folder lingkar-umkm-nextjs/
# ==============================================================================

PROJECT_ID="${PROJECT_ID:-lingkar-umkm-prod}"
REGION="asia-southeast2"
SERVICE_NAME="lingkar-umkm"

if [[ -z "${DATABASE_URL:-}" || -z "${DIRECT_URL:-}" ]]; then
  echo "ERROR: Harap set environment variable DATABASE_URL dan DIRECT_URL terlebih dahulu."
  echo "Contoh:"
  echo "  export DATABASE_URL='postgresql://...'"
  echo "  export DIRECT_URL='postgresql://...'"
  exit 1
fi

QR_SECRET="${QR_SECRET:-ganti-dengan-secret-acak-minimal-32-karakter-2026}"

gcloud config set project "$PROJECT_ID"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

gcloud run deploy "$SERVICE_NAME"   --source .   --region="$REGION"   --allow-unauthenticated   --max-instances=5   --set-env-vars="DATABASE_URL=${DATABASE_URL}"   --set-env-vars="DIRECT_URL=${DIRECT_URL}"   --set-env-vars="QR_HMAC_SECRET=${QR_SECRET}"

SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" --region="$REGION" --format='value(status.url)')
gcloud run services update "$SERVICE_NAME"   --region="$REGION"   --update-env-vars="NEXT_PUBLIC_APP_URL=${SERVICE_URL}"

echo ""
echo "=========================================================="
echo "DEPLOY CLOUD RUN + SUPABASE SELESAI!"
echo "URL Aplikasi Anda: ${SERVICE_URL}"
echo "=========================================================="
