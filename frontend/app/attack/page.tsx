"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent
} from "react";

import { loadTowerDefense, type TowerDefenseGame } from "@/lib/wasm";
import {
    endBattle,
    getAttackBase,
    getTroops,
    type AttackBase,
    type AttackTroop,
    type EndBattlePayload,
    type EndBattleResponse,
    type TroopType
} from "@/lib/services/attack";

const GRID = 40;
const WIDTH = 800;
const HEIGHT = 600;
const COLS = WIDTH / GRID;
const ROWS = HEIGHT / GRID;
const TROOP_ORDER: TroopType[] = ["Soldier", "Tank", "Balloon"];

type Phase = "loading" | "ready" | "battle" | "ending" | "ended";

interface BattleUnit {
    type: string;
    x: number;
    y: number;
    health: number;
    maxHealth: number;
    damage: number;
    range: number;
    attacking: boolean;
    hasTarget: boolean;
    targetType?: string;
    targetX?: number;
    targetY?: number;
}

interface BattleStats {
    attackerCount: number;
    defenseCount: number;
    aliveDefenseCount: number;
    initialDefenseHealth: number;
    remainingDefenseHealth: number;
    townHallAlive: boolean;
    hasAttackers: boolean;
    hasDefenders: boolean;
}

interface BattleSnapshot {
    attacks: BattleUnit[];
    defenses: BattleUnit[];
    stats: BattleStats;
}

type BattleGame = Omit<TowerDefenseGame, "snapshot"> & {
    snapshot(): BattleSnapshot;
    delete?: () => void;
};

const DEFENSE_STYLES: Record<string, { color: string; label: string }> = {
    wall: { color: "#9ca3af", label: "W" },
    cannon: { color: "#ef4444", label: "C" },
    tower: { color: "#3b82f6", label: "T" },
    townHall: { color: "#d9b24a", label: "TH" },
    structure: { color: "#8a6f2f", label: "S" }
};

const ATTACK_STYLES: Record<
    string,
    { color: string; label: string; radius: number }
> = {
    soldier: { color: "#f87171", label: "S", radius: 7 },
    tank: { color: "#fb923c", label: "T", radius: 10 },
    balloon: { color: "#c084fc", label: "B", radius: 8 }
};

function drawHealthBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    health: number,
    maxHealth: number
) {
    const ratio = maxHealth > 0 ? Math.max(0, health / maxHealth) : 0;

    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(x - width / 2, y, width, 4);

    ctx.fillStyle =
        ratio > 0.5 ? "#7fbf6a" : ratio > 0.25 ? "#d9b24a" : "#ef4444";
    ctx.fillRect(x - width / 2, y, width * ratio, 4);
}

function drawBattle(
    ctx: CanvasRenderingContext2D,
    snapshot: BattleSnapshot,
    hover: { x: number; y: number } | null,
    occupied: Set<string>
) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#1c2619";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = "#3a4a33";
    ctx.lineWidth = 1;

    for (let x = 0; x <= WIDTH; x += GRID) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
    }

    for (let y = 0; y <= HEIGHT; y += GRID) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();
    }

    if (hover) {
        const free = !occupied.has(`${hover.x},${hover.y}`);

        ctx.fillStyle = free
            ? "rgba(127, 191, 106, 0.18)"
            : "rgba(239, 68, 68, 0.18)";
        ctx.fillRect(hover.x * GRID, hover.y * GRID, GRID, GRID);

        ctx.strokeStyle = free
            ? "rgba(127, 191, 106, 0.85)"
            : "rgba(239, 68, 68, 0.85)";
        ctx.strokeRect(hover.x * GRID, hover.y * GRID, GRID, GRID);
    }

    ctx.strokeStyle = "rgba(239, 68, 68, 0.35)";
    ctx.lineWidth = 1;

    for (const unit of snapshot.attacks) {
        if (
            !unit.hasTarget ||
            unit.targetX === undefined ||
            unit.targetY === undefined
        ) {
            continue;
        }

        ctx.beginPath();
        ctx.moveTo(unit.x, unit.y);
        ctx.lineTo(unit.targetX, unit.targetY);
        ctx.stroke();
    }

    for (const unit of snapshot.defenses) {
        const style = DEFENSE_STYLES[unit.type] ?? {
            color: "#6b7280",
            label: "?"
        };
        const size = unit.type === "townHall" ? 38 : 32;

        ctx.fillStyle = style.color;
        ctx.fillRect(unit.x - size / 2, unit.y - size / 2, size, size);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(unit.x - size / 2, unit.y - size / 2, size, size);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(style.label, unit.x, unit.y);

        drawHealthBar(
            ctx,
            unit.x,
            Math.max(2, unit.y - size / 2 - 9),
            size,
            unit.health,
            unit.maxHealth
        );
    }

    for (const unit of snapshot.attacks) {
        const style = ATTACK_STYLES[unit.type] ?? {
            color: "#f87171",
            label: "?",
            radius: 7
        };

        if (unit.type === "balloon") {
            // A ground shadow and a dashed ring make the balloon's aerial
            // reach visible without changing the position reported by WASM.
            ctx.beginPath();
            ctx.ellipse(unit.x + 3, unit.y + 7, 7, 3, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(unit.x, unit.y, style.radius, 0, Math.PI * 2);
        ctx.fillStyle = style.color;
        ctx.fill();

        if (unit.type === "balloon") {
            ctx.beginPath();
            ctx.arc(unit.x, unit.y, style.radius + 4, 0, Math.PI * 2);
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = "rgba(216, 180, 254, 0.9)";
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.setLineDash([]);
        }

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        drawHealthBar(
            ctx,
            unit.x,
            Math.max(2, unit.y - style.radius - 8),
            style.radius * 2,
            unit.health,
            unit.maxHealth
        );
    }

    // Towers are the only current defense that can target aerial troops.
    for (const unit of snapshot.defenses) {
        if (unit.type !== "tower") continue;

        ctx.fillStyle = "#dbeafe";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText("AIR", unit.x, unit.y - 20);
    }
}

function getDestruction(stats: BattleStats | null) {
    if (!stats || stats.initialDefenseHealth <= 0) return 0;

    return Math.min(
        1,
        Math.max(0, 1 - stats.remainingDefenseHealth / stats.initialDefenseHealth)
    );
}

function getStars(destruction: number, townHallAlive: boolean) {
    if (destruction >= 1) return 3;
    if (destruction >= 0.5) return 2;
    return townHallAlive ? 0 : 1;
}

// Walls only buy time for the real defenses, so they do not count towards
// objectives (stars and battle completion).
function getObjectiveHealth(defenses: BattleUnit[], useMaxHealth = false) {
    let health = 0;

    for (const unit of defenses) {
        if (unit.type === "wall") continue;
        health += useMaxHealth ? unit.maxHealth : unit.health;
    }

    return health;
}

function getObjectiveDestruction(remaining: number, initial: number) {
    if (initial <= 0) return 0;

    return Math.min(1, Math.max(0, 1 - remaining / initial));
}

function spawnTroop(game: BattleGame, type: TroopType, x: number, y: number) {
    switch (type) {
        case "Soldier":
            game.addSoldier(0, x, y);
            break;
        case "Tank":
            game.addTank(0, x, y);
            break;
        case "Balloon":
            game.addBalloon(0, x, y);
            break;
    }
}

export default function AttackPage() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    const gameRef = useRef<BattleGame | null>(null);
    const hoverRef = useRef<{ x: number; y: number } | null>(null);
    const occupiedRef = useRef<Set<string>>(new Set());
    const baseRef = useRef<AttackBase | null>(null);
    const tokenRef = useRef<string | null>(null);
    const startedRef = useRef(false);
    const endedRef = useRef(false);
    const deploySlotRef = useRef(0);
    const countsRef = useRef<Record<TroopType, number>>({
        Soldier: 0,
        Tank: 0,
        Balloon: 0
    });
    const usedRef = useRef<Partial<Record<TroopType, number>>>({});
    const payloadRef = useRef<EndBattlePayload | null>(null);
    const initialObjectiveHealthRef = useRef(0);

    const [phase, setPhase] = useState<Phase>("loading");
    const [base, setBase] = useState<AttackBase | null>(null);
    const [troops, setTroops] = useState<AttackTroop[]>([]);
    const [selectedTroop, setSelectedTroop] = useState<TroopType>("Soldier");
    const [stats, setStats] = useState<BattleStats | null>(null);
    const [objectiveDestruction, setObjectiveDestruction] = useState(0);
    const [error, setError] = useState("");
    const [result, setResult] = useState<EndBattleResponse | null>(null);
    const [outcome, setOutcome] = useState<{
        stars: number;
        gold: number;
        elixir: number;
    } | null>(null);

    const submitResult = useCallback(async (payload: EndBattlePayload) => {
        const token = tokenRef.current;

        if (!token) {
            setError("Please log in first.");
            setPhase("ended");
            return;
        }

        setPhase("ending");
        setError("");

        try {
            const data = await endBattle(token, payload);
            setResult(data);
            setPhase("ended");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to submit the battle"
            );
            setPhase("ended");
        }
    }, []);

    const finishBattle = useCallback(
        (battleStats: BattleStats, finalObjectiveDestruction: number) => {
            if (endedRef.current) return;

            endedRef.current = true;
            startedRef.current = false;
            hoverRef.current = null;
            setStats(battleStats);
            setObjectiveDestruction(finalObjectiveDestruction);

            const enemy = baseRef.current;
            const destruction = getDestruction(battleStats);
            const stars = getStars(
                finalObjectiveDestruction,
                battleStats.townHallAlive
            );

            if (!enemy) {
                setError("Enemy base data is missing.");
                setPhase("ended");
                return;
            }

            const payload: EndBattlePayload = {
                opponent_id: enemy.opponent_id,
                stars,
                gold: Math.floor(enemy.gold * destruction),
                elixir: Math.floor(enemy.elixir * destruction),
                troops_used: { ...usedRef.current }
            };

            payloadRef.current = payload;
            setOutcome({
                stars,
                gold: payload.gold,
                elixir: payload.elixir
            });

            void submitResult(payload);
        },
        [submitResult]
    );

    useEffect(() => {
        let active = true;
        let animationId = 0;
        let previousTime = 0;
        let frame = 0;

        async function initialize() {
            try {
                const token = localStorage.getItem("token");
                if (!token) throw new Error("Please log in first.");

                tokenRef.current = token;

                const [troopData, baseData, module] = await Promise.all([
                    getTroops(token),
                    getAttackBase(token),
                    loadTowerDefense()
                ]);

                if (!active) return;

                startedRef.current = false;
                endedRef.current = false;
                hoverRef.current = null;
                deploySlotRef.current = 0;
                usedRef.current = {};
                payloadRef.current = null;
                initialObjectiveHealthRef.current = 0;
                setObjectiveDestruction(0);

                baseRef.current = baseData;
                setBase(baseData);

                const counts: Record<TroopType, number> = {
                    Soldier: 0,
                    Tank: 0,
                    Balloon: 0
                };

                for (const troop of troopData.troops) {
                    counts[troop.type] = troop.count;
                }

                countsRef.current = counts;
                setTroops(
                    TROOP_ORDER.map((type) => ({
                        type,
                        count: counts[type]
                    }))
                );

                const firstAvailable = TROOP_ORDER.find(
                    (type) => counts[type] > 0
                );
                if (firstAvailable) setSelectedTroop(firstAvailable);

                occupiedRef.current = new Set(
                    baseData.buildings.map(
                        (building) =>
                            `${building.position.x},${building.position.y}`
                    )
                );

                const canvas = canvasRef.current;
                if (!canvas) throw new Error("Canvas initialization failed");

                const ctx = canvas.getContext("2d");
                if (!ctx) throw new Error("Canvas initialization failed");

                ctxRef.current = ctx;

                const game =
                    new module.TowerDefenseGame() as unknown as BattleGame;
                gameRef.current = game;

                for (const building of baseData.buildings) {
                    const x = building.position.x * GRID + GRID / 2;
                    const y = building.position.y * GRID + GRID / 2;
                    const level = Math.max(0, building.building_level - 1);

                    switch (building.building_type) {
                        case "Wall":
                            game.addWall(level, x, y);
                            break;
                        case "Cannon":
                            game.addCannon(level, x, y);
                            break;
                        case "Tower":
                            game.addTower(level, x, y);
                            break;
                        case "TownHall":
                            game.addTownHall(x, y);
                            break;
                        default:
                            game.addStructure(level, x, y);
                    }
                }

                const initialSnapshot = game.snapshot();
                initialObjectiveHealthRef.current = getObjectiveHealth(
                    initialSnapshot.defenses,
                    true
                );
                setStats(initialSnapshot.stats);
                setPhase("ready");

                function loop(time: number) {
                    if (!active) return;

                    const game = gameRef.current;
                    const context = ctxRef.current;

                    if (!game || !context) {
                        animationId = requestAnimationFrame(loop);
                        return;
                    }

                    const delta = previousTime
                        ? Math.min((time - previousTime) / 1000, 0.05)
                        : 0;
                    previousTime = time;

                    if (startedRef.current && !endedRef.current) {
                        game.update(delta);
                    }

                    const snapshot = game.snapshot();

                    occupiedRef.current = new Set(
                        snapshot.defenses.map(
                            (unit) =>
                                `${Math.floor(unit.x / GRID)},${Math.floor(
                                    unit.y / GRID
                                )}`
                        )
                    );

                    drawBattle(
                        context,
                        snapshot,
                        endedRef.current ? null : hoverRef.current,
                        occupiedRef.current
                    );

                    const remainingObjectiveHealth = getObjectiveHealth(
                        snapshot.defenses
                    );
                    const currentObjectiveDestruction =
                        getObjectiveDestruction(
                            remainingObjectiveHealth,
                            initialObjectiveHealthRef.current
                        );

                    if (!endedRef.current && frame % 6 === 0) {
                        setStats(snapshot.stats);
                        setObjectiveDestruction(currentObjectiveDestruction);
                    }
                    frame++;

                    if (startedRef.current && !endedRef.current) {
                        const outOfTroops = TROOP_ORDER.every(
                            (type) => countsRef.current[type] <= 0
                        );
                        const allObjectivesDown =
                            initialObjectiveHealthRef.current > 0 &&
                            remainingObjectiveHealth <= 0;

                        if (
                            allObjectivesDown ||
                            (outOfTroops &&
                                snapshot.stats.attackerCount === 0)
                        ) {
                            finishBattle(
                                snapshot.stats,
                                currentObjectiveDestruction
                            );
                        }
                    }

                    animationId = requestAnimationFrame(loop);
                }

                animationId = requestAnimationFrame(loop);
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load the battle"
                    );
                    setPhase("ended");
                }
            }
        }

        void initialize();

        return () => {
            active = false;
            cancelAnimationFrame(animationId);
            gameRef.current?.delete?.();
            gameRef.current = null;
            ctxRef.current = null;
        };
    }, [finishBattle]);

    const destruction = getDestruction(stats);
    const starsPreview = stats
        ? getStars(objectiveDestruction, stats.townHallAlive)
        : 0;
    const totalTroops = troops.reduce(
        (sum, troop) => sum + troop.count,
        0
    );

    function canvasCell(event: ReactPointerEvent<HTMLCanvasElement>) {
        const canvas = canvasRef.current;
        if (!canvas) return null;

        const rect = canvas.getBoundingClientRect();
        const x = Math.floor(
            ((event.clientX - rect.left) / rect.width) * COLS
        );
        const y = Math.floor(
            ((event.clientY - rect.top) / rect.height) * ROWS
        );

        if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;

        return { x, y };
    }

    function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
        hoverRef.current = canvasCell(event);
    }

    function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
        if (event.button !== 0) return;
        if (phase !== "ready" && phase !== "battle") return;

        const cell = canvasCell(event);
        if (!cell) return;

        deployAt(cell.x, cell.y);
    }

    function deployAt(x: number, y: number) {
        if (endedRef.current) return;

        const game = gameRef.current;
        if (!game) return;
        if (occupiedRef.current.has(`${x},${y}`)) return;

        const type = selectedTroop;
        if (countsRef.current[type] <= 0) return;

        countsRef.current[type] -= 1;
        usedRef.current[type] = (usedRef.current[type] ?? 0) + 1;

        setTroops((current) =>
            current.map((troop) =>
                troop.type === type
                    ? { ...troop, count: troop.count - 1 }
                    : troop
            )
        );

        const slot = deploySlotRef.current++;
        const angle = (slot % 6) * (Math.PI / 3);
        const offset = slot === 0 ? 0 : 7;
        const px = x * GRID + GRID / 2 + Math.cos(angle) * offset;
        const py = y * GRID + GRID / 2 + Math.sin(angle) * offset;

        spawnTroop(game, type, px, py);

        if (!startedRef.current) {
            startedRef.current = true;
            setPhase("battle");
        }

        if (countsRef.current[type] <= 0) {
            const next = TROOP_ORDER.find(
                (troopType) => countsRef.current[troopType] > 0
            );
            if (next) setSelectedTroop(next);
        }
    }

    function handleEndBattle() {
        const game = gameRef.current;
        if (!game || phase !== "battle" || endedRef.current) return;

        const snapshot = game.snapshot();
        const objectiveDestruction = getObjectiveDestruction(
            getObjectiveHealth(snapshot.defenses),
            initialObjectiveHealthRef.current
        );

        finishBattle(snapshot.stats, objectiveDestruction);
    }

    return (
        <main className="td-page">
            <div className="td-wrap td-wrap-wide">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">
                            {" Raid Command"}
                        </p>
                        <h1 className="td-title">Attack</h1>
                        <p className="td-subtitle">
                            Deploy your troops, break the enemy defenses, and
                            claim whatever loot you can.
                        </p>
                    </div>

                    <div className="td-hud">
                        {base && (
                            <span className="td-stat">
                                Target <b>{base.opponent}</b>
                            </span>
                        )}

                        {base && (
                            <span className="td-stat td-stat-gold">
                                Loot Gold <b>{base.gold}</b>
                            </span>
                        )}

                        {base && (
                            <span className="td-stat td-stat-elixir">
                                Loot Elixir <b>{base.elixir}</b>
                            </span>
                        )}
                    </div>
                </header>

                {error && (
                    <div className="td-alert td-alert-error">{error}</div>
                )}

                {result && (
                    <div className="td-alert td-alert-success">
                        Battle submitted. Loot secured: {result.loot.gold} gold
                        and {result.loot.elixir} elixir.
                    </div>
                )}

                <div className="td-base-grid">
                    <section className="td-board">
                        <div className="td-toolbar">
                            <span className="td-stat">
                                Destroyed{" "}
                                <b>{Math.round(destruction * 100)}%</b>
                            </span>

                            <span className="td-stat">
                                Defenses{" "}
                                <b>{stats?.aliveDefenseCount ?? 0}</b>
                            </span>

                            <span className="td-stat">
                                Troops <b>{stats?.attackerCount ?? 0}</b>
                            </span>

                            <button
                                type="button"
                                onClick={handleEndBattle}
                                disabled={phase !== "battle"}
                                className="td-btn td-btn-primary"
                            >
                                End Battle
                            </button>
                        </div>

                        {phase === "loading" && (
                            <p className="td-busy">Loading enemy base...</p>
                        )}

                        <div className="td-board-scroll">
                            <canvas
                                ref={canvasRef}
                                width={WIDTH}
                                height={HEIGHT}
                                className="td-battle-canvas"
                                onPointerDown={handlePointerDown}
                                onPointerMove={handlePointerMove}
                                onPointerLeave={() => {
                                    hoverRef.current = null;
                                }}
                            />
                        </div>

                        <p className="td-note">
                            Click an empty cell to deploy the selected troop.
                            The battle starts with your first deployment.
                        </p>
                    </section>

                    <aside className="td-side">
                        <section className="td-panel td-panel-pad">
                            <h2 className="td-panel-title">Deploy Troops</h2>

                            <div className="td-troop-grid">
                                {troops.map((troop) => (
                                    <button
                                        key={troop.type}
                                        type="button"
                                        disabled={
                                            troop.count <= 0 ||
                                            phase === "ending" ||
                                            phase === "ended"
                                        }
                                        onClick={() =>
                                            setSelectedTroop(troop.type)
                                        }
                                        className={`td-troop-btn${
                                            selectedTroop === troop.type
                                                ? " td-troop-btn-active"
                                                : ""
                                        }`}
                                    >
                                        <span>
                                            {troop.type}
                                            <small className="td-troop-reach">
                                                {troop.type === "Balloon"
                                                    ? "Air · attacks ground"
                                                    : "Ground"}
                                            </small>
                                        </span>
                                        <b>{troop.count}</b>
                                    </button>
                                ))}
                            </div>

                            <p className="td-note td-note-inline">
                                Balloons fly over ground defenses and attack
                                buildings. Towers can target them; cannons
                                cannot.
                            </p>

                            {phase === "ready" && totalTroops > 0 && (
                                <p className="td-note td-note-inline">
                                    Select a troop and click an empty cell to
                                    begin the battle.
                                </p>
                            )}

                            {phase === "ready" && totalTroops === 0 && (
                                <p className="td-note td-note-inline">
                                    You have no troops available for this
                                    attack.
                                </p>
                            )}

                            {phase === "battle" && (
                                <p className="td-note td-note-inline">
                                    Click an empty cell to deploy a{" "}
                                    {selectedTroop}.
                                </p>
                            )}

                            {phase === "ending" && (
                                <p className="td-busy">Submitting battle...</p>
                            )}

                            {phase === "ended" && outcome && (
                                <div>
                                    <div className="td-stars td-outcome-stars">
                                        {"★".repeat(outcome.stars)}
                                        {"☆".repeat(3 - outcome.stars)}
                                    </div>

                                    <p className="td-muted">
                                        Loot secured:{" "}
                                        {result?.loot.gold ?? outcome.gold} gold,{" "}
                                        {result?.loot.elixir ?? outcome.elixir}{" "}
                                        elixir.
                                    </p>

                                    {result ? (
                                        <p className="td-muted">
                                            Balance: {result.gold} gold,{" "}
                                            {result.elixir} elixir,{" "}
                                            {result.trophies} trophies.
                                        </p>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const payload = payloadRef.current;
                                                if (payload) {
                                                    void submitResult(payload);
                                                }
                                            }}
                                            className="td-btn td-btn-primary td-btn-sm"
                                        >
                                            Retry submission
                                        </button>
                                    )}

                                    <div className="td-detail-actions">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                window.location.reload()
                                            }
                                            className="td-btn td-btn-ghost td-btn-sm"
                                        >
                                            Find another target
                                        </button>
                                    </div>
                                </div>
                            )}
                        </section>

                        {phase === "ended" && !outcome && (
                            <section className="td-panel td-panel-pad">
                                <h2 className="td-panel-title">
                                    Battle unavailable
                                </h2>
                                <p className="td-muted">
                                    The battle could not be loaded. Reload the
                                    page to try another target.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => window.location.reload()}
                                    className="td-btn td-btn-ghost td-btn-sm"
                                >
                                    Reload
                                </button>
                            </section>
                        )}

                        <section className="td-panel td-panel-pad">
                            <h2 className="td-panel-title">Battle Status</h2>

                            <dl className="td-summary">
                                <div className="td-summary-row">
                                    <dt>Town Hall</dt>
                                    <dd className="td-summary-value">
                                        {stats
                                            ? stats.townHallAlive
                                                ? "Standing"
                                                : "Destroyed"
                                            : "-"}
                                    </dd>
                                </div>

                                <div className="td-summary-row">
                                    <dt>Destroyed</dt>
                                    <dd className="td-summary-value">
                                        {Math.round(destruction * 100)}%
                                    </dd>
                                </div>

                                <div className="td-summary-row">
                                    <dt>Stars</dt>
                                    <dd className="td-summary-value td-stars">
                                        {starsPreview > 0
                                            ? "★".repeat(starsPreview)
                                            : "—"}
                                    </dd>
                                </div>

                                <div className="td-summary-row">
                                    <dt>Defenses left</dt>
                                    <dd className="td-summary-value">
                                        {stats?.aliveDefenseCount ?? 0}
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
