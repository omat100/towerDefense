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
                    `${item} purchased. It was placed at (0, 0) — open your base to move it.`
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
        <main className="min-h-screen bg-[#10131a] p-4 text-white sm:p-6">
            <div className="mx-auto max-w-6xl">
                <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Shop</h1>
                        <p className="text-sm text-gray-400">
                            Buy buildings, then place them in your base.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {typeof balances.gold === "number" && (
                            <span className="rounded-lg border border-[#303746] bg-[#191e29] px-3 py-2 text-sm text-gray-300">
                                Gold{" "}
                                <b className="text-[#facc15]">
                                    {balances.gold}
                                </b>
                            </span>
                        )}

                        {typeof balances.elixir === "number" && (
                            <span className="rounded-lg border border-[#303746] bg-[#191e29] px-3 py-2 text-sm text-gray-300">
                                Elixir{" "}
                                <b className="text-[#a78bfa]">
                                    {balances.elixir}
                                </b>
                            </span>
                        )}

                        <Link
                            href="/base"
                            className="rounded-lg border border-[#303746] bg-[#191e29] px-4 py-2 text-sm font-semibold text-gray-200 transition hover:border-[#1c7c4f] hover:text-white"
                        >
                            Back to Base
                        </Link>
                    </div>
                </header>

                <div className="mb-5 rounded-xl border border-[#303746] bg-[#191e29] px-4 py-3 text-sm text-gray-400">
                    Purchased buildings are placed at{" "}
                    <span className="font-semibold text-gray-200">(0, 0)</span>{" "}
                    in your base. Open the base page to drag them into position.
                </div>

                {error && (
                    <div className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 flex flex-col gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300 sm:flex-row sm:items-center sm:justify-between">
                        <span>{success}</span>
                        <Link
                            href="/base"
                            className="w-fit rounded-lg bg-[#105233] px-3 py-1.5 font-semibold text-white transition hover:bg-[#1c7c4f]"
                        >
                            Go to Base
                        </Link>
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {[0, 1, 2].map((index) => (
                            <div
                                key={index}
                                className="h-64 animate-pulse rounded-xl border border-[#303746] bg-[#191e29]"
                            />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="rounded-xl border border-[#303746] bg-[#191e29] p-8 text-center">
                        <h2 className="text-lg font-semibold">
                            No shop items available
                        </h2>
                        <p className="mt-2 text-sm text-gray-400">
                            The shop has not been stocked yet. Check back soon.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {items.map((item) => {
                            const meta = getBuildingMeta(item.item);
                            const isBuying = buying === item.item;

                            return (
                                <article
                                    key={item.item}
                                    className="flex flex-col rounded-xl border border-[#303746] bg-[#191e29] p-5"
                                >
                                    <div className="flex items-start gap-4">
                                        <div
                                            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg text-xl font-bold text-white"
                                            style={{
                                                backgroundColor: meta.color
                                            }}
                                        >
                                            {meta.letter}
                                        </div>

                                        <div>
                                            <h2 className="text-lg font-semibold">
                                                {meta.label}
                                            </h2>
                                            <p className="mt-1 text-sm text-gray-400">
                                                {meta.description}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-5 flex flex-wrap gap-2 text-sm">
                                        <span className="rounded-lg bg-[#10131a] px-3 py-1.5 text-gray-300">
                                            Gold{" "}
                                            <b className="text-[#facc15]">
                                                {item.gold}
                                            </b>
                                        </span>
                                        <span className="rounded-lg bg-[#10131a] px-3 py-1.5 text-gray-300">
                                            Elixir{" "}
                                            <b className="text-[#a78bfa]">
                                                {item.elixir}
                                            </b>
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={!item.can_buy || buying !== null}
                                        onClick={() => handleBuy(item.item)}
                                        className="mt-5 rounded-lg bg-[#105233] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1c7c4f] disabled:cursor-not-allowed disabled:opacity-40"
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
