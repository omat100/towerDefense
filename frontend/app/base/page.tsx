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
import { buyItem, getShopItems } from "@/lib/services/shop";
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
    const [upgradePrices, setUpgradePrices] = useState<Record<string, { gold: number; elixir: number }>>({});

    useEffect(() => {
        let active = true;

        async function loadBase() {
            try {
                const token = localStorage.getItem("token");
                if (!token) throw new Error("Please log in first.");

                const data = await getSelfBase(token);

                if (active) setBase(data);
                try {
                    const shop = await getShopItems(token);
                    if (active) setUpgradePrices(Object.fromEntries(shop.items.map((item) => [item.item, { gold: item.gold, elixir: item.elixir }])));
                } catch {
                    // Base controls remain available if the optional cost lookup fails.
                }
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
    const selectedPrice = selectedBuilding ? upgradePrices[selectedBuilding.building_type] : undefined;
    const upgradeGold = selectedPrice && selectedBuilding ? selectedPrice.gold * (selectedBuilding.building_level + 1) : undefined;
    const upgradeElixir = selectedPrice && selectedBuilding ? selectedPrice.elixir * (selectedBuilding.building_level + 1) : undefined;
    const upgradeMaxed = (selectedBuilding?.building_level ?? 0) >= 5;
    const canAffordUpgrade = upgradeGold !== undefined && upgradeElixir !== undefined &&
        (base?.gold ?? 0) >= upgradeGold && (base?.elixir ?? 0) >= upgradeElixir;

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
        <main className="td-page">
            <div className="td-wrap td-wrap-wide">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">
                            {" Tactical Layout"}
                        </p>
                        <h1 className="td-title">Your Base</h1>
                        <p className="td-subtitle">
                            Arrange your defenses and upgrade your buildings.
                        </p>
                    </div>

                    <div className="td-hud">
                        {typeof base?.gold === "number" && (
                            <span className="td-stat td-stat-gold">
                                Gold <b>{base.gold}</b>
                                {typeof base.gold_capacity === "number" &&
                                    ` / ${base.gold_capacity}`}
                            </span>
                        )}

                        {typeof base?.elixir === "number" && (
                            <span className="td-stat td-stat-elixir">
                                Elixir <b>{base.elixir}</b>
                                {typeof base.elixir_capacity === "number" &&
                                    ` / ${base.elixir_capacity}`}
                            </span>
                        )}

                        <span className="td-stat">
                            Bldgs <b>{buildingCount}</b>
                        </span>

                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={busy}
                            className="td-btn td-btn-ghost"
                        >
                            Refresh
                        </button>

                        <Link href="/shop" className="td-btn td-btn-primary">
                            Shop
                        </Link>
                    </div>
                </header>

                {error && (
                    <div className="td-alert td-alert-error">{error}</div>
                )}

                <div className="td-base-grid">
                    <section className="td-board">
                        <div className="td-toolbar">
                            <select
                                value={buildingType}
                                onChange={(e) => {
                                    if (isBuildingType(e.target.value)) {
                                        setBuildingType(e.target.value);
                                    }
                                }}
                                className="td-select"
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
                                className="td-btn td-btn-primary"
                            >
                                {placing ? "Cancel placement" : "Add building"}
                            </button>

                            {selectedBuilding && (
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={handleUpgrade}
                                    className="td-btn td-btn-ghost"
                                >
                                    Upgrade to level{" "}
                                    {selectedBuilding.building_level + 1}
                                </button>
                            )}
                        </div>

                        {placing && (
                            <p className="td-note td-note-inline">
                                Click an empty cell to place a {buildingType}.
                            </p>
                        )}

                        {busy && <p className="td-busy">Saving...</p>}

                        <div className="td-board-scroll">
                            {loading ? (
                                <div className="td-board-loading">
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
                                            fill="#1c2619"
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
                                                    stroke="#3a4a33"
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
                                                    stroke="#3a4a33"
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

                    <aside className="td-side">
                        <section className="td-panel td-panel-pad">
                            <h2 className="td-panel-title">
                                {selectedBuilding
                                    ? "Selected building"
                                    : "Building details"}
                            </h2>

                            {selectedBuilding && selectedMeta ? (
                                <div>
                                    <div className="td-detail-head">
                                        <div
                                            className="td-mini-icon"
                                            style={{
                                                backgroundColor:
                                                    selectedMeta.color
                                            }}
                                        >
                                            {selectedMeta.letter}
                                        </div>
                                        <div>
                                            <p className="td-detail-name">
                                                {selectedMeta.label}
                                            </p>
                                            <p className="td-detail-sub">
                                                Level{" "}
                                                {selectedBuilding.building_level}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="td-detail-row">
                                        Position: (
                                        {selectedBuilding.position.x},{" "}
                                        {selectedBuilding.position.y})
                                    </p>

                                    {selectedMeta.description && (
                                        <p className="td-detail-row">
                                            {selectedMeta.description}
                                        </p>
                                    )}

                                    {selectedPrice && !upgradeMaxed && (
                                        <div className="td-costs td-upgrade-costs">
                                            <span className="td-cost td-cost-gold">Upgrade gold <b>{upgradeGold}</b></span>
                                            <span className="td-cost td-cost-elixir">Upgrade elixir <b>{upgradeElixir}</b></span>
                                        </div>
                                    )}

                                    <div className="td-detail-actions">
                                        <button
                                            type="button"
                                            disabled={busy || upgradeMaxed || !canAffordUpgrade || !selectedPrice}
                                            onClick={handleUpgrade}
                                            className="td-btn td-btn-primary td-btn-sm"
                                        >
                                            {upgradeMaxed ? "Max level" : !selectedPrice ? "Unavailable" : !canAffordUpgrade ? "Not enough resources" : "Upgrade"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSelected(null)}
                                            className="td-btn td-btn-ghost td-btn-sm"
                                        >
                                            Deselect
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <p className="td-muted">
                                    Click a building on the grid to see its
                                    details.
                                </p>
                            )}
                        </section>

                        <section className="td-panel td-panel-pad base-guide">
                            <div className="base-guide-heading">
                                <div>
                                    <p className="base-guide-kicker">Quick guide</p>
                                    <h2 id="base-guide-title">Make this base yours</h2>
                                </div>
                                <span className="base-guide-mark" aria-hidden="true">?</span>
                            </div>
                            <p className="base-guide-intro">
                                Build, arrange, and upgrade your defenses right here.
                            </p>
                            <ol className="base-guide-steps" aria-labelledby="base-guide-title">
                                <li>
                                    <span className="base-guide-number">01</span>
                                    <div>
                                        <h3>Place a building</h3>
                                        <p>Choose a type, select <b>Add building</b>, then click an empty grid cell.</p>
                                    </div>
                                </li>
                                <li>
                                    <span className="base-guide-number">02</span>
                                    <div>
                                        <h3>Arrange your layout</h3>
                                        <p>Drag a building to move it. It snaps to the grid when you release it.</p>
                                    </div>
                                </li>
                                <li>
                                    <span className="base-guide-number">03</span>
                                    <div>
                                        <h3>Upgrade your defenses</h3>
                                        <p>Select a building to see its level and upgrade cost, then choose <b>Upgrade</b>.</p>
                                    </div>
                                </li>
                            </ol>
                            <Link href="/shop" className="base-guide-shop">
                                Need more buildings? Visit the Shop <span aria-hidden="true">→</span>
                            </Link>
                        </section>

                        <section className="td-panel td-panel-pad">
                            <h2 className="td-panel-title">Base summary</h2>
                            <dl className="td-summary">
                                <div className="td-summary-row">
                                    <dt>Total buildings</dt>
                                    <dd className="td-summary-value">
                                        {buildingCount}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Walls</dt>
                                    <dd className="td-summary-value">
                                        {wallCount}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Cannons</dt>
                                    <dd className="td-summary-value">
                                        {cannonCount}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Towers</dt>
                                    <dd className="td-summary-value">
                                        {towerCount}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Gold income</dt>
                                    <dd className="td-summary-value">
                                        +{base?.gold_per_minute ?? 0} / min
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Elixir income</dt>
                                    <dd className="td-summary-value">
                                        +{base?.elixir_per_minute ?? 0} / min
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
