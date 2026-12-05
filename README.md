# Tower Defense

![Tower Defense screenshot](image.png)

This repository contains **two versions** of Tower Defense. They are separate ways to play and develop the project:

| Version | Description |
| --- | --- |
| **SFML desktop** | A native C++ game, with an optional ImGui scene editor. |
| **Web** | A browser game with accounts and online game features. |

The native version starts in the SFML game window. The web version runs in a browser and uses the API and WebAssembly files under `frontend/public/wasm`. Instructions for each version are below.

## Tech stack

- **SFML desktop:** C++17, SFML 2.6, ImGui-SFML, and CMake.
- **Web client and API:** Next.js, React, TypeScript, Flask, and MongoDB.
- **Browser battle engine:** C++ compiled to WebAssembly with Emscripten.

## SFML desktop version

### Requirements

- CMake 3.16 or newer
- A C++17 compiler
- SFML 2.6 with the graphics, window, and system components
- ImGui and ImGui-SFML source directories at `third-party/imgui` and `third-party/imgui-sfml`

The current checkout does not include the `third-party` directories, so provide those dependencies before configuring CMake.

### Build and run

From the repository root:

```sh
cmake -S . -B build
cmake --build build
```

Run the generated `TowerDefense` executable. Add `--editor` to open the scene editor instead:

```sh
./build/TowerDefense
./build/TowerDefense --editor
```

On Windows, the executable location depends on the CMake generator. For a Visual Studio generator, it is commonly under `build/Debug/` or `build/Release/`.

## Web version

The web version has three parts:

- `frontend/` is the Next.js browser application.
- `api/` is the Flask API used for accounts and online game data.
- `frontend/public/wasm/` contains the C++ game engine compiled to WebAssembly for browser battles.

The checked-in WebAssembly files are ready to use; rebuilding them is optional.

### Requirements

- Python and pip
- Node.js and npm
- A MongoDB database

### Configure the API

From the repository root, create a `.env` file with your MongoDB connection string and a secret key for signing login tokens:

```dotenv
DB_URI=mongodb://127.0.0.1:27017
JWT_SECRET_KEY=replace-with-a-long-random-secret
```

Install the Python requirements and start the API:

```sh
python -m venv .venv
```

Activate the virtual environment:

```sh
# macOS / Linux
source .venv/bin/activate

# Windows PowerShell
.venv\Scripts\Activate.ps1
```

Then install the requirements and start the API:

```sh
pip install -r requirements.txt
python -m api
```

The API listens on port `6050`.

For local browser development, allow `http://localhost:3000` in the API's CORS configuration in `api/__main__.py`. The current configuration allows the deployed web origin.

### Start the web application

In `frontend/`, create `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:6050
```

Then install dependencies and start the development server:

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Rebuild the WebAssembly game engine (optional)

If you have the Emscripten SDK installed, build the browser target from the repository root:

```sh
emcmake cmake -S . -B build-web
cmake --build build-web
```

The web client loads `TowerDefenseWeb.js` and `TowerDefenseWeb.wasm` from `frontend/public/wasm/`. Copy the newly generated files there after building.

## Repository layout

```text
api/                 Flask API for the web version
frontend/            Next.js web client
frontend/public/wasm/ WebAssembly game engine used by browser battles
src/                 Shared C++ game code and SFML desktop application
CMakeLists.txt       Native SFML and Emscripten build targets
```

## Code architecture

The C++ game model under `src/` contains the attacking and defending units, positions, movement, targeting, and combat logic.

- `src/attack/` and `src/defense/` define the units and their combat behavior.
- `src/sytems/` contains shared targeting, movement, combat, and vector helpers. The directory name is spelled `sytems` in the source tree.
- `src/types/` defines shared game data such as positions and levels.
- `src/SFML/` contains the native window, rendering, and input code. The optional ImGui scene editor is under `src/base/`.
- `src/bindings.cpp` exposes the C++ game world to JavaScript for the WebAssembly build.

The web client and Flask API are separate from the native SFML application. Browser battles run the C++ game engine through WebAssembly; the API handles web accounts and online game data.

![Project structure](image-1.png)

## Releases

Check the [GitHub Releases page](https://github.com/omat100/towerDefense/releases) for packaged builds. If a build for your platform is not published there, use the instructions above to build the SFML or web version from source.

## Authors

- [Om Thakur](https://github.com/omat100)
- [Trinav Sircar](https://github.com/TrinavS)

## License

Copyright 2026 Om Thakur and Trinav Sircar. This project is licensed under the Apache License 2.0; see [LICENSE](LICENSE) for the full terms.
