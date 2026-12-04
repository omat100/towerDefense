"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { getUser, type UserProfile } from "@/lib/services/profile";
import {
    changeClanRole,
    createClan,
    getClanMembers,
    getJoinRequests,
    removeClanMember,
    requestJoinClan,
    reviewJoinRequest,
    searchClans,
    type ClanJoinRequestInfo,
    type ClanMember,
    type ClanSummary
} from "@/lib/services/clan";

const MANAGEMENT_ROLES = ["LEADER", "CO_LEADER", "COLEADER"];
const MODERATION_ROLES = [...MANAGEMENT_ROLES, "ELDER"];

function memberName(member: ClanMember) {
    return member.username ?? member.name ?? "Unknown";
}

function initials(name?: string | null) {
    return name ? name.slice(0, 2).toUpperCase() : "?";
}

async function fetchClanData(token: string, username: string) {
    const data = await getUser(token, username);

    if (!data.clan) {
        return {
            profile: data,
            members: [] as ClanMember[],
            membersError: "",
            requests: [] as ClanJoinRequestInfo[],
            requestsError: ""
        };
    }

    let members: ClanMember[] = [];
    let membersError = "";

    try {
        const memberData = await getClanMembers(token, data.clan);
        members = memberData.members ?? [];
    } catch (err) {
        membersError =
            err instanceof Error ? err.message : "Member roster unavailable";
    }

    let requests: ClanJoinRequestInfo[] = [];
    let requestsError = "";

    if (MANAGEMENT_ROLES.includes(data.role ?? "")) {
        try {
            const requestData = await getJoinRequests(token);
            requests = requestData.requests ?? [];
        } catch (err) {
            requestsError =
                err instanceof Error ? err.message : "Join requests unavailable";
        }
    }

    return {
        profile: data,
        members,
        membersError,
        requests,
        requestsError
    };
}

export default function Clan() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [members, setMembers] = useState<ClanMember[]>([]);
    const [membersError, setMembersError] = useState("");
    const [requests, setRequests] = useState<ClanJoinRequestInfo[]>([]);
    const [requestsError, setRequestsError] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [createName, setCreateName] = useState("");
    const [joinName, setJoinName] = useState("");
    const [clanQuery, setClanQuery] = useState("");
    const [clanResults, setClanResults] = useState<ClanSummary[]>([]);
    const [searchingClans, setSearchingClans] = useState(false);
    const [manageName, setManageName] = useState("");
    const [newRole, setNewRole] = useState<"MEMBER" | "ELDER" | "CO_LEADER">(
        "MEMBER"
    );

    const refreshClanData = useCallback(async () => {
        const token = localStorage.getItem("token");
        const username = localStorage.getItem("username");

        if (!token || !username) return;

        try {
            const result = await fetchClanData(token, username);
            setProfile(result.profile);
            setMembers(result.members);
            setMembersError(result.membersError);
            setRequests(result.requests);
            setRequestsError(result.requestsError);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to load clan"
            );
        }
    }, []);

    useEffect(() => {
        let active = true;

        async function loadClan() {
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
                        "Your username is missing from this session. Log out and sign back in to load your clan."
                    );
                    setLoading(false);
                }
                return;
            }

            try {
                const result = await fetchClanData(token, username);

                if (active) {
                    setProfile(result.profile);
                    setMembers(result.members);
                    setMembersError(result.membersError);
                    setRequests(result.requests);
                    setRequestsError(result.requestsError);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load clan"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadClan();

        return () => {
            active = false;
        };
    }, []);

    const performAction = useCallback(
        async (
            action: (token: string) => Promise<unknown>,
            message: string
        ) => {
            const token = localStorage.getItem("token");
            if (!token) {
                setError("Please log in first.");
                return false;
            }
            if (busy) return false;

            setBusy(true);
            setError("");
            setNotice("");

            try {
                await action(token);
                setNotice(message);
                await refreshClanData();
                return true;
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Action failed"
                );
                return false;
            } finally {
                setBusy(false);
            }
        },
        [busy, refreshClanData]
    );

    async function handleCreate(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const name = createName.trim();
        if (!name) {
            setError("Enter a clan name.");
            return;
        }

        const done = await performAction(
            (token) => createClan(token, name),
            "Clan created."
        );
        if (done) setCreateName("");
    }

    async function handleJoin(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const name = joinName.trim();
        if (!name) {
            setError("Enter a clan name.");
            return;
        }

        const done = await performAction(
            (token) => requestJoinClan(token, name),
            "Join request sent."
        );
        if (done) setJoinName("");
    }

    async function handleReview(
        username: string,
        status: "APPROVED" | "REJECTED"
    ) {
        if (!username) {
            setError("This request has no username.");
            return;
        }

        await performAction(
            (token) => reviewJoinRequest(token, username, status),
            `${username}'s request was ${status.toLowerCase()}.`
        );
    }

    async function handleSearchClans(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in first.");
            return;
        }

        setSearchingClans(true);
        setError("");

        try {
            const data = await searchClans(token, clanQuery.trim());
            setClanResults(data.clans ?? []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Clan search failed"
            );
        } finally {
            setSearchingClans(false);
        }
    }

    async function handleChangeRole() {
        const username = manageName.trim();
        if (!username) {
            setError("Enter a member username.");
            return;
        }

        const done = await performAction(
            (token) => changeClanRole(token, username, newRole),
            `${username} is now ${newRole}.`
        );
        if (done) setManageName("");
    }

    async function handleRemove() {
        const username = manageName.trim();
        if (!username) {
            setError("Enter a member username.");
            return;
        }
        if (!window.confirm(`Remove ${username} from the clan?`)) return;

        const done = await performAction(
            (token) => removeClanMember(token, username),
            `${username} was removed.`
        );
        if (done) setManageName("");
    }

    const role = profile?.role ?? "";
    const canReview = MANAGEMENT_ROLES.includes(role);
    const canModerate = MODERATION_ROLES.includes(role);
    const canChangeRole = MANAGEMENT_ROLES.includes(role);

    return (
        <main className="td-page">
            <div className="td-wrap">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">
                            {"// Clan Operations"}
                        </p>
                        <h1 className="td-title">Clan Hall</h1>
                        <p className="td-subtitle">
                            Found a clan, request membership, or manage your
                            current roster.
                        </p>
                    </div>

                    <div className="td-hud">
                        <span className="td-stat">
                            Role <b>{profile?.role ?? "—"}</b>
                        </span>
                        <span className="td-stat">
                            Members <b>{members.length || "—"}</b>
                        </span>
                        <Link
                            href="/profile"
                            className="td-btn td-btn-ghost"
                        >
                            My Profile
                        </Link>
                    </div>
                </header>

                {error && (
                    <div className="td-alert td-alert-error">{error}</div>
                )}

                {notice && (
                    <div className="td-alert td-alert-success">{notice}</div>
                )}

                {loading ? (
                    <div className="td-panel td-panel-pad">
                        <div className="td-skeleton td-skeleton-line" />
                        <div className="td-skeleton td-skeleton-line" />
                    </div>
                ) : !profile ? (
                    <div className="td-panel td-empty">
                        <h2 className="td-panel-title">Clan unavailable</h2>
                        <p className="td-muted">
                            Log in again to load your clan information.
                        </p>
                    </div>
                ) : !profile.clan ? (
                    <div className="td-clan-grid">
                        <section className="td-panel td-panel-pad">
                            <h2 className="td-panel-title">Found a clan</h2>
                            <p className="td-clan-copy">
                                Create your own clan and become its leader.
                                Clan names must be unique.
                            </p>

                            <form onSubmit={handleCreate} className="td-form">
                                <label
                                    className="td-label"
                                    htmlFor="clan-name"
                                >
                                    Clan name
                                </label>
                                <input
                                    id="clan-name"
                                    className="td-input"
                                    type="text"
                                    value={createName}
                                    onChange={(e) =>
                                        setCreateName(e.target.value)
                                    }
                                    placeholder="Enter a clan name"
                                    maxLength={50}
                                />
                                <button
                                    type="submit"
                                    className="td-btn td-btn-primary"
                                    disabled={busy}
                                >
                                    {busy ? "Working..." : "Create Clan"}
                                </button>
                            </form>
                        </section>

                        <section className="td-panel td-panel-pad">
                            <h2 className="td-panel-title">
                                Request to join
                            </h2>
                            <p className="td-clan-copy">
                                Search for a clan, then send a request to the
                                one you want to join. Its leadership will
                                review your request.
                            </p>

                            <form
                                onSubmit={handleSearchClans}
                                className="td-form"
                            >
                                <label
                                    className="td-label"
                                    htmlFor="clan-search"
                                >
                                    Search clans
                                </label>
                                <div className="td-inline-form">
                                    <input
                                        id="clan-search"
                                        className="td-input"
                                        type="text"
                                        value={clanQuery}
                                        onChange={(e) =>
                                            setClanQuery(e.target.value)
                                        }
                                        placeholder="Clan name (blank lists all)"
                                    />
                                    <button
                                        type="submit"
                                        className="td-btn td-btn-primary td-btn-sm"
                                        disabled={searchingClans}
                                    >
                                        {searchingClans
                                            ? "Searching..."
                                            : "Search"}
                                    </button>
                                </div>
                            </form>

                            {clanResults.length > 0 && (
                                <ul className="td-clan-results">
                                    {clanResults.map((result) => (
                                        <li key={result.clan_id ?? result.clan_name}>
                                            <button
                                                type="button"
                                                className="td-clan-result"
                                                onClick={() =>
                                                    setJoinName(
                                                        result.clan_name ?? ""
                                                    )
                                                }
                                            >
                                                <span className="td-member-name">
                                                    {result.clan_name}
                                                </span>
                                                <span className="td-member-role">
                                                    {result.clan_member_count ??
                                                        0}{" "}
                                                    members
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <form
                                onSubmit={handleJoin}
                                className="td-form td-form-spaced"
                            >
                                <label
                                    className="td-label"
                                    htmlFor="join-clan"
                                >
                                    Clan name
                                </label>
                                <input
                                    id="join-clan"
                                    className="td-input"
                                    type="text"
                                    value={joinName}
                                    onChange={(e) =>
                                        setJoinName(e.target.value)
                                    }
                                    placeholder="Enter the clan name"
                                    maxLength={50}
                                />
                                <button
                                    type="submit"
                                    className="td-btn td-btn-ghost"
                                    disabled={busy}
                                >
                                    {busy ? "Working..." : "Send Request"}
                                </button>
                            </form>
                        </section>
                    </div>
                ) : (
                    <>
                        <section className="td-panel td-panel-pad td-clan-banner">
                            <div className="td-clan-crest">
                                {initials(profile.clan)}
                            </div>

                            <div className="td-clan-identity">
                                <p className="td-profile-eyebrow">Clan</p>
                                <h2 className="td-profile-name">
                                    {profile.clan}
                                </h2>
                                <div className="td-badges">
                                    <span className="td-badge">
                                        {profile.role ?? "MEMBER"}
                                    </span>
                                    <span className="td-badge td-badge-clan">
                                        {members.length || "—"} members
                                    </span>
                                </div>
                            </div>

                            <Link
                                href="/profile"
                                className="td-btn td-btn-ghost td-btn-sm"
                            >
                                View Profile
                            </Link>
                        </section>

                        <div className="td-clan-grid">
                            <section className="td-panel td-panel-pad">
                                <h2 className="td-panel-title">Roster</h2>

                                {membersError ? (
                                    <div className="td-clan-empty">
                                        <p className="td-muted">
                                            The member roster could not be
                                            loaded.
                                        </p>
                                        <p className="td-clan-small">
                                            {membersError}
                                        </p>
                                    </div>
                                ) : members.length === 0 ? (
                                    <p className="td-muted">
                                        No members are listed yet.
                                    </p>
                                ) : (
                                    <ul className="td-member-list">
                                        {members.map((member, index) => {
                                            const name = memberName(member);

                                            return (
                                                <li
                                                    key={`${name}-${index}`}
                                                    className="td-member"
                                                >
                                                    <span className="td-member-avatar">
                                                        {initials(name)}
                                                    </span>

                                                    <div className="td-member-info">
                                                        <p className="td-member-name">
                                                            {name}
                                                            {name ===
                                                                profile.username && (
                                                                <span className="td-tag">
                                                                    You
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="td-member-role">
                                                            {member.role ??
                                                                "MEMBER"}
                                                        </p>
                                                    </div>

                                                    <span className="td-member-trophies">
                                                        {member.trophies ?? 0}
                                                        <small>trophies</small>
                                                    </span>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </section>

                            <section className="td-panel td-panel-pad">
                                <h2 className="td-panel-title">
                                    Command actions
                                </h2>

                                {!canModerate ? (
                                    <p className="td-muted">
                                        Only clan leadership can manage
                                        members. Your current role is{" "}
                                        {profile.role ?? "MEMBER"}.
                                    </p>
                                ) : (
                                    <>
                                        {canReview && (
                                            <div className="td-requests">
                                                <p className="td-label">
                                                    Pending requests
                                                </p>

                                                {requestsError ? (
                                                    <p className="td-clan-small">
                                                        {requestsError}
                                                    </p>
                                                ) : requests.length ===
                                                  0 ? (
                                                    <p className="td-muted">
                                                        No pending join
                                                        requests.
                                                    </p>
                                                ) : (
                                                    <ul className="td-request-list">
                                                        {requests.map(
                                                            (request) => (
                                                                <li
                                                                    key={
                                                                        request.request_id ??
                                                                        request.username
                                                                    }
                                                                    className="td-request"
                                                                >
                                                                    <div className="td-member-info">
                                                                        <p className="td-member-name">
                                                                            {
                                                                                request.username
                                                                            }
                                                                        </p>
                                                                        <p className="td-member-role">
                                                                            {request.trophies ??
                                                                                0}{" "}
                                                                            trophies
                                                                        </p>
                                                                    </div>

                                                                    <div className="td-action-row">
                                                                        <button
                                                                            type="button"
                                                                            className="td-btn td-btn-primary td-btn-sm"
                                                                            disabled={
                                                                                busy
                                                                            }
                                                                            onClick={() =>
                                                                                void handleReview(
                                                                                    request.username ??
                                                                                        "",
                                                                                    "APPROVED"
                                                                                )
                                                                            }
                                                                        >
                                                                            Approve
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            className="td-btn td-btn-ghost td-btn-sm"
                                                                            disabled={
                                                                                busy
                                                                            }
                                                                            onClick={() =>
                                                                                void handleReview(
                                                                                    request.username ??
                                                                                        "",
                                                                                    "REJECTED"
                                                                                )
                                                                            }
                                                                        >
                                                                            Reject
                                                                        </button>
                                                                    </div>
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                )}
                                            </div>
                                        )}

                                        <form className="td-form td-form-spaced">
                                            <label
                                                className="td-label"
                                                htmlFor="manage-name"
                                            >
                                                Member
                                            </label>
                                            <input
                                                id="manage-name"
                                                className="td-input"
                                                type="text"
                                                value={manageName}
                                                onChange={(e) =>
                                                    setManageName(
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Username"
                                            />

                                            {canChangeRole && (
                                                <>
                                                    <label
                                                        className="td-label"
                                                        htmlFor="member-role"
                                                    >
                                                        New role
                                                    </label>
                                                    <select
                                                        id="member-role"
                                                        className="td-select td-select-full"
                                                        value={newRole}
                                                        onChange={(e) =>
                                                            setNewRole(
                                                                e.target
                                                                    .value as
                                                                    | "MEMBER"
                                                                    | "ELDER"
                                                                    | "CO_LEADER"
                                                            )
                                                        }
                                                    >
                                                        <option value="MEMBER">
                                                            Member
                                                        </option>
                                                        <option value="ELDER">
                                                            Elder
                                                        </option>
                                                        <option value="CO_LEADER">
                                                            Co-Leader
                                                        </option>
                                                    </select>
                                                </>
                                            )}

                                            <div className="td-action-row">
                                                {canChangeRole && (
                                                    <button
                                                        type="button"
                                                        className="td-btn td-btn-primary td-btn-sm"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            void handleChangeRole()
                                                        }
                                                    >
                                                        Change Role
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    className="td-btn td-btn-ghost td-btn-sm"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        void handleRemove()
                                                    }
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </form>
                                    </>
                                )}
                            </section>
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}
