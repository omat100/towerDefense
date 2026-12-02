"use client";
import LogoutButton from "@/components/LogoutButton";
import Navbar from "@/components/Navbar";
import { getUser } from "@/lib/services/profile";
import { log } from "console";
import { useState } from "react";

interface userProfile {
    user_id?: string;
    username?: string;
    clan?: string | null;
    role?: string | null;
    trophies?: number;
}

export default function Profile() {
    const [user, setUser] = useState<userProfile | null>(null);
    const [error, setError] = useState("");
    const [search, setSearch] = useState<Boolean>(false);
    async function loadUser(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const token = localStorage.getItem("token");

        const formData = new FormData(e.currentTarget);
        if (!token) return;
        const username = formData.get("search-bar") as string;
        try{
            const data = await getUser(token, username);
            setUser(data);
            console.log(search)
            setSearch(true);
            setError("");
        }
        catch(err) {
            setError(err instanceof Error ? err.message : "Failed to fetch data");
        }
    }
  return (
    <div>
        {/* <Navbar /> */}
        {/* <LogoutButton /> */}
      <form onSubmit={loadUser} className="search-bar-player">
        <input name="search-bar" type=""/>
        <button type="submit">search</button>
      </form>
    {user ? (
        <div>
            <h3>Username: {user.username}</h3>
            <p>User ID: {user.user_id}</p>
            <p>Clan: {user.clan ?? "No clan"}</p>
            <p>Role: {user.role ?? "No role"}</p>
            <p>Trophies: {user.trophies}</p>
        </div>
    ): (
        <div>
            {search && (
                <h3>no such user found</h3>
            )}
        </div>
    )}
    </div>
  );
}
