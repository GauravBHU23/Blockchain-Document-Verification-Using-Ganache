#!/bin/bash
# Install .NET 8 SDK on Ubuntu/Debian
set -e

echo "=============================="
echo " SecureChain - .NET 8 Installer"
echo "=============================="

# Add Microsoft package repository
wget https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
sudo dpkg -i packages-microsoft-prod.deb
rm packages-microsoft-prod.deb

# Install .NET SDK 8.0
sudo apt-get update
sudo apt-get install -y dotnet-sdk-8.0

echo ""
echo ".NET version installed:"
dotnet --version

echo ""
echo "=============================="
echo " Now run: ./run-local.sh"
echo "=============================="
