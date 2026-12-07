#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Skrip Deploy LingkarUMKM ke Google Cloud Run + Cloud SQL (100% GCP Jakarta)
# Jalankan dari dalam folder lingkar-umkm-nextjs/
# ==============================================================================

PROJECT_ID="${PROJECT_ID:-lingkar-umkm-prod}"
REGION="asia-southeast2"
SERVICE_NAME="lingkar-umkm"
SQL_INSTANCE="lingkar-db"
DB_NAME="lingkar_umkm"
DB_PASS="${DB_PASS:-GantiPasswordKuat123!}"
QR_SECRET="${QR_SECRET:-ganti-dengan-secret-acak-minimal-32-karakter-2026}"

echo "==> Mengatur project aktif ke: $PROJECT_ID"
gcloud config set project "$PROJECT_ID"

echo "==> Mengaktifkan API Google Cloud yang diperlukan..."
gcloud services enable   run.googleapis.com   cloudbuild.googleapis.com   artifactregistry.googleapis.com   sqladmin.googleapis.com

echo "==> Mengecek / membuat Cloud SQL PostgreSQL instance ($SQL_INSTANCE)..."
if ! gcloud sql instances describe "$SQL_INSTANCE" >/dev/null 2>&1; then
  gcloud sql instances create "$SQL_INSTANCE"     --database-version=POSTGRES_16     --tier=db-f1-micro     --region="$REGION"     --root-password="$DB_PASS"
fi

if ! gcloud sql databases describe "$DB_NAME" --instance="$SQL_INSTANCE" >/dev/null 2>&1; then
  gcloud sql databases create "$DB_NAME" --instance="$SQL_INSTANCE"
fi

SOCKET_URL="postgresql://postgres:${DB_PASS}@localhost/${DB_NAME}?host=/cloudsql/${PROJECT_ID}:${REGION}:${SQL_INSTANCE}"

echo "==> Mendeploy aplikasi ke Google Cloud Run ($REGION)..."
gcloud run deploy "$SERVICE_NAME"   --source .   --region="$REGION"   --allow-unauthenticated   --max-instances=5   --add-cloudsql-instances="${PROJECT_ID}:${REGION}:${SQL_INSTANCE}"   --set-env-vars="DATABASE_URL=${SOCKET_URL}"   --set-env-vars="DIRECT_URL=${SOCKET_URL}"   --set-env-vars="QR_HMAC_SECRET=${QR_SECRET}"

SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" --region="$REGION" --format='value(status.url)')
gcloud run services update "$SERVICE_NAME"   --region="$REGION"   --update-env-vars="NEXT_PUBLIC_APP_URL=${SERVICE_URL}"

echo ""
echo "=========================================================="
echo "DEPLOY SELESAI!"
echo "URL Aplikasi Anda: ${SERVICE_URL}"
echo "Jangan lupa jalankan migrasi awal satu kali:"
echo "  npx prisma db push && npm run db:seed"
echo "=========================================================="
