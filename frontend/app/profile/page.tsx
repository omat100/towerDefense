"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { getUser, getUserById, type UserProfile } from "@/lib/services/profile";

const PROFILE_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function initials(username?: string) {
    return username ? username.slice(0, 2).toUpperCase() : "?";
}

export default function Profile() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [ownProfile, setOwnProfile] = useState<UserProfile | null>(null);
    const [ownUsername, setOwnUsername] = useState("");
    const [isOwn, setIsOwn] = useState(true);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOwnProfile() {
            const token = localStorage.getItem("token");
            const username = localStorage.getItem("username");

            if (!token) {
                if (active) {
                    setError("Please log in first.");
                    setLoading(false);
                }
                return;
            }

            if (!username) {
                if (active) {
                    setError(
                        "Your username is missing from this session. Log out and sign back in to load your profile automatically."
                    );
                    setLoading(false);
                }
                return;
            }

            setOwnUsername(username);

            try {
                const data = await getUser(token, username);

                if (active) {
                    setProfile(data);
                    setOwnProfile(data);
                    setIsOwn(true);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load your profile"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadOwnProfile();

        return () => {
            active = false;
        };
    }, []);

    async function handleSearch(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in first.");
            return;
        }

        const searchTerm = query.trim();
        if (!searchTerm) {
            setError("Enter a username or profile ID to search.");
            return;
        }

        setSearching(true);
        setError("");

        try {
            const data = PROFILE_ID_PATTERN.test(searchTerm)
                ? await getUserById(token, searchTerm)
                : await getUser(token, searchTerm);
            setProfile(data);
            setIsOwn(
                (!!ownProfile?.user_id && data.user_id === ownProfile.user_id) ||
                (!!data.username && data.username.toLowerCase() === ownUsername.toLowerCase())
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to fetch profile"
            );
        } finally {
            setSearching(false);
        }
    }

    function showOwnProfile() {
        if (!ownProfile) return;

        setProfile(ownProfile);
        setIsOwn(true);
        setError("");
    }

    return (
        <main className="td-page">
            <div className="td-wrap">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">
                            {" Commander Dossier"}
                        </p>
                        <h1 className="td-title">Profile</h1>
                        <p className="td-subtitle">
                            Review your service record or search for another
                            commander.
                        </p>
                    </div>

                    <div className="td-hud">
                        <span className="td-stat">
                            Role <b>{profile?.role ?? "—"}</b>
                        </span>
                        <span className="td-stat">
                            Trophies <b>{profile?.trophies ?? 0}</b>
                        </span>
                    </div>
                </header>

                <form onSubmit={handleSearch} className="td-search">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by username or profile ID"
                        className="td-input"
                        aria-label="Search by username or profile ID"
                    />
                    <button
                        type="submit"
                        className="td-btn td-btn-primary"
                        disabled={searching}
                    >
                        {searching ? "Searching..." : "Search"}
                    </button>
                </form>

                {error && (
                    <div className="td-alert td-alert-error">{error}</div>
                )}

                {loading ? (
                    <div className="td-panel td-panel-pad">
                        <div className="td-skeleton td-skeleton-line" />
                        <div className="td-skeleton td-skeleton-line" />
                    </div>
                ) : profile ? (
                    <div className="td-profile-grid">
                        <section className="td-panel td-panel-pad td-profile-card">
                            <div className="td-profile-avatar">
                                {initials(profile.username)}
                            </div>

                            <div className="td-profile-identity">
                                <p className="td-profile-eyebrow">
                                    {isOwn
                                        ? "Your profile"
                                        : "Commander profile"}
                                </p>
                                <h2 className="td-profile-name">
                                    {profile.username ?? "Unknown commander"}
                                </h2>

                                <div className="td-badges">
                                    <span className="td-badge">
                                        {profile.role ?? "No role"}
                                    </span>
                                    <span className="td-badge td-badge-clan">
                                        {profile.clan ?? "No clan"}
                                    </span>
                                </div>
                            </div>

                            {!isOwn && ownProfile && (
                                <button
                                    type="button"
                                    onClick={showOwnProfile}
                                    className="td-btn td-btn-ghost td-btn-sm"
                                >
                                    My profile
                                </button>
                            )}
                        </section>

                        <section className="td-panel td-panel-pad">
                            <h2 className="td-panel-title">Service record</h2>

                            <dl className="td-summary">
                                <div className="td-summary-row">
                                    <dt>Username</dt>
                                    <dd className="td-summary-value">
                                        {profile.username ?? "—"}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>User ID</dt>
                                    <dd className="td-summary-value">
                                        {profile.user_id ?? "—"}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Clan</dt>
                                    <dd className="td-summary-value">
                                        {profile.clan ?? "No clan"}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Role</dt>
                                    <dd className="td-summary-value">
                                        {profile.role ?? "No role"}
                                    </dd>
                                </div>
                                <div className="td-summary-row">
                                    <dt>Trophies</dt>
                                    <dd className="td-summary-value">
                                        {profile.trophies ?? 0}
                                    </dd>
                                </div>
                            </dl>

                            <div className="td-profile-actions">
                                <Link
                                    href="/clans"
                                    className="td-btn td-btn-ghost td-btn-sm"
                                >
                                    Clan Hall
                                </Link>
                                {!isOwn && ownProfile && (
                                    <button
                                        type="button"
                                        onClick={showOwnProfile}
                                        className="td-btn td-btn-primary td-btn-sm"
                                    >
                                        Back to my profile
                                    </button>
                                )}
                            </div>
                        </section>
                    </div>
                ) : (
                    <div className="td-panel td-empty">
                        <h2 className="td-panel-title">No profile loaded</h2>
                        <p className="td-muted">
                            Search for a commander above to view their record.
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}
