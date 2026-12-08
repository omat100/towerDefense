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

const flakes = Array.from({ length: 32 }, (_, index) => ({
    left: `${(index * 47 + 13) % 100}%`,
    delay: `${-((index * 7) % 29)}s`,
    duration: `${17 + ((index * 11) % 15)}s`,
    size: `${7 + ((index * 5) % 9)}px`,
    opacity: 0.18 + ((index * 13) % 35) / 100,
}));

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
                            fontSize: flake.size,
                            opacity: flake.opacity,
                        }}
                    >
                        {index % 4 === 0 ? "·" : "❄"}
                    </span>
                ))}
            </div>
            <div className="winter-sleigh" aria-hidden="true">
                <svg viewBox="0 0 330 100" role="presentation">
                    <g
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                    >
                        <path d="M34 50h151" strokeDasharray="5 7" opacity=".55" />
                        <path d="M42 43c7-10 18-13 28-8l8 5 10-2 9 5-6 7H61l-9 7-7-2 5-8-8-4Z" />
                        <path d="m87 43 8-12 6-2 2 6 7 2-8 3m-7-4 3-8 6-4m-6 4-6-4" />
                        <path d="m58 53-3 13m17-13 3 13m-27-12-7 11m28-13 8 13" />
                        <path d="M105 43c7-10 18-13 28-8l8 5 10-2 9 5-6 7h-30l-9 7-7-2 5-8-8-4Z" />
                        <path d="m150 43 8-12 6-2 2 6 7 2-8 3m-7-4 3-8 6-4m-6 4-6-4" />
                        <path d="m121 53-3 13m17-13 3 13m-27-12-7 11m28-13 8 13" />
                    </g>
                    <path
                        d="M190 52h89l-13 20h-57c-11 0-17-7-19-20Z"
                        fill="#a9473b"
                        stroke="#f0d28b"
                        strokeWidth="3"
                    />
                    <path
                        d="M186 74c23 13 69 13 92-1"
                        fill="none"
                        stroke="#e7edf0"
                        strokeLinecap="round"
                        strokeWidth="4"
                    />
                    <path d="M212 48c2-16 14-23 27-17l10 11-4 13h-30Z" fill="#b5483b" />
                    <circle cx="236" cy="32" r="9" fill="#f2d7b8" />
                    <path d="m228 27 3-10 16 5-2 7Z" fill="#b5483b" />
                    <circle cx="244" cy="22" r="3" fill="#f0d28b" />
                    <path d="M218 50h31" stroke="#f0d28b" strokeWidth="3" />
                    <circle cx="207" cy="57" r="4" fill="#f0d28b" />
                </svg>
            </div>
        </div>
    );
}
