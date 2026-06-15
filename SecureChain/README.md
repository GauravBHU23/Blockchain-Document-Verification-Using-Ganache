# SecureChain
### Blockchain-Based Enterprise Document Verification & Identity Platform

---

## Architecture

```
User / Company (Browser/Mobile)
        │
        ▼
ASP.NET Core 8 Web API   ← Clean Architecture (Domain / Application / Infrastructure / API)
        │
  ┌─────┼──────────────────┐
  │     │                  │
Auth  Document           Access
Svc   Svc               Svc
  │     │                  │
  └─────┼──────────────────┘
        │
  ┌─────┼──────────────────┐
SQL   IPFS          Ethereum
Server (file store) (smart contract)
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | ASP.NET Core 8 Web API |
| Language | C# 12 |
| Architecture | Clean Architecture |
| ORM | Entity Framework Core 8 |
| Database | SQL Server / SQL Server Express |
| Auth | ASP.NET Identity + JWT |
| Blockchain | Ethereum + Solidity 0.8.19 |
| Local Chain | Ganache |
| Smart Contract | Truffle 5 |
| File Storage | IPFS (Kubo) |
| .NET Blockchain | Nethereum |
| Logging | Serilog |
| Testing | xUnit + Moq + FluentAssertions |
| Container | Docker + Docker Compose |
| CI/CD | GitHub Actions |
| Docs | Swagger / OpenAPI |

---

## Quick Start

### 1. Install .NET 8 SDK
```bash
./install-dotnet.sh
```

### 2. Deploy Smart Contract (Ganache)
```bash
./setup-blockchain.sh
# Copy deployed contract address into appsettings.json
```

### 3. Run the API
```bash
./run-local.sh
# Open: http://localhost:5000  (Swagger UI)
```

### OR — Docker Compose (everything in one command)
```bash
docker compose up --build
# API:     http://localhost:5000
# Ganache: http://localhost:8545
# IPFS:    http://localhost:5001
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user/company |
| POST | `/api/auth/login` | Login → JWT token |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/change-password` | Change password |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/document/upload` | Upload + hash + IPFS + blockchain anchor |
| GET | `/api/document/my` | List my documents |
| GET | `/api/document/{id}` | Get document (owner / permitted) |
| DELETE | `/api/document/{id}` | Soft delete |
| GET | `/api/document/{id}/qrcode` | Download QR code PNG |

### Verification (Public — no auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/verification/code/{code}` | Verify by QR code scan |
| POST | `/api/verification/{id}/hash` | Verify by hash comparison |

### Access Control
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/access/request` | Company requests access |
| POST | `/api/access/{id}/grant` | Owner grants access (blockchain) |
| POST | `/api/access/{id}/revoke` | Owner revokes access |
| GET | `/api/access/pending` | Pending requests for my docs |
| GET | `/api/access/my-requests` | My outgoing requests |

### Audit Trail (Immutable)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/audit/document/{id}` | Full audit trail for a document |
| GET | `/api/audit/my-activity` | My activity log |

---

## Smart Contract

`DocumentVerification.sol` stores:
- Document hash (SHA-256)
- Owner Ethereum address
- Block timestamp
- Access permissions (grant/revoke)

Every operation emits on-chain events that cannot be altered.

---

## Security Features
- JWT Bearer authentication (8-hour expiry, zero clock skew)
- ASP.NET Identity with lockout (5 attempts → 15 min lockout)
- Rate limiting (auth: 10 req/15min, API: 100 req/min)
- Role-Based Access Control (Individual / Company / Admin)
- SHA-256 document hashing
- Blockchain immutability (Ethereum)
- Global exception handling middleware
- Structured request logging (Serilog)

---

## Project Structure
```
SecureChain/
├── src/
│   ├── SecureChain.Domain/          # Entities, Enums
│   ├── SecureChain.Application/     # Interfaces, Services, DTOs
│   ├── SecureChain.Infrastructure/  # EF Core, Blockchain, IPFS
│   └── SecureChain.API/             # Controllers, Middleware, Program.cs
├── blockchain/
│   ├── contracts/                   # Solidity smart contracts
│   ├── migrations/                  # Truffle migrations
│   └── test/                        # Contract unit tests
├── tests/
│   └── SecureChain.Tests/           # xUnit tests
├── docker-compose.yml
├── .github/workflows/ci-cd.yml
└── SecureChain.sln
```
