# ─── Stage 1: Build React Frontend ───────────────────────────────────────────
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --silent
COPY frontend/ ./
RUN npm run build

# ─── Stage 2: Build .NET Backend ─────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS backend-build
WORKDIR /src

COPY ["src/SecureChain.API/SecureChain.API.csproj",                         "src/SecureChain.API/"]
COPY ["src/SecureChain.Application/SecureChain.Application.csproj",         "src/SecureChain.Application/"]
COPY ["src/SecureChain.Domain/SecureChain.Domain.csproj",                   "src/SecureChain.Domain/"]
COPY ["src/SecureChain.Infrastructure/SecureChain.Infrastructure.csproj",   "src/SecureChain.Infrastructure/"]

RUN dotnet restore "src/SecureChain.API/SecureChain.API.csproj"

COPY . .
WORKDIR "/src/src/SecureChain.API"
RUN dotnet publish "SecureChain.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# ─── Stage 3: Final Runtime Image ────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Copy .NET publish output
COPY --from=backend-build /app/publish .

# Copy React build into wwwroot (served as static files by ASP.NET Core)
COPY --from=frontend-build /app/frontend/dist ./wwwroot

# Create log directory
RUN mkdir -p /app/logs

EXPOSE 80
EXPOSE 443

ENV ASPNETCORE_URLS=http://+:80
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "SecureChain.API.dll"]
