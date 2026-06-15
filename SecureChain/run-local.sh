#!/bin/bash
# One-command local setup for SecureChain
set -e

echo "======================================"
echo " SecureChain - Local Dev Setup"
echo "======================================"

# Check .NET
if ! command -v dotnet &> /dev/null; then
    echo "ERROR: .NET not found. Run ./install-dotnet.sh first."
    exit 1
fi

echo "Step 1: Restore NuGet packages..."
dotnet restore SecureChain.sln

echo "Step 2: Build solution..."
dotnet build SecureChain.sln -c Debug --no-restore

echo "Step 3: Apply EF Core migrations..."
cd src/SecureChain.Infrastructure
dotnet ef database update --startup-project ../SecureChain.API || echo "Migration skipped (no SQL Server yet)"
cd ../..

echo "Step 4: Run unit tests..."
dotnet test SecureChain.sln --no-build --verbosity minimal

echo ""
echo "Step 5: Start API..."
echo "  Swagger UI → http://localhost:5000"
echo "  (Press Ctrl+C to stop)"
echo ""
dotnet run --project src/SecureChain.API --urls "http://localhost:5000"
