"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Stage, Layer, Rect, Text, Group, Line } from "react-konva";

import {
    getSelfBase,
    changeBuildingPosition,
    upgradeBuilding,
    type Building,
    type Base
} from "@/lib/services/base";
import { buyItem } from "@/lib/services/shop";
import {
    BUILDING_TYPES,
    getBuildingMeta,
    isBuildingType,
    type BuildingType
} from "@/lib/buildings";

const GRID = 40;
const WIDTH = 800;
const HEIGHT = 600;

export default function UserBase() {
    const [base, setBase] = useState<Base | null>(null);
    const [selected, setSelected] = useState<string | null>(null);
    const [buildingType, setBuildingType] = useState<BuildingType>("Wall");
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        async function loadBase() {
            try {
                const token = localStorage.getItem("token");
                if (!token) throw new Error("Please log in first.");

                const data = await getSelfBase(token);

                if (active) setBase(data);
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load base"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadBase();

        return () => {
            active = false;
        };
    }, []);

    async function refreshBase() {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please log in first.");

        const data = await getSelfBase(token);
        setBase(data);
    }

    async function handleRefresh() {
        if (busy) return;

        setBusy(true);
        setError("");

        try {
            await refreshBase();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to refresh base"
            );
        } finally {
            setBusy(false);
        }
    }

    async function handleAdd(x: number, y: number) {
        if (busy) return;

        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in first.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            await buyItem(token, buildingType, x, y);
            await refreshBase();
            setPlacing(false);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to buy building"
            );
        } finally {
            setBusy(false);
        }
    }

    async function handleMove(building: Building, x: number, y: number) {
        if (busy) return;

        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in first.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            await changeBuildingPosition(token, building.building_id, x, y);
            await refreshBase();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to move building"
            );

            try {
                await refreshBase();
            } catch {
                // Keep the original move error visible.
            }
        } finally {
            setBusy(false);
        }
    }

    async function handleUpgrade() {
        if (!selected || busy) return;

        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in first.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            await upgradeBuilding(token, selected);
            await refreshBase();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Upgrade failed"
            );
        } finally {
            setBusy(false);
        }
    }

    const selectedBuilding = base?.buildings.find(
        (building) => building.building_id === selected
    );
    const selectedMeta = selectedBuilding
        ? getBuildingMeta(selectedBuilding.building_type)
        : null;

    const buildingCount = base?.buildings.length ?? 0;
    const wallCount =
        base?.buildings.filter(
            (building) => building.building_type === "Wall"
        ).length ?? 0;
    const cannonCount =
        base?.buildings.filter(
            (building) => building.building_type === "Cannon"
        ).length ?? 0;
    const towerCount =
        base?.buildings.filter(
            (building) => building.building_type === "Tower"
        ).length ?? 0;

    return (
        <main className="min-h-screen bg-[#10131a] p-4 text-white sm:p-6">
            <div className="mx-auto max-w-7xl">
                <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Your Base</h1>
                        <p className="text-sm text-gray-400">
                            Arrange your defenses and upgrade your buildings.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {typeof base?.gold === "number" && (
                            <span className="rounded-lg border border-[#303746] bg-[#191e29] px-3 py-2 text-sm text-gray-300">
                                Gold{" "}
                                <b className="text-[#facc15]">
                                    {base.gold}
                                </b>
                            </span>
                        )}

                        {typeof base?.elixir === "number" && (
                            <span className="rounded-lg border border-[#303746] bg-[#191e29] px-3 py-2 text-sm text-gray-300">
                                Elixir{" "}
                                <b className="text-[#a78bfa]">
                                    {base.elixir}
                                </b>
                            </span>
                        )}

                        <span className="rounded-lg border border-[#303746] bg-[#191e29] px-3 py-2 text-sm text-gray-300">
                            {buildingCount} building
                            {buildingCount === 1 ? "" : "s"}
                        </span>

                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={busy}
                            className="rounded-lg border border-[#303746] bg-[#191e29] px-4 py-2 text-sm font-semibold text-gray-200 transition hover:border-[#1c7c4f] hover:text-white disabled:opacity-40"
                        >
                            Refresh
                        </button>

                        <Link
                            href="/shop"
                            className="rounded-lg bg-[#105233] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1c7c4f]"
                        >
                            Shop
                        </Link>
                    </div>
                </header>

                {error && (
                    <div className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
                    <section className="rounded-xl border border-[#303746] bg-[#191e29] p-3">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                            <select
                                value={buildingType}
                                onChange={(e) => {
                                    if (isBuildingType(e.target.value)) {
                                        setBuildingType(e.target.value);
                                    }
                                }}
                                className="rounded-lg border border-[#303746] bg-[#10131a] px-3 py-2 text-sm text-gray-200 outline-none focus:border-[#1c7c4f]"
                            >
                                {BUILDING_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                    setSelected(null);
                                    setPlacing(!placing);
                                }}
                                className="rounded-lg bg-[#105233] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1c7c4f] disabled:opacity-40"
                            >
                                {placing ? "Cancel placement" : "Add building"}
                            </button>

                            {selectedBuilding && (
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={handleUpgrade}
                                    className="rounded-lg border border-[#303746] bg-[#10131a] px-4 py-2 text-sm font-semibold text-gray-200 transition hover:border-[#1c7c4f] hover:text-white disabled:opacity-40"
                                >
                                    Upgrade to level{" "}
                                    {selectedBuilding.building_level + 1}
                                </button>
                            )}
                        </div>

                        {placing && (
                            <p className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
                                Click an empty cell to place a {buildingType}.
                            </p>
                        )}

                        {busy && (
                            <p className="mb-3 text-sm text-gray-400">
                                Saving...
                            </p>
                        )}

                        <div className="w-full overflow-x-auto">
                            {loading ? (
                                <div className="flex h-[600px] min-w-[800px] items-center justify-center rounded-lg bg-[#263b2b] text-sm text-gray-300">
                                    Loading base...
                                </div>
                            ) : (
                                <Stage
                                    width={WIDTH}
                                    height={HEIGHT}
                                    onMouseDown={(e) => {
                                        if (!placing || busy) return;

                                        const stage = e.target.getStage();
                                        if (!stage) return;

                                        const pointer =
                                            stage.getPointerPosition();
                                        if (!pointer) return;

                                        const x = Math.floor(pointer.x / GRID);
                                        const y = Math.floor(pointer.y / GRID);

                                        if (
                                            x < 0 ||
                                            y < 0 ||
                                            x >= WIDTH / GRID ||
                                            y >= HEIGHT / GRID
                                        ) {
                                            return;
                                        }

                                        void handleAdd(x, y);
                                    }}
                                >
                                    <Layer listening={false}>
                                        <Rect
                                            width={WIDTH}
                                            height={HEIGHT}
                                            fill="#263b2b"
                                        />

                                        {Array.from(
                                            { length: WIDTH / GRID + 1 },
                                            (_, i) => (
                                                <Line
                                                    key={`v${i}`}
                                                    points={[
                                                        i * GRID,
                                                        0,
                                                        i * GRID,
                                                        HEIGHT
                                                    ]}
                                                    stroke="#526b50"
                                                />
                                            )
                                        )}

                                        {Array.from(
                                            { length: HEIGHT / GRID + 1 },
                                            (_, i) => (
                                                <Line
                                                    key={`h${i}`}
                                                    points={[
                                                        0,
                                                        i * GRID,
                                                        WIDTH,
                                                        i * GRID
                                                    ]}
                                                    stroke="#526b50"
                                                />
                                            )
                                        )}
                                    </Layer>

                                    <Layer>
                                        {base?.buildings.map((building) => {
                                            const meta = getBuildingMeta(
                                                building.building_type
                                            );

                                            return (
                                                <Group
                                                    key={building.building_id}
                                                    x={
                                                        building.position.x *
                                                        GRID
                                                    }
                                                    y={
                                                        building.position.y *
                                                        GRID
                                                    }
                                                    draggable={!busy}
                                                    onMouseDown={(e) => {
                                                        e.cancelBubble = true;
                                                        setSelected(
                                                            building.building_id
                                                        );
                                                    }}
                                                    onTap={() =>
                                                        setSelected(
                                                            building.building_id
                                                        )
                                                    }
                                                    onDragStart={() =>
                                                        setSelected(
                                                            building.building_id
                                                        )
                                                    }
                                                    onDragEnd={(e) => {
                                                        const x = Math.round(
                                                            e.target.x() / GRID
                                                        );
                                                        const y = Math.round(
                                                            e.target.y() / GRID
                                                        );

                                                        e.target.position({
                                                            x:
                                                                building
                                                                    .position
                                                                    .x * GRID,
                                                            y:
                                                                building
                                                                    .position
                                                                    .y * GRID
                                                        });

                                                        void handleMove(
                                                            building,
                                                            x,
                                                            y
                                                        );
                                                    }}
                                                >
                                                    <Rect
                                                        width={GRID}
                                                        height={GRID}
                                                        fill={
                                                            selected ===
                                                            building.building_id
                                                                ? "#facc15"
                                                                : meta.color
                                                        }
                                                        stroke="white"
                                                        strokeWidth={2}
                                                        cornerRadius={5}
                                                    />

                                                    <Text
                                                        text={meta.letter}
                                                        width={GRID}
                                                        height={GRID}
                                                        align="center"
                                                        verticalAlign="middle"
                                                        fill="white"
                                                        fontStyle="bold"
                                                    />

                                                    <Text
                                                        text={`Lv ${building.building_level}`}
                                                        x={0}
                                                        y={GRID - 13}
                                                        width={GRID - 3}
                                                        align="right"
                                                        fontSize={9}
                                                        fill="rgba(255,255,255,0.85)"
                                                    />
                                                </Group>
                                            );
                                        })}
                                    </Layer>
                                </Stage>
                            )}
                        </div>
                    </section>

                    <aside className="space-y-4">
                        <section className="rounded-xl border border-[#303746] bg-[#191e29] p-4">
                            <h2 className="mb-3 font-semibold">
                                {selectedBuilding
                                    ? "Selected building"
                                    : "Building details"}
                            </h2>

                            {selectedBuilding && selectedMeta ? (
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg font-bold text-white"
                                            style={{
                                                backgroundColor:
                                                    selectedMeta.color
                                            }}
                                        >
                                            {selectedMeta.letter}
                                        </div>
                                        <div>
                                            <p className="font-semibold">
                                                {selectedMeta.label}
                                            </p>
                                            <p className="text-gray-400">
                                                Level{" "}
                                                {selectedBuilding.building_level}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="text-gray-400">
                                        Position: (
                                        {selectedBuilding.position.x},{" "}
                                        {selectedBuilding.position.y})
                                    </p>

                                    {selectedMeta.description && (
                                        <p className="text-gray-400">
                                            {selectedMeta.description}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-2 pt-1">
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={handleUpgrade}
                                            className="rounded-lg bg-[#105233] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#1c7c4f] disabled:opacity-40"
                                        >
                                            Upgrade
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSelected(null)}
                                            className="rounded-lg border border-[#303746] px-3 py-2 text-sm font-semibold text-gray-300 transition hover:border-[#1c7c4f] hover:text-white"
                                        >
                                            Deselect
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400">
                                    Click a building on the grid to see its
                                    details.
                                </p>
                            )}
                        </section>

                        <section className="rounded-xl border border-[#303746] bg-[#191e29] p-4">
                            <h2 className="mb-3 font-semibold">How to play</h2>
                            <ol className="list-decimal space-y-2 pl-4 text-sm text-gray-400">
                                <li>
                                    Buy new buildings from the Shop or with
                                    the Add building button.
                                </li>
                                <li>
                                    A purchased building appears in the cell
                                    you choose.
                                </li>
                                <li>Drag a building to move it.</li>
                                <li>Select a building to upgrade it.</li>
                            </ol>
                        </section>

                        <section className="rounded-xl border border-[#303746] bg-[#191e29] p-4">
                            <h2 className="mb-3 font-semibold">
                                Base summary
                            </h2>
                            <dl className="space-y-2 text-sm text-gray-400">
                                <div className="flex items-center justify-between">
                                    <dt>Total buildings</dt>
                                    <dd className="font-semibold text-gray-200">
                                        {buildingCount}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt>Walls</dt>
                                    <dd className="font-semibold text-gray-200">
                                        {wallCount}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt>Cannons</dt>
                                    <dd className="font-semibold text-gray-200">
                                        {cannonCount}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt>Towers</dt>
                                    <dd className="font-semibold text-gray-200">
                                        {towerCount}
                                    </dd>
                                </div>
                            </dl>
                        </section>
                    </aside>
                </div>
            </div>
        </main>
    );
}
