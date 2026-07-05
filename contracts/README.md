# Contract tests/build (Linux — required on Windows)

Odra/Casper dependencies use Unix-only APIs (`casper-types` file permissions). **`cargo test` does not work natively on Windows.**

## Option A — Docker (recommended on Windows)

**Run tests** (first build takes ~5–10 min):

```powershell
npm run test:contracts
```

Or manually:

```powershell
docker build -t casper-mind-contracts ./contracts
docker run --rm casper-mind-contracts
```

**Build WASM** for deploy:

```powershell
docker build -f contracts/Dockerfile.build -t casper-mind-contracts-build ./contracts
docker run --rm -v "${PWD}/dist:/workspace/dist" casper-mind-contracts-build sh -c "mkdir -p dist && cargo odra build -c audit_log && cp wasm/audit_log.wasm dist/"
```

## Option B — WSL2

```bash
cd contracts
cargo test
cargo odra build -c audit_log
```

## Native Linux / macOS

```bash
cd contracts
rustup target add wasm32-unknown-unknown
cargo install cargo-odra --version 1.5.1
cargo test
```
