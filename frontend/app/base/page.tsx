"use client";

import { useState, useEffect } from "react";
import { getSelfBase, Base, Building } from "@/lib/services/base";
import { Stage, Layer, Rect, Text, Group } from "react-konva";

const GRID = 40;
const WIDTH = 800;
const HEIGHT = 600;

const UserBase = () => {
    const [base, setBase] = useState<Base | null>(null);
    const [error, setError] = useState("");
    const [buildingType, setBuildingType] = useState("Wall");
    const [placing, setPlacing] = useState(false);

    useEffect(() => {
        async function loadBase() {
            const token = localStorage.getItem("token");
            if (!token) return;

            try {
                const data = await getSelfBase(token);
                setBase(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to fetch data");
            }
        }

        loadBase();
    }, []);

    function placeBuilding(x: number, y: number) {
        if (!base || !placing) return;

        const newBuilding: Building = {
            building_id: crypto.randomUUID(),
            building_type: buildingType,
            building_level: 1,
            position: { x, y }
        };

        setBase({
            ...base,
            buildings: [...base.buildings, newBuilding]
        });

        setPlacing(false);

        // TODO: Send newBuilding to your Flask API
    }

    function moveBuilding(buildingId: string, x: number, y: number) {
        if (!base) return;

        setBase({
            ...base,
            buildings: base.buildings.map((building) =>
                building.building_id === buildingId
                    ? { ...building, position: { x, y } }
                    : building
            )
        });

        // TODO: Send updated position to your Flask API
    }

    return (
        <div>
            <button onClick={() => setPlacing(true)}>
                Add block +
            </button>

            <select
                value={buildingType}
                onChange={(e) => setBuildingType(e.target.value)}
            >
                <option value="Wall">Wall</option>
                <option value="Cannon">Cannon</option>
                <option value="Tower">Tower</option>
            </select>

            {error && <p>{error}</p>}

            <Stage
                width={WIDTH}
                height={HEIGHT}
                onClick={(e) => {
                    if (e.target !== e.target.getStage()) return;

                    if (placing) {
                        const pointer = e.target.getStage()?.getPointerPosition();
                        if (!pointer) return;

                        const x = Math.floor(pointer.x / GRID);
                        const y = Math.floor(pointer.y / GRID);

                        placeBuilding(x, y);
                    }
                }}
                style={{ background: "#252525" }}
            >
                <Layer>
                    {base?.buildings.map((building) => (
                        <Group
                            key={building.building_id}
                            x={building.position.x * GRID}
                            y={building.position.y * GRID}
                            draggable
                            onDragEnd={(e) => {
                                const x = Math.round(e.target.x() / GRID);
                                const y = Math.round(e.target.y() / GRID);

                                e.target.position({
                                    x: x * GRID,
                                    y: y * GRID
                                });

                                moveBuilding(building.building_id, x, y);
                            }}
                        >
                            <Rect
                                width={GRID}
                                height={GRID}
                                fill={
                                    building.building_type === "Wall"
                                        ? "#888"
                                        : building.building_type === "Cannon"
                                        ? "#d97706"
                                        : "#2563eb"
                                }
                                stroke="white"
                                strokeWidth={1}
                            />

                            <Text
                                text={building.building_type}
                                width={GRID}
                                height={GRID}
                                fontSize={9}
                                fill="white"
                                align="center"
                                verticalAlign="middle"
                            />
                        </Group>
                    ))}
                </Layer>
            </Stage>
        </div>
    );
};

export default UserBase;