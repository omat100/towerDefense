import type { Metadata } from "next";
import Link from "next/link";

import {
    contactEmail,
    creators,
    githubUrl,
    ogImageAlt,
    siteDescription,
    siteName,
    siteUrl,
} from "@/lib/site";

export const metadata: Metadata = {
    title: "About",
    description:
        "About Tower Defense: a free browser strategy game about building bases, training troops, raiding enemy bases, and joining clans. Created by Om Thakur and Trinav Sircar.",
    alternates: {
        canonical: "/about",
    },
    openGraph: {
        type: "article",
        url: "/about",
        siteName,
        title: "About Tower Defense",
        description:
            "Learn about Tower Defense, a free browser strategy game created by Om Thakur and Trinav Sircar.",
        images: [
            {
                url: "/opengraph-image",
                width: 1200,
                height: 630,
                alt: ogImageAlt,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "About Tower Defense",
        description:
            "Learn about Tower Defense, a free browser strategy game created by Om Thakur and Trinav Sircar.",
        images: [{ url: "/twitter-image", alt: ogImageAlt }],
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Tower Defense",
    url: `${siteUrl}/about`,
    description: siteDescription,
    mainEntity: {
        "@type": "VideoGame",
        name: siteName,
        description: siteDescription,
        genre: "Strategy",
        gamePlatform: "Web browser",
        operatingSystem: "Web browser",
        applicationCategory: "Game",
        author: creators.map((name) => ({ "@type": "Person", name })),
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
        },
    },
};

export default function AboutPage() {
    return (
        <main className="td-page">
            <div className="td-wrap">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">{"// About the Project"}</p>
                        <h1 className="td-title">About Tower Defense</h1>
                        <p className="td-subtitle">
                            A free browser strategy game about building a base,
                            training an army, and raiding other players.
                        </p>
                    </div>
                </header>

                <section className="td-panel td-panel-pad td-landing-section td-prose">
                    <h2 className="td-panel-title">The game</h2>
                    <p>{siteDescription}</p>
                    <p>
                        You start with a small base and grow it over time. Gold
                        and elixir mines generate resources, storages raise your
                        capacity, and defenses protect what you have built.
                        Train troops at the training camp, attack other
                        commanders for loot and trophies, and create or join a
                        clan to play alongside other people.
                    </p>
                    <p>
                        Tower Defense is free to play, and the first release is
                        already live. There is no download and no payment
                        required to start.
                    </p>
                </section>

                <section className="td-panel td-panel-pad td-landing-section td-prose">
                    <h2 className="td-panel-title">How it is built</h2>
                    <p>
                        The game simulation is written in C++ with SFML and
                        compiled to WebAssembly for the browser. The web
                        interface is built with Next.js and React, and the
                        backend uses a Flask API with MongoDB for player data.
                    </p>
                    <p>
                        The project is open source on{" "}
                        <a href={githubUrl} rel="noreferrer">
                            GitHub
                        </a>
                        .
                    </p>
                </section>

                <section className="td-panel td-panel-pad td-landing-section td-prose">
                    <h2 className="td-panel-title">Created by</h2>
                    <p>
                        Tower Defense is created by{" "}
                        <strong>{creators.join(" and ")}</strong>.
                    </p>
                    <p>
                        For questions, feedback, or bug reports, email{" "}
                        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                    </p>
                </section>

                <footer className="td-footer">
                    <p>
                        <Link href="/auth">Create a free account</Link>
                        {" · "}
                        <Link href="/how-to-play">How to play</Link>
                    </p>
                    <p>
                        <Link href="/">Back to home</Link>
                    </p>
                </footer>
            </div>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
                }}
            />
        </main>
    );
}
