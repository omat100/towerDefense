"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

type WinterThemeContextValue = {
    enabled: boolean;
    toggle: () => void;
};

const WinterThemeContext = createContext<WinterThemeContextValue | null>(null);
const WINTER_THEME_STORAGE_KEY = "tower-defense-winter-theme";

export function WinterThemeProvider({ children }: { children: ReactNode }) {
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        const savedPreference =
            window.localStorage.getItem(WINTER_THEME_STORAGE_KEY) === "on";
        setEnabled(savedPreference);
        document.documentElement.dataset.winterTheme = savedPreference
            ? "on"
            : "off";

        function syncPreference(event: StorageEvent) {
            if (event.key !== WINTER_THEME_STORAGE_KEY) return;

            const nextEnabled = event.newValue === "on";
            setEnabled(nextEnabled);
            document.documentElement.dataset.winterTheme = nextEnabled
                ? "on"
                : "off";
        }

        window.addEventListener("storage", syncPreference);
        return () => window.removeEventListener("storage", syncPreference);
    }, []);

    function toggle() {
        const next = !enabled;
        setEnabled(next);
        window.localStorage.setItem(
            WINTER_THEME_STORAGE_KEY,
            next ? "on" : "off"
        );
        document.documentElement.dataset.winterTheme = next ? "on" : "off";
    }

    return (
        <WinterThemeContext.Provider value={{ enabled, toggle }}>
            {children}
        </WinterThemeContext.Provider>
    );
}

export function useWinterTheme() {
    const context = useContext(WinterThemeContext);
    if (!context) {
        throw new Error("useWinterTheme must be used inside WinterThemeProvider");
    }
    return context;
}

export function WinterThemeToggle({ className = "" }: { className?: string }) {
    const { enabled, toggle } = useWinterTheme();

    return (
        <button
            type="button"
            className={`winter-toggle ${className}`.trim()}
            aria-pressed={enabled}
            onClick={toggle}
            title={enabled ? "Turn winter theme off" : "Turn winter theme on"}
        >
            <span className="winter-toggle-icon" aria-hidden="true">❄</span>
            <span>Winter {enabled ? "On" : "Off"}</span>
        </button>
    );
}

const flakes = Array.from({ length: 52 }, (_, index) => ({
    left: `${(index * 47 + 13) % 100}%`,
    delay: `${-((index * 7) % 29)}s`,
    duration: `${13 + ((index * 7) % 12)}s`,
    size: `${2 + ((index * 3) % 4)}px`,
    opacity: 0.24 + ((index * 13) % 31) / 100,
}));

const reindeer = Array.from({ length: 9 }, (_, index) => index);

export function WinterEffects() {
    const { enabled } = useWinterTheme();
    if (!enabled) return null;

    return (
        <div className="winter-effects" aria-hidden="true">
            <div className="winter-snowfall">
                {flakes.map((flake, index) => (
                    <span
                        key={index}
                        className={`winter-flake winter-flake-${index % 3}`}
                        style={{
                            left: flake.left,
                            animationDelay: flake.delay,
                            animationDuration: flake.duration,
                            width: flake.size,
                            height: flake.size,
                            opacity: flake.opacity,
                        }}
                    />
                ))}
            </div>
            <div className="winter-sleigh" aria-hidden="true">
                <svg viewBox="0 0 740 125" role="presentation">
                    <path
                        d="M118 71C286 57 506 86 705 67"
                        fill="none"
                        stroke="#e8d59a"
                        strokeDasharray="4 7"
                        strokeLinecap="round"
                        strokeWidth="2.5"
                        opacity=".72"
                    />
                    {reindeer.map((deer) => (
                        <g
                            key={deer}
                            transform={`translate(${136 + deer * 63} ${deer % 2 === 0 ? 18 : 11})`}
                        >
                            <path
                                d="M3 36c7-12 23-15 35-8l8 5 9-2 7 5-5 6H43l-7 9-5-1 4-9H20l-7 10H9l3-10-8-4z"
                                fill="#dfe9e7"
                            />
                            <path
                                d="M47 34 51 25l7-3 6 5 8 2-1 5-8 1-6 7-5-2 3-7-6 2Z"
                                fill="#eaf1ef"
                            />
                            <path
                                d="m56 24 1-8-5-5m5 5 6-7m-3 10 9-4m-9 4 2-9"
                                fill="none"
                                stroke="#dfe9e7"
                                strokeLinecap="round"
                                strokeWidth="2.4"
                            />
                            <path
                                d="m18 51-3 14m18-14 3 14m-27-13-6 12m26-13 8 13"
                                fill="none"
                                stroke="#dfe9e7"
                                strokeLinecap="round"
                                strokeWidth="2.5"
                            />
                            <path d="M11 39h3m26-2h3" stroke="#e8d59a" strokeWidth="2" />
                            {deer === reindeer.length - 1 && (
                                <circle cx="71" cy="31" r="3.7" fill="#e65e56" />
                            )}
                        </g>
                    ))}
                    <path
                        d="M18 73h99l-10 18H50c-17 0-28-6-32-18Z"
                        fill="#9f4036"
                        stroke="#e8d59a"
                        strokeWidth="3"
                    />
                    <path
                        d="M14 94c27 14 83 14 107-2"
                        fill="none"
                        stroke="#e6eff0"
                        strokeLinecap="round"
                        strokeWidth="4"
                    />
                    <circle cx="39" cy="87" r="5" fill="#e8d59a" />
                    <circle cx="91" cy="87" r="5" fill="#e8d59a" />
                    <path d="M40 71c-1-18 10-28 25-27l13 8-3 20H40Z" fill="#b8473d" />
                    <path d="M49 72h27" stroke="#f3e9d4" strokeWidth="5" />
                    <circle cx="64" cy="39" r="11" fill="#f1d7bd" />
                    <path d="M53 40c3 8 10 12 17 8l4 12-12 7-13-9Z" fill="#f4f0e6" />
                    <path d="m53 34 4-12 18 4-2 9Z" fill="#b8473d" />
                    <path d="M56 31h18" stroke="#f6f0e3" strokeWidth="4" />
                    <circle cx="75" cy="25" r="4" fill="#e8d59a" />
                    <path d="M33 58c-8-11-3-20 5-21 8-1 11 8 9 16" fill="#4f7959" />
                    <path d="m36 44 8 4m-7 2 8 4" stroke="#e8d59a" strokeWidth="2" />
                </svg>
            </div>
            <div className="winter-gifts" aria-hidden="true">
                <span className="winter-gift winter-gift-one" />
                <span className="winter-gift winter-gift-two" />
                <span className="winter-gift winter-gift-three" />
            </div>
        </div>
    );
}
