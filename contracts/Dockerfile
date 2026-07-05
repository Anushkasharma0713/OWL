FROM rustlang/rust:nightly-bookworm

WORKDIR /workspace

COPY . .

RUN rustup target add wasm32-unknown-unknown

CMD ["cargo", "test"]