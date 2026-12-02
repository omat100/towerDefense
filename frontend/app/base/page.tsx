"use client";

import { useEffect, useState } from "react";
import { Stage, Layer, Rect, Text, Group, Line } from "react-konva";

import {
    getSelfBase,
    addBuilding,
    changeBuildingPosition,
    upgradeBuilding,
    Building,
    Base
} from "@/lib/services/base";

const GRID = 40;
const WIDTH = 800;
const HEIGHT = 600;

export default function UserBase() {
    const [base, setBase] = useState<Base | null>(null);
    const [selected, setSelected] = useState<string | null>(null);
    const [buildingType, setBuildingType] = useState("Wall");
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function refreshBase() {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please log in first.");

        const data = await getSelfBase(token);
        setBase(data);
    }

    useEffect(() => {
        refreshBase().catch((err) => {
            setError(err instanceof Error ? err.message : "Failed to load base");
        });
    }, []);

    async function handleAdd(x: number, y: number) {
        if (busy) return;

        const token = localStorage.getItem("token");
        if (!token) return setError("Please log in first.");

        setBusy(true);
        setError("");

        try {
            await addBuilding(token, buildingType, x, y);
            await refreshBase();
            setPlacing(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to add building");
        } finally {
            setBusy(false);
        }
    }

    async function handleMove(building: Building, x: number, y: number) {
        if (busy) return;

        const token = localStorage.getItem("token");
        if (!token) return setError("Please log in first.");

        setBusy(true);
        setError("");

        try {
            await changeBuildingPosition(token, building.building_id, x, y);
            await refreshBase();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to move building");
            await refreshBase();
        } finally {
            setBusy(false);
        }
    }

    async function handleUpgrade() {
        if (!selected || busy) return;

        const token = localStorage.getItem("token");
        if (!token) return setError("Please log in first.");

        setBusy(true);
        setError("");

        try {
            await upgradeBuilding(token, selected);
            await refreshBase();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Upgrade failed");
        } finally {
            setBusy(false);
        }
    }

    const selectedBuilding = base?.buildings.find(
        (building) => building.building_id === selected
    );

    return (
        <div>
            <h2>Your Base</h2>

            <div>
                <select
                    value={buildingType}
                    onChange={(e) => setBuildingType(e.target.value)}
                >
                    <option value="Wall">Wall</option>
                    <option value="Cannon">Cannon</option>
                    <option value="Tower">Tower</option>
                </select>

                <button
                    disabled={busy}
                    onClick={() => {
                        setSelected(null);
                        setPlacing(!placing);
                    }}
                >
                    {placing ? "Cancel" : "Add Building"}
                </button>

                {selectedBuilding && (
                    <button disabled={busy} onClick={handleUpgrade}>
                        Upgrade (Level {selectedBuilding.building_level})
                    </button>
                )}
            </div>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {placing && <p>Click an empty cell to place {buildingType}.</p>}
            {busy && <p>Saving...</p>}

            <Stage
                width={WIDTH}
                height={HEIGHT}
                onMouseDown={(e) => {
                    if (!placing || busy) return;

                    const stage = e.target.getStage();
                    if (!stage) return;

                    const pointer = stage.getPointerPosition();
                    if (!pointer) return;

                    const x = Math.floor(pointer.x / GRID);
                    const y = Math.floor(pointer.y / GRID);

                    if (x < 0 || y < 0 || x >= WIDTH / GRID || y >= HEIGHT / GRID) {
                        return;
                    }

                    handleAdd(x, y);
                }}
            >
                <Layer listening={false}>
                    <Rect
                        width={WIDTH}
                        height={HEIGHT}
                        fill="#263b2b"
                    />

                    {Array.from({ length: WIDTH / GRID + 1 }, (_, i) => (
                        <Line
                            key={`v${i}`}
                            points={[i * GRID, 0, i * GRID, HEIGHT]}
                            stroke="#526b50"
                        />
                    ))}

                    {Array.from({ length: HEIGHT / GRID + 1 }, (_, i) => (
                        <Line
                            key={`h${i}`}
                            points={[0, i * GRID, WIDTH, i * GRID]}
                            stroke="#526b50"
                        />
                    ))}
                </Layer>

                <Layer>
                    {base?.buildings.map((building) => (
                        <Group
                            key={building.building_id}
                            x={building.position.x * GRID}
                            y={building.position.y * GRID}
                            draggable={!busy}
                            onMouseDown={(e) => {
                                e.cancelBubble = true;
                                setSelected(building.building_id);
                            }}
                            onTap={() => setSelected(building.building_id)}
                            onDragStart={() => setSelected(building.building_id)}
                            onDragEnd={(e) => {
                                const x = Math.round(e.target.x() / GRID);
                                const y = Math.round(e.target.y() / GRID);

                                e.target.position({
                                    x: building.position.x * GRID,
                                    y: building.position.y * GRID
                                });

                                handleMove(building, x, y);
                            }}
                        >
                            <Rect
                                width={GRID}
                                height={GRID}
                                fill={
                                    selected === building.building_id
                                        ? "#facc15"
                                        : building.building_type === "Wall"
                                            ? "#9ca3af"
                                            : building.building_type === "Cannon"
                                                ? "#ef4444"
                                                : "#3b82f6"
                                }
                                stroke="white"
                                strokeWidth={2}
                                cornerRadius={5}
                            />

                            <Text
                                text={
                                    building.building_type === "Wall"
                                        ? "W"
                                        : building.building_type === "Cannon"
                                            ? "C"
                                            : "T"
                                }
                                width={GRID}
                                height={GRID}
                                align="center"
                                verticalAlign="middle"
                                fill="white"
                                fontStyle="bold"
                            />
                        </Group>
                    ))}
                </Layer>
            </Stage>

            {selectedBuilding && (
                <div>
                    <h3>{selectedBuilding.building_type}</h3>
                    <p>Level: {selectedBuilding.building_level}</p>
                    <p>
                        Position: ({selectedBuilding.position.x},{" "}
                        {selectedBuilding.position.y})
                    </p>
                    <button onClick={() => setSelected(null)}>
                        Deselect
                    </button>
                </div>
            )}
        </div>
    );
}
