
export interface TowerDefenseGame {
    update(deltaTime: number): void;

    addSoldier(level: number, x: number, y: number): void;
    addTank(level: number, x: number, y: number): void;
    addBalloon(level: number, x: number, y: number): void;

    addWall(level: number, x: number, y: number): void;
    addCannon(level: number, x: number, y: number): void;
    addTower(level: number, x: number, y: number): void;
    addStructure(level: number, x: number, y: number): void;

    addTownHall(x: number, y: number): void;

    snapshot(): {
        attacks: unknown[];
        defenses: unknown[];
        stats: Record<string, unknown>;
    };
}

interface TowerDefenseModule {
    TowerDefenseGame: new () => TowerDefenseGame;
}

declare global {
    interface Window {
        createTowerDefense?: (
            options?: {
                locateFile?: (path: string) => string;
            }
        ) => Promise<TowerDefenseModule>;
    }
}

let modulePromise: Promise<TowerDefenseModule> | null = null;

export function loadTowerDefense(): Promise<TowerDefenseModule> {
    if (modulePromise) {
        return modulePromise;
    }

    modulePromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");

        script.src = "/wasm/TowerDefenseWeb.js";

        script.onload = async () => {
            try {
                if (!window.createTowerDefense) {
                    throw new Error("WASM factory not found");
                }

                const module = await window.createTowerDefense({
                    locateFile: (path) => `/wasm/${path}`
                });

                resolve(module);
            } catch (error) {
                modulePromise = null;
                reject(error);
            }
        };

        script.onerror = () => {
            modulePromise = null;
            reject(new Error("Failed to load TowerDefenseWeb.js"));
        };

        document.body.appendChild(script);
    });

    return modulePromise;
}
