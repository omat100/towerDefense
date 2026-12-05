# Tower Defense Web Client

This directory contains the **web version** of Tower Defense. It is a Next.js application that talks to the Flask API and loads the C++ battle engine compiled to WebAssembly.

For an overview of both the web and SFML desktop versions, see the [project README](../README.md).

## Run locally

Start the Flask API from the repository root first. The API needs `DB_URI` and `JWT_SECRET_KEY` in the root `.env` file; see the project README for setup details.

Create `.env.local` in this directory:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:6050
```

Then run:

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For local development, the API CORS configuration must allow `http://localhost:3000`.

The WebAssembly engine files are in `public/wasm/`. Rebuilding them is optional; see the project README for the Emscripten command.
