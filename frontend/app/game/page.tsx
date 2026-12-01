
"use client";

import { useEffect, useRef, useState } from "react";
import { loadTowerDefense } from "@/lib/wasm";

interface GameUnit {
    x?: number;
    y?: number;
    position?: {
        x: number;
        y: number;
    };
    type?: string;
    name?: string;
    health?: number;
}

interface GameSnapshot {
    attacks: GameUnit[];
    defenses: GameUnit[];
    stats: Record<string, unknown>;
}

interface GameEngine {
    update(deltaTime: number): void;
    snapshot(): GameSnapshot;
    addSoldier(level: number, x: number, y: number): void;
    addTank(level: number, x: number, y: number): void;
    addBalloon(level: number, x: number, y: number): void;
    addWall(level: number, x: number, y: number): void;
    addCannon(level: number, x: number, y: number): void;
    addTower(level: number, x: number, y: number): void;
    addTownHall(x: number, y: number): void;
}

function getPosition(unit: GameUnit) {
    return {
        x: unit.x ?? unit.position?.x ?? 0,
        y: unit.y ?? unit.position?.y ?? 0
    };
}

export default function GamePage() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameRef = useRef<GameEngine | null>(null);

    const [status, setStatus] = useState("Loading engine...");
    const [stats, setStats] = useState<Record<string, unknown>>({});

    useEffect(() => {
        let running = true;
        let animationId = 0;
        let previousTime = 0;
        let frameCount = 0;

        async function initialize() {
            try {
                const module = await loadTowerDefense();

                if (!running) return;

                const game = new module.TowerDefenseGame() as unknown as GameEngine;
                gameRef.current = game;

                game.addTownHall(450, 300);
                game.addCannon(1, 350, 250);
                game.addTower(1, 550, 250);

                const canvas = canvasRef.current;
                const ctx = canvas?.getContext("2d");

                if (!canvas || !ctx) {
                    throw new Error("Canvas initialization failed");
                }

                setStatus("Running");

                function drawGrid() {
                    ctx.strokeStyle = "#252b38";
                    ctx.lineWidth = 1;

                    for (let x = 0; x <= canvas.width; x += 40) {
                        ctx.beginPath();
                        ctx.moveTo(x, 0);
                        ctx.lineTo(x, canvas.height);
                        ctx.stroke();
                    }

                    for (let y = 0; y <= canvas.height; y += 40) {
                        ctx.beginPath();
                        ctx.moveTo(0, y);
                        ctx.lineTo(canvas.width, y);
                        ctx.stroke();
                    }
                }

                function drawUnits(units: GameUnit[], color: string) {
                    for (const unit of units) {
                        const position = getPosition(unit);

                        ctx.beginPath();
                        ctx.arc(position.x, position.y, 13, 0, Math.PI * 2);
                        ctx.fillStyle = color;
                        ctx.fill();

                        ctx.strokeStyle = "#ffffff";
                        ctx.lineWidth = 1.5;
                        ctx.stroke();

                        const label = unit.type ?? unit.name;

                        if (label) {
                            ctx.fillStyle = "#ffffff";
                            ctx.font = "11px sans-serif";
                            ctx.textAlign = "center";
                            ctx.fillText(label, position.x, position.y - 20);
                        }
                    }
                }

                function loop(currentTime: number) {
                    if (!running) return;

                    const deltaTime = previousTime
                        ? Math.min((currentTime - previousTime) / 1000, 0.05)
                        : 0;

                    previousTime = currentTime;

                    game.update(deltaTime);

                    const state = game.snapshot();

                    ctx.clearRect(0, 0, canvas.width, canvas.height);

                    ctx.fillStyle = "#171b24";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);

                    drawGrid();
                    drawUnits(state.defenses ?? [], "#3b82f6");
                    drawUnits(state.attacks ?? [], "#ef4444");

                    frameCount++;

                    if (frameCount % 10 === 0) {
                        setStats(state.stats ?? {});
                    }

                    animationId = requestAnimationFrame(loop);
                }

                animationId = requestAnimationFrame(loop);
            } catch (error) {
                console.error("Game initialization failed:", error);
                setStatus("Engine failed");
            }
        }

        initialize();

        return () => {
            running = false;
            cancelAnimationFrame(animationId);
            gameRef.current = null;
        };
    }, []);

    function spawnUnit(type: string) {
        const game = gameRef.current;

        if (!game) return;

        const x = 100 + Math.random() * 700;
        const y = 100 + Math.random() * 400;

        switch (type) {
            case "soldier":
                game.addSoldier(1, x, y);
                break;

            case "tank":
                game.addTank(1, x, y);
                break;

            case "balloon":
                game.addBalloon(1, x, y);
                break;

            case "wall":
                game.addWall(1, x, y);
                break;

            case "cannon":
                game.addCannon(1, x, y);
                break;

            case "tower":
                game.addTower(1, x, y);
                break;
        }
    }

    return (
        <main className="min-h-screen bg-[#10131a] text-white p-6">
            <header className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Tower Defense</h1>
                    <p className="text-sm text-gray-400">
                        C++ Simulation Engine
                    </p>
                </div>

                <div className="text-sm text-green-400">
                    ● {status}
                </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_260px] gap-6">
                <section className="bg-[#191e29] border border-[#303746] rounded-xl p-3">
                    <canvas
                        ref={canvasRef}
                        width={900}
                        height={600}
                        className="block w-full h-auto rounded-lg"
                    />
                </section>

                <aside className="space-y-5">
                    <section className="bg-[#191e29] border border-[#303746] rounded-xl p-4">
                        <h2 className="font-semibold mb-3">Attack Units</h2>

                        <div className="grid grid-cols-2 gap-2">
                            {["soldier", "tank", "balloon"].map((unit) => (
                                <button
                                    key={unit}
                                    onClick={() => spawnUnit(unit)}
                                    disabled={status !== "Running"}
                                    className="bg-[#292f3d] hover:bg-[#394357] disabled:opacity-40 rounded-lg p-3 text-sm capitalize"
                                >
                                    + {unit}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="bg-[#191e29] border border-[#303746] rounded-xl p-4">
                        <h2 className="font-semibold mb-3">Defenses</h2>

                        <div className="grid grid-cols-2 gap-2">
                            {["wall", "cannon", "tower"].map((unit) => (
                                <button
                                    key={unit}
                                    onClick={() => spawnUnit(unit)}
                                    disabled={status !== "Running"}
                                    className="bg-[#292f3d] hover:bg-[#394357] disabled:opacity-40 rounded-lg p-3 text-sm capitalize"
                                >
                                    + {unit}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="bg-[#191e29] border border-[#303746] rounded-xl p-4">
                        <h2 className="font-semibold mb-3">Simulation Stats</h2>

                        <pre className="text-xs text-gray-300 whitespace-pre-wrap break-words">
                            {JSON.stringify(stats, null, 2)}
                        </pre>
                    </section>
                </aside>
            </div>
        </main>
    );
}
