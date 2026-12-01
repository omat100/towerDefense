"use client";
import { useState } from "react";
import Image from "next/image";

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
    <div className="auth-container">
        <div className="auth-image">
            <Image
                src="/static/Register.jpg"
                alt="WarFront"
                fill
                sizes="50vw"
                quality={100}
                className="auth-background"
            />
        </div>

        <div className="auth-right">
            <form onSubmit={handleLogin} className="login-form">

                <div className="login-heading">
                    <h3>Tower Defense</h3>
                    <p>Welcome back, Commander.</p>
                </div>

                <div className="form-group">
                    <label>Username</label>
                    <input
                        name="username"
                        type="text"
                        placeholder="Enter your username"
                    />
                </div>

                <div className="form-group">
                    <label>Password</label>
                    <input
                        name="password"
                        type="password"
                        placeholder="Enter your password"
                    />
                </div>

                <button type="submit" className="login-button">
                    Login
                </button>

                {error && <p className="login-error">{error}</p>}

            </form>
        </div>
    </div>
);
}