FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["src/SecureChain.API/SecureChain.API.csproj",           "src/SecureChain.API/"]
COPY ["src/SecureChain.Application/SecureChain.Application.csproj", "src/SecureChain.Application/"]
COPY ["src/SecureChain.Domain/SecureChain.Domain.csproj",     "src/SecureChain.Domain/"]
COPY ["src/SecureChain.Infrastructure/SecureChain.Infrastructure.csproj", "src/SecureChain.Infrastructure/"]

RUN dotnet restore "src/SecureChain.API/SecureChain.API.csproj"

COPY . .
WORKDIR "/src/src/SecureChain.API"
RUN dotnet build "SecureChain.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "SecureChain.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "SecureChain.API.dll"]
