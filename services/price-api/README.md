# Price API (x402-gated)

Local microservice that returns CSPR price data behind an x402 payment gate. Compatible with the OWL agent `X402Client`.

## Installation

```bash
cd services/price-api
npm install
cp .env.example .env
```

## Development

```bash
npm run dev
```

Server default: `http://localhost:4000`

## Production build

```bash
npm run build
npm start
```

## Docker

```bash
docker build -t price-api .
docker run --rm -p 4000:4000 --env-file .env price-api
```

## Tests

```bash
npm test
```

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Liveness check |
| GET | `/status` | No | Service metadata, cache, provider |
| GET | `/api/price` | x402 | Returns CSPR price (402 without `X-Payment`) |

### x402 flow

1. `GET /api/price` → **402** with headers:
   - `X-Payment-Address`
   - `X-Payment-Amount`
   - `X-Payment-Network`
2. Agent retries with `X-Payment: casper:<address>:<amount>:<base64_proof>`
3. Service returns **200** with price JSON

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | HTTP port |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` |
| `USE_MOCK_PRICE` | `true` | Force mock price provider |
| `CSPR_CLOUD_API_KEY` | — | Enables live provider when set |
| `CSPR_CLOUD_API_URL` | `https://api.cspr.cloud` | Live price API base URL |
| `PAYMENT_ADDRESS` | placeholder | Payee address for 402 responses |
| `PAYMENT_AMOUNT` | `1000000000` | Required payment in motes |
| `NETWORK` | `casper-test` | x402 network header |
| `CACHE_TTL_MS` | `15000` | In-memory price cache TTL |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate limit window |
| `RATE_LIMIT_MAX` | `30` | Max requests per window on `/api/price` |

## Agent integration

Set in the root `.env`:

```
PAID_DATA_API_URL=http://localhost:4000/api/price
```

Then run the agent test:

```bash
npx ts-node scripts/test-x402.ts
```
