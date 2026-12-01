"use client";
import { useState } from "react";

import { login } from "@/lib/services/auth";

export default function Auth() {
    const [error, setError] = useState("");

    async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        const data = {
            username: formData.get("username"),
            password: formData.get("password")
        };

        try {
            await login(data);
            setError("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
        }
    }

    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <h1><b>Tower Defense</b></h1>
            <form onSubmit={handleLogin}>
                <h3>Username:</h3>
                <input name="username" type="text" />
                <h3>Password:</h3>
                <input name="password" type="password" />
                <button type="submit">Login</button>
                {error && <p>{error}</p>}
            </form>
        </div>
    );
}