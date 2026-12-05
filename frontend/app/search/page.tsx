"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { searchUsers, type SearchUser } from "@/lib/services/profile";

export default function SearchPage() {
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState<SearchUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const runSearch = useCallback(async (search: string) => {
        const token = localStorage.getItem("token");
        if (!token) { setError("Please log in first."); setLoading(false); return; }
        setLoading(true);
        setError("");
        try {
            const result = await searchUsers(token, search);
            setUsers(result.users ?? []);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to search users");
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { void runSearch(""); }, [runSearch]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void runSearch(query.trim());
    }

    return <main className="td-page"><div className="td-wrap">
        <header className="td-header"><div className="td-header-main">
            <p className="td-kicker">{"// Commander Directory"}</p>
            <h1 className="td-title">Find Players</h1>
            <p className="td-subtitle">Search commanders by username and check their clan and trophy count.</p>
        </div></header>
        <form onSubmit={handleSubmit} className="td-search">
            <input className="td-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search usernames" aria-label="Search usernames" />
            <button className="td-btn td-btn-primary" type="submit" disabled={loading}>{loading ? "Searching..." : "Search"}</button>
        </form>
        {error && <div className="td-alert td-alert-error">{error}</div>}
        {loading ? <div className="td-panel td-panel-pad"><div className="td-skeleton td-skeleton-line" /></div> : users.length ? <section className="td-panel td-panel-pad td-user-search">
            <h2 className="td-panel-title">{query.trim() ? "Search results" : "Players"}</h2>
            <ul className="td-member-list">{users.map((user) => <li key={user.username} className="td-member">
                <div className="td-member-avatar">{user.username.slice(0, 2).toUpperCase()}</div>
                <div className="td-member-info"><p className="td-member-name">{user.username}</p><p className="td-member-role">{user.clan ?? "No clan"}</p></div>
                <p className="td-member-trophies">{user.trophies}<small>Trophies</small></p>
            </li>)}</ul>
        </section> : <div className="td-panel td-empty"><h2 className="td-panel-title">No players found</h2><p className="td-muted">Try another username.</p></div>}
    </div></main>;
}
