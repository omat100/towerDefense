"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getBuildingMeta, type BuildingType } from "@/lib/buildings";
import { buyItem, getShopItems, type ShopItem } from "@/lib/services/shop";

export default function ShopPage() {
    const [items, setItems] = useState<ShopItem[]>([]);
    const [balances, setBalances] = useState<{
        gold?: number;
        elixir?: number;
    }>({});
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState<BuildingType | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        async function loadShop() {
            try {
                const token = localStorage.getItem("token");
                if (!token) throw new Error("Please log in first.");

                const data = await getShopItems(token);

                if (!active) return;

                setItems(data.items ?? []);
                setBalances({ gold: data.gold, elixir: data.elixir });
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load the shop"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadShop();

        return () => {
            active = false;
        };
    }, []);

    async function handleBuy(item: BuildingType) {
        if (buying) return;

        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in first.");
            return;
        }

        setBuying(item);
        setError("");
        setSuccess("");

        try {
            const result = await buyItem(token, item);

            setSuccess(
                result.message ??
                    `${item} purchased. It was placed at the first free cell — open your base to move it.`
            );

            try {
                const data = await getShopItems(token);
                setItems(data.items ?? []);
                setBalances({ gold: data.gold, elixir: data.elixir });
            } catch {
                // The purchase succeeded; a failed refresh should not hide it.
            }
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Purchase failed"
            );
        } finally {
            setBuying(null);
        }
    }

    return (
        <main className="td-page">
            <div className="td-wrap">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">
                            {"// Forward Operating Base"}
                        </p>
                        <h1 className="td-title">Requisitions</h1>
                        <p className="td-subtitle">
                            Buy buildings, then drag them into position in your
                            base.
                        </p>
                    </div>

                    <div className="td-hud">
                        {typeof balances.gold === "number" && (
                            <span className="td-stat td-stat-gold">
                                Gold <b>{balances.gold}</b>
                            </span>
                        )}

                        {typeof balances.elixir === "number" && (
                            <span className="td-stat td-stat-elixir">
                                Elixir <b>{balances.elixir}</b>
                            </span>
                        )}

                        <Link href="/base" className="td-btn td-btn-ghost">
                            Back to Base
                        </Link>
                    </div>
                </header>

                <div className="td-note">
                    New construction is auto-placed at the{" "}
                    <b>first free cell</b>. Open the base page to drag it into
                    position.
                </div>

                {error && (
                    <div className="td-alert td-alert-error">{error}</div>
                )}

                {success && (
                    <div className="td-alert td-alert-success td-alert-row">
                        <span>{success}</span>
                        <Link
                            href="/base"
                            className="td-btn td-btn-primary td-btn-sm"
                        >
                            Go to Base
                        </Link>
                    </div>
                )}

                {loading ? (
                    <div className="td-shop-grid">
                        {[0, 1, 2].map((index) => (
                            <div
                                key={index}
                                className="td-card td-skeleton"
                            />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="td-panel td-empty">
                        <h2 className="td-panel-title">
                            No shop items available
                        </h2>
                        <p className="td-muted">
                            The shop has not been stocked yet. Check back soon.
                        </p>
                    </div>
                ) : (
                    <div className="td-shop-grid">
                        {items.map((item) => {
                            const meta = getBuildingMeta(item.item);
                            const isBuying = buying === item.item;

                            return (
                                <article key={item.item} className="td-card">
                                    <div className="td-card-head">
                                        <div
                                            className="td-card-icon"
                                            style={{
                                                backgroundColor: meta.color
                                            }}
                                        >
                                            {meta.letter}
                                        </div>

                                        <div>
                                            <h2 className="td-card-name">
                                                {meta.label}
                                            </h2>
                                            <p className="td-card-desc">
                                                {meta.description}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="td-costs">
                                        <span className="td-cost td-cost-gold">
                                            Gold <b>{item.gold}</b>
                                        </span>
                                        <span className="td-cost td-cost-elixir">
                                            Elixir <b>{item.elixir}</b>
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={!item.can_buy || buying !== null}
                                        onClick={() => handleBuy(item.item)}
                                        className="td-btn td-btn-primary td-buy"
                                    >
                                        {isBuying
                                            ? "Buying..."
                                            : item.can_buy
                                              ? "Buy"
                                              : "Not enough resources"}
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}
