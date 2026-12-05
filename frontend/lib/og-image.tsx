import { ImageResponse } from "next/og";

import { ogImageAlt } from "@/lib/site";

export const ogSize = {
    width: 1200,
    height: 630,
};

export const ogContentType = "image/png";
export const ogAlt = ogImageAlt;

export function createOgImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "72px",
                    background:
                        "linear-gradient(145deg, #080b08 0%, #172116 55%, #2f6b3f 100%)",
                    color: "#e6e9dd",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "18px",
                        color: "#7fbf6a",
                        fontSize: 24,
                        fontWeight: 700,
                        letterSpacing: "0.28em",
                        textTransform: "uppercase",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            width: 14,
                            height: 14,
                            borderRadius: 999,
                            background: "#7fbf6a",
                        }}
                    />
                    Free browser strategy
                </div>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "18px",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            fontSize: 112,
                            fontWeight: 900,
                            lineHeight: 1,
                            letterSpacing: "-0.02em",
                            textTransform: "uppercase",
                        }}
                    >
                        Tower Defense
                    </div>
                    <div
                        style={{
                            display: "flex",
                            maxWidth: "980px",
                            color: "#c8d0b3",
                            fontSize: 38,
                            lineHeight: 1.25,
                        }}
                    >
                        Build your base. Train troops. Raid enemy clans.
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: "26px",
                        borderTop: "1px solid rgba(163, 186, 124, 0.35)",
                        color: "#9aa48b",
                        fontSize: 24,
                    }}
                >
                    <span>tower-defense-roan-gamma.vercel.app</span>
                    <span>Free to play</span>
                </div>
            </div>
        ),
        ogSize
    );
}
