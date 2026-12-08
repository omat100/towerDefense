"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { login, register } from "@/lib/services/auth";

const loginSlides = [
    "/static/Register.jpg",
    "/static/battle-cat.jpg",
    "/static/battlefield-trench.jpg",
    "/static/battlefield-paratroopers.jpg",
    "/static/battlefield-soldier.jpg",
];

export default function Auth() {
    const [error, setError] = useState("");
    const [showRegister, setShowRegister] = useState(false);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [loginProgress, setLoginProgress] = useState(0);
    const [slideOrder, setSlideOrder] = useState(() =>
        loginSlides.map((_, index) => index)
    );
    const [activeSlide, setActiveSlide] = useState(0);
    const loginPendingRef = useRef(false);
    const router = useRouter()

    useEffect(() => {
        if (showRegister) return;

        const randomizedOrder = loginSlides.map((_, index) => index);
        for (let index = randomizedOrder.length - 1; index > 0; index -= 1) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            [randomizedOrder[index], randomizedOrder[swapIndex]] = [
                randomizedOrder[swapIndex],
                randomizedOrder[index],
            ];
        }

        setSlideOrder(randomizedOrder);
        setActiveSlide(0);
        let currentSlide = 0;
        const slideshowTimer = window.setInterval(() => {
            currentSlide = (currentSlide + 1) % randomizedOrder.length;
            setActiveSlide(currentSlide);
        }, 5000);

        return () => window.clearInterval(slideshowTimer);
    }, [showRegister]);

    useEffect(() => {
        if (!isLoggingIn) return;

        const progressTimer = window.setInterval(() => {
            setLoginProgress((progress) => {
                if (progress >= 98) {
                    window.clearInterval(progressTimer);
                    return 99;
                }

                return progress + 1;
            });
        }, 20);

        return () => window.clearInterval(progressTimer);
    }, [isLoggingIn]);

    async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (loginPendingRef.current) return;

        loginPendingRef.current = true;
        setIsLoggingIn(true);
        setError("");

        const formData = new FormData(e.currentTarget);

        const data = {
            username: formData.get("username"),
            password: formData.get("password")
        };
        
        try {
            await login(data);
            setError("");
            // console.log(localStorage.getItem("token"));
            router.replace("/base")
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
        } finally {
            loginPendingRef.current = false;
            setIsLoggingIn(false);
            setLoginProgress(0);
        }
    }
    
    async function handleRegister(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        
        const data = {
            username: formData.get("username"),
            email: formData.get("email"),
            password: formData.get("password")
        };

        try {
            await register(data);
            setError("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
        }
    }

    return (
        <div className="auth-container">

            {!showRegister ? (
                <>
                    {/* LEFT: Register image */}
                    <div className="auth-image">
                        {slideOrder.map((slideIndex, index) => (
                            <div
                                key={loginSlides[slideIndex]}
                                className={`auth-slide${index === activeSlide ? " is-active" : ""}`}
                            >
                                <Image
                                    src={loginSlides[slideIndex]}
                                    alt=""
                                    fill
                                    sizes="50vw"
                                    quality={100}
                                    loading="eager"
                                    className="auth-slide-fill"
                                />
                                <Image
                                    src={loginSlides[slideIndex]}
                                    alt=""
                                    fill
                                    sizes="50vw"
                                    quality={100}
                                    loading="eager"
                                    className="auth-slide-image"
                                />
                            </div>
                        ))}
                    </div>

                    {/* RIGHT: Login form */}
                    <div className="auth-right login-background">
                        <form onSubmit={handleLogin} className="login-form">

                            <div className="login-heading">
                                <h3>Tower Defense</h3>
                                <p>Welcome back, Commander</p>
                            </div>

                            <div className="form-group">
                                <label>Username</label>
                                <input
                                    name="username"
                                    type="text"
                                    placeholder="Enter your username"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    name="password"
                                    type="password"
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="login-button"
                                disabled={isLoggingIn}
                                aria-busy={isLoggingIn}
                            >
                                {isLoggingIn && (
                                    <span
                                        className="login-button-progress"
                                        style={{ width: `${loginProgress}%` }}
                                        aria-hidden="true"
                                    />
                                )}
                                <span className="login-button-label">
                                    {isLoggingIn
                                        ? `Logging in... ${loginProgress}%`
                                        : "Enter the Battlefield"}
                                </span>
                            </button>

                            <p className="register-link">
                                Don't have an account?{" "}
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowRegister(true);
                                    }}
                                >
                                    Register
                                </a>
                            </p>

                            {error && (
                                <p className="login-error">{error}</p>
                            )}

                        </form>
                    </div>
                </>
            ) : (
                <>
                    {/* LEFT: Register form */}
                    <div className="auth-right">
                        <form
                            className="register-form"
                            onSubmit={handleRegister}
                        >

                            <div className="login-heading">
                                <h3>Create Account</h3>
                                <p>Join the battlefield, Commander.</p>
                            </div>

                            <div className="form-group">
                                <label>Username</label>
                                <input
                                    name="username"
                                    type="text"
                                    placeholder="Enter your username"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    name="password"
                                    type="password"
                                    placeholder="Create a password"
                                    required
                                />
                            </div>

                            <button type="submit" className="login-button">
                                Register
                            </button>

                            <p className="register-link">
                                Already have an account?{" "}
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowRegister(false);
                                    }}
                                >
                                    Login
                                </a>
                            </p>

                        </form>
                    </div>

                    {/* RIGHT: WarFront image */}
                    <div className="auth-image">
                        <Image
                            src="/static/WarFront.jpg"
                            alt="Tower Defense commander artwork"
                            fill
                            sizes="50vw"
                            quality={100}
                            className="auth-background"
                        />
                    </div>
                </>
            )}

        </div>
    );
}
