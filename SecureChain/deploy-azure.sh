#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════════
# SecureChain — Azure Deployment Script
# Azure for Students (Free $100 credit) — student email pe chalao
#
# Prerequisites:
#   1. Azure CLI installed: https://docs.microsoft.com/en-us/cli/azure/install-azure-cli-linux
#      curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
#   2. Docker installed: sudo apt-get install docker.io
#   3. Run this script from the SecureChain/ folder
#
# Usage:
#   chmod +x deploy-azure.sh
#   ./deploy-azure.sh
# ═══════════════════════════════════════════════════════════════════════════════

set -e  # Exit on any error

# ─── CONFIGURATION (change these) ─────────────────────────────────────────────
APP_NAME="securechain"                      # Must be globally unique on Azure
RESOURCE_GROUP="securechain-rg"
LOCATION="centralindia"                     # Closest to India, free student tier

# Azure SQL
SQL_SERVER_NAME="${APP_NAME}-sqlsrv"
SQL_DB_NAME="SecureChainDb"
SQL_ADMIN_USER="secureadmin"
SQL_ADMIN_PASS="SecureChain@Azure2024!"     # Change this!

# JWT
JWT_SECRET="SecureChain@AzureProd#$(openssl rand -hex 16)"

# Blockchain (get free API key from https://infura.io or https://alchemy.com)
BLOCKCHAIN_RPC_URL="https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID"
BLOCKCHAIN_PRIVATE_KEY=""                   # Test wallet private key (Sepolia testnet)
CONTRACT_ADDRESS=""                         # After deploying contract to Sepolia
CONTRACT_ABI=""                             # Contract ABI JSON string

# IPFS (get free API from https://www.pinata.cloud or https://infura.io)
IPFS_API_URL="https://ipfs.infura.io:5001"
IPFS_GATEWAY="https://ipfs.io/ipfs/"

# ─────────────────────────────────────────────────────────────────────────────

REGISTRY_NAME="${APP_NAME}acr"              # Azure Container Registry
IMAGE_NAME="${APP_NAME}-api"
APP_URL="https://${APP_NAME}.azurewebsites.net"

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║        SecureChain → Azure Deployment            ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# ─── Step 1: Login to Azure ──────────────────────────────────────────────────
echo "📌 Step 1: Login to Azure (student email se login karo)"
echo "   Browser mein window khulegi → student email use karo"
echo ""
az login

# Verify student subscription
SUBSCRIPTION=$(az account show --query name -o tsv)
echo "✅ Logged in. Subscription: $SUBSCRIPTION"
echo ""

# ─── Step 2: Create Resource Group ──────────────────────────────────────────
echo "📌 Step 2: Resource Group create kar raha hoon ($RESOURCE_GROUP)..."
az group create \
  --name "$RESOURCE_GROUP" \
  --location "$LOCATION" \
  --output none
echo "✅ Resource group created."
echo ""

# ─── Step 3: Create Azure Container Registry ─────────────────────────────────
echo "📌 Step 3: Container Registry create kar raha hoon..."
az acr create \
  --resource-group "$RESOURCE_GROUP" \
  --name "$REGISTRY_NAME" \
  --sku Basic \
  --admin-enabled true \
  --output none
echo "✅ Container Registry: ${REGISTRY_NAME}.azurecr.io"
echo ""

# ─── Step 4: Build & Push Docker Image ───────────────────────────────────────
echo "📌 Step 4: Docker image build kar raha hoon (5-10 minute lagenge)..."
ACR_LOGIN_SERVER=$(az acr show --name "$REGISTRY_NAME" --query loginServer -o tsv)
ACR_PASS=$(az acr credential show --name "$REGISTRY_NAME" --query passwords[0].value -o tsv)

# Login to ACR
echo "$ACR_PASS" | docker login "$ACR_LOGIN_SERVER" -u "$REGISTRY_NAME" --password-stdin

# Build the production Docker image (multi-stage: React + .NET)
docker build -t "${ACR_LOGIN_SERVER}/${IMAGE_NAME}:latest" .
docker push "${ACR_LOGIN_SERVER}/${IMAGE_NAME}:latest"
echo "✅ Docker image pushed to Azure Container Registry."
echo ""

# ─── Step 5: Create Azure SQL Database ───────────────────────────────────────
echo "📌 Step 5: Azure SQL Database create kar raha hoon..."
az sql server create \
  --resource-group "$RESOURCE_GROUP" \
  --name "$SQL_SERVER_NAME" \
  --location "$LOCATION" \
  --admin-user "$SQL_ADMIN_USER" \
  --admin-password "$SQL_ADMIN_PASS" \
  --output none

# Allow Azure services to connect
az sql server firewall-rule create \
  --resource-group "$RESOURCE_GROUP" \
  --server "$SQL_SERVER_NAME" \
  --name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0 \
  --output none

# Create database (Basic tier: ~₹400/month, within student credits)
az sql db create \
  --resource-group "$RESOURCE_GROUP" \
  --server "$SQL_SERVER_NAME" \
  --name "$SQL_DB_NAME" \
  --edition Basic \
  --capacity 5 \
  --output none

SQL_CONN="Server=tcp:${SQL_SERVER_NAME}.database.windows.net,1433;Database=${SQL_DB_NAME};User Id=${SQL_ADMIN_USER};Password=${SQL_ADMIN_PASS};Encrypt=True;TrustServerCertificate=False;"
echo "✅ Azure SQL Database ready."
echo ""

# ─── Step 6: Create App Service Plan & Web App ───────────────────────────────
echo "📌 Step 6: App Service create kar raha hoon (B1 tier)..."
az appservice plan create \
  --resource-group "$RESOURCE_GROUP" \
  --name "${APP_NAME}-plan" \
  --location "$LOCATION" \
  --sku B1 \
  --is-linux \
  --output none

az webapp create \
  --resource-group "$RESOURCE_GROUP" \
  --plan "${APP_NAME}-plan" \
  --name "$APP_NAME" \
  --deployment-container-image-name "${ACR_LOGIN_SERVER}/${IMAGE_NAME}:latest" \
  --output none

# Configure ACR credentials for the web app
az webapp config container set \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --docker-custom-image-name "${ACR_LOGIN_SERVER}/${IMAGE_NAME}:latest" \
  --docker-registry-server-url "https://${ACR_LOGIN_SERVER}" \
  --docker-registry-server-user "$REGISTRY_NAME" \
  --docker-registry-server-password "$ACR_PASS" \
  --output none

echo "✅ App Service created: $APP_URL"
echo ""

# ─── Step 7: Configure Environment Variables ─────────────────────────────────
echo "📌 Step 7: Environment variables configure kar raha hoon..."
az webapp config appsettings set \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --settings \
    ASPNETCORE_ENVIRONMENT=Production \
    "ConnectionStrings__DefaultConnection=$SQL_CONN" \
    "Jwt__Key=$JWT_SECRET" \
    "Jwt__Issuer=SecureChain.API" \
    "Jwt__Audience=SecureChain.Client" \
    "Jwt__ExpiryHours=8" \
    "Blockchain__RpcUrl=$BLOCKCHAIN_RPC_URL" \
    "Blockchain__OwnerPrivateKey=$BLOCKCHAIN_PRIVATE_KEY" \
    "Blockchain__ContractAddress=$CONTRACT_ADDRESS" \
    "IPFS__ApiUrl=$IPFS_API_URL" \
    "IPFS__Gateway=$IPFS_GATEWAY" \
    "AllowedOrigins__0=$APP_URL" \
    WEBSITES_PORT=80 \
  --output none

echo "✅ Environment variables set."
echo ""

# ─── Step 8: Enable HTTPS Only & restart ─────────────────────────────────────
echo "📌 Step 8: HTTPS enforce kar raha hoon..."
az webapp update \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --https-only true \
  --output none

az webapp restart \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --output none

echo "✅ HTTPS enforced and app restarted."
echo ""

# ─── Done ────────────────────────────────────────────────────────────────────
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  🎉  Deployment Complete!                                    ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║"
echo "║  🌐  App URL:        $APP_URL"
echo "║  🗄️   SQL Server:    ${SQL_SERVER_NAME}.database.windows.net"
echo "║  📦  ACR:            ${ACR_LOGIN_SERVER}"
echo "║"
echo "║  ⚠️   IMPORTANT - Database migrations run karo:"
echo "║      Local machine se ek baar chalao:"
echo "║"
echo "║      dotnet ef database update \\"
echo "║        --project src/SecureChain.Infrastructure \\"
echo "║        --startup-project src/SecureChain.API \\"
echo "║        --connection \"$SQL_CONN\""
echo "║"
echo "║  📋  Monthly cost estimate (student credits se):"
echo "║      App Service B1:    ~₹1,000/month"
echo "║      Azure SQL Basic:   ~₹400/month"
echo "║      ACR Basic:         ~₹160/month"
echo "║      Total:             ~₹1,560/month (~$18)"
echo "║      Student credits:   $100/year = cover for ~5 months"
echo "║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
echo "Logs dekhne ke liye:"
echo "  az webapp log tail --resource-group $RESOURCE_GROUP --name $APP_NAME"
