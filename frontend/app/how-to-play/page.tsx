import type { Metadata } from "next";
import Link from "next/link";

import {
    ogImageAlt,
    siteDescription,
    siteName,
    siteUrl,
} from "@/lib/site";

export const metadata: Metadata = {
    title: "How to Play",
    description:
        "Learn how to play Tower Defense: create an account, build and upgrade your base, train troops, raid enemy bases, and join a clan.",
    alternates: {
        canonical: "/how-to-play",
    },
    openGraph: {
        type: "article",
        url: "/how-to-play",
        siteName,
        title: "How to Play Tower Defense",
        description:
            "A step-by-step guide to building your base, training troops, attacking enemy bases, and joining clans in Tower Defense.",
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
        title: "How to Play Tower Defense",
        description:
            "A step-by-step guide to building your base, training troops, attacking enemy bases, and joining clans in Tower Defense.",
        images: [{ url: "/twitter-image", alt: ogImageAlt }],
    },
};

const guideSteps = [
    {
        title: "Create a free account",
        text: "Open the sign-in page and register with a username, email, and password. Tower Defense runs in your browser, so there is nothing to download and no payment required.",
    },
    {
        title: "Build resource buildings",
        text: "Place gold mines and elixir mines to generate resources over time. Add gold storages and elixir storages to raise your storage capacity so production does not stop early.",
    },
    {
        title: "Set up your defenses",
        text: "Use walls, cannons, and towers to protect your town hall and resource buildings. Arrange them so attackers have to break through your defenses before reaching the center of your base.",
    },
    {
        title: "Train troops",
        text: "Open the training camp and spend gold and elixir to train troops. Build a roster that can handle different base layouts before you start a battle.",
    },
    {
        title: "Attack enemy bases",
        text: "Choose an opponent, deploy your troops, and destroy as much of their base as you can. Successful attacks earn loot and trophies, and your trophies determine the opponents you face.",
    },
    {
        title: "Create or join a clan",
        text: "Use the clans page to create your own clan or join an existing one. Clans let you compare progress with other commanders and play as part of a group.",
    },
];

const tips = [
    "Upgrade your mines early so gold and elixir keep flowing while you are offline.",
    "Upgrade storages before your mines sit full — production stops when storage is at capacity.",
    "Keep your town hall and storages behind walls and defenses.",
    "Train a mix of troops instead of relying on a single unit type.",
    "Spend resources on upgrades before they pile up, so your base keeps getting stronger.",
    "Join a clan to compare trophies and stay motivated as you climb.",
];

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Play Tower Defense",
    description:
        "Learn how to build your base, train troops, attack enemy bases, and join clans in Tower Defense.",
    totalTime: "PT10M",
    step: guideSteps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.text,
        url: `${siteUrl}/how-to-play#step-${index + 1}`,
    })),
};

export default function HowToPlayPage() {
    return (
        <main className="td-page">
            <div className="td-wrap">
                <header className="td-header">
                    <div className="td-header-main">
                        <p className="td-kicker">{"// Field Manual"}</p>
                        <h1 className="td-title">How to Play</h1>
                        <p className="td-subtitle">
                            A practical guide to building your base, training
                            troops, raiding enemy bases, and joining clans in{" "}
                            {siteName}.
                        </p>
                    </div>
                </header>

                <section className="td-panel td-panel-pad td-landing-section">
                    <h2 className="td-panel-title">Getting started</h2>
                    <p className="td-prose-lead">{siteDescription}</p>
                    <div className="td-home-actions">
                        <Link href="/auth" className="td-btn td-btn-primary">
                            Create free account
                        </Link>
                        <Link href="/" className="td-btn td-btn-ghost">
                            Back to home
                        </Link>
                    </div>
                </section>

                <section
                    aria-labelledby="steps-title"
                    className="td-panel td-panel-pad td-landing-section"
                >
                    <h2 id="steps-title" className="td-panel-title">
                        Step-by-step guide
                    </h2>
                    <ol className="td-steps">
                        {guideSteps.map((step, index) => (
                            <li
                                key={step.title}
                                id={`step-${index + 1}`}
                                className="td-step"
                            >
                                <span className="td-step-number">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <h3 className="td-step-title">{step.title}</h3>
                                <p className="td-step-text">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section
                    aria-labelledby="tips-title"
                    className="td-panel td-panel-pad td-landing-section td-prose"
                >
                    <h2 id="tips-title" className="td-panel-title">
                        Tips for a stronger base
                    </h2>
                    <ul>
                        {tips.map((tip) => (
                            <li key={tip}>{tip}</li>
                        ))}
                    </ul>
                </section>

                <section
                    aria-labelledby="guide-faq-title"
                    className="td-panel td-panel-pad td-landing-section"
                >
                    <h2 id="guide-faq-title" className="td-panel-title">
                        Common questions
                    </h2>
                    <dl className="td-faq">
                        <div className="td-faq-item">
                            <dt className="td-faq-q">
                                Is Tower Defense free to play?
                            </dt>
                            <dd className="td-faq-a">
                                Yes. The game is free to play in your browser.
                            </dd>
                        </div>
                        <div className="td-faq-item">
                            <dt className="td-faq-q">
                                Do I need to download the game?
                            </dt>
                            <dd className="td-faq-a">
                                No. Create an account and play in your browser.
                            </dd>
                        </div>
                        <div className="td-faq-item">
                            <dt className="td-faq-q">
                                Can I play with other people?
                            </dt>
                            <dd className="td-faq-a">
                                Yes. You can attack other players&apos; bases
                                and create or join clans.
                            </dd>
                        </div>
                    </dl>
                </section>

                <footer className="td-footer">
                    <p>
                        Ready to start?{" "}
                        <Link href="/auth">Create a free account</Link>.
                    </p>
                    <p>
                        <Link href="/about">About Tower Defense</Link>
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
