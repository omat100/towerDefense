"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSelfBase } from "@/lib/services/base";
import type { AttackTroop, TroopType } from "@/lib/services/attack";
import { getTrainingRoster, trainTroops } from "@/lib/services/training";

const TROOP_DATA: Record<TroopType, { gold: number; elixir: number; description: string }> = {
    Soldier: { gold: 40, elixir: 20, description: "A fast, dependable ground unit." },
    Tank: { gold: 50, elixir: 40, description: "A durable frontline unit." },
    Balloon: { gold: 40, elixir: 80, description: "An aerial unit built to pressure defenses." }
};
const TROOP_TYPES: TroopType[] = ["Soldier", "Tank", "Balloon"];

export default function TrainingPage() {
    const [troops, setTroops] = useState<AttackTroop[]>([]);
    const [balances, setBalances] = useState({ gold: 0, elixir: 0 });
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [training, setTraining] = useState<TroopType | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;
        async function load() {
            try {
                const token = localStorage.getItem("token");
                if (!token) throw new Error("Please log in first.");
                const [roster, base] = await Promise.all([getTrainingRoster(token), getSelfBase(token)]);
                if (active) {
                    setTroops(roster);
                    setBalances({ gold: base.gold ?? 0, elixir: base.elixir ?? 0 });
                }
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : "Failed to load training camp");
            } finally {
                if (active) setLoading(false);
            }
        }
        void load();
        return () => { active = false; };
    }, []);

    async function handleTrain(type: TroopType) {
        const token = localStorage.getItem("token");
        if (!token || training) return;
        setTraining(type);
        setError("");
        setSuccess("");
        try {
            const result = await trainTroops(token, type, quantity);
            setBalances({ gold: result.gold, elixir: result.elixir });
            setTroops((current) => current.map((troop) => troop.type === type ? { ...troop, count: result.count } : troop));
            setSuccess(`${quantity} ${type}${quantity > 1 ? "s" : ""} added to your roster.`);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Training failed");
        } finally {
            setTraining(null);
        }
    }

    return (
        <main className="td-page">
            <div className="td-wrap">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">{"// Garrison Operations"}</p>
                        <h1 className="td-title">Training Camp</h1>
                        <p className="td-subtitle">Spend resources to reinforce your attack roster.</p>
                    </div>
                    <div className="td-hud">
                        <span className="td-stat td-stat-gold">Gold <b>{balances.gold}</b></span>
                        <span className="td-stat td-stat-elixir">Elixir <b>{balances.elixir}</b></span>
                        <Link href="/attack" className="td-btn td-btn-ghost">Prepare Attack</Link>
                    </div>
                </header>

                <div className="td-note">Select a unit and quantity. Training costs are charged to your available gold and elixir.</div>
                {error && <div className="td-alert td-alert-error">{error}</div>}
                {success && <div className="td-alert td-alert-success">{success}</div>}
                <div className="td-training-quantity">
                    <label className="td-label" htmlFor="training-quantity">Units to train</label>
                    <input id="training-quantity" className="td-input" type="number" min={1} max={99} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(99, Number(event.target.value) || 1)))} />
                </div>

                {loading ? <div className="td-panel td-panel-pad"><div className="td-skeleton td-skeleton-line" /></div> : (
                    <div className="td-shop-grid">
                        {TROOP_TYPES.map((type) => {
                            const data = TROOP_DATA[type];
                            const count = troops.find((troop) => troop.type === type)?.count ?? 0;
                            const canAfford = balances.gold >= data.gold * quantity && balances.elixir >= data.elixir * quantity;
                            return <article key={type} className="td-card">
                                <div className="td-card-head">
                                    <div className="td-card-icon td-troop-icon">{type.slice(0, 1)}</div>
                                    <div><h2 className="td-card-name">{type}</h2><p className="td-card-desc">{data.description}</p></div>
                                </div>
                                <p className="td-troop-count">In roster <b>{count}</b></p>
                                <div className="td-costs">
                                    <span className="td-cost td-cost-gold">Gold <b>{data.gold * quantity}</b></span>
                                    <span className="td-cost td-cost-elixir">Elixir <b>{data.elixir * quantity}</b></span>
                                </div>
                                <button type="button" disabled={training !== null || !Number.isInteger(quantity) || quantity < 1 || !canAfford} onClick={() => void handleTrain(type)} className="td-btn td-btn-primary td-buy">
                                    {training === type ? "Training..." : canAfford ? `Train ${quantity}` : "Not enough resources"}
                                </button>
                            </article>;
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}
