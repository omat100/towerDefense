import type { Metadata } from "next";
import Link from "next/link";

import {
    ogImageAlt,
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
        title: "Build your base",
        text: "Place buildings on your base, then arrange walls, Cannons, and Towers to protect your Town Hall and resources.",
        action: "Open your base",
        href: "/base",
    },
    {
        title: "Grow your resources",
        text: "Add Gold and Elixir producers from the Shop, then leave room in storage for what they make. You’ll need both resources to expand your base and train troops.",
        action: "Build your economy",
        href: "/shop",
    },
    {
        title: "Train an army",
        text: "Choose Soldiers, Tanks, and Balloons at the Training Camp. Build an army that suits the opponent you want to attack.",
        action: "Train troops",
        href: "/training",
    },
    {
        title: "Choose a target and raid",
        text: "Find an opponent, select a troop, and tap an empty tile to deploy it. Your first deployment starts the battle; destroy buildings to earn loot and stars.",
        action: "Find an opponent",
        href: "/search",
    },
];

const battleRoles = [
    {
        label: "Ground",
        title: "Soldiers & Tanks",
        text: "Ground troops attack ground targets. Use them to press through a base and reach its buildings.",
        tone: "ground",
    },
    {
        label: "Air",
        title: "Balloons",
        text: "Balloons fly over ground defenses and attack buildings. Towers can hit them; Cannons cannot.",
        tone: "air",
    },
    {
        label: "Defense",
        title: "Walls, Cannons & Towers",
        text: "Walls absorb attacks but do not fire. Cannons target ground troops; Towers can target both ground and air.",
        tone: "defense",
    },
];

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Play Tower Defense",
    description:
        "Learn how to build your base, train troops, attack enemy bases, and join clans in Tower Defense.",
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
            <div className="td-wrap guide-wrap">
                <header className="guide-hero">
                    <div className="guide-hero-copy">
                        <p className="td-kicker">{"// Commander’s guide"}</p>
                        <h1 className="td-title">How to Play</h1>
                        <p className="td-subtitle">
                            Build your base, train a force, and take the fight
                            to a rival. Here’s the fast route from first login
                            to your first raid.
                        </p>
                        <div className="guide-hero-actions">
                            <Link href="/base" className="td-btn td-btn-primary">
                                Set up your base <span aria-hidden="true">↗</span>
                            </Link>
                            <Link href="/training" className="td-btn td-btn-ghost">
                                Train troops
                            </Link>
                        </div>
                    </div>
                    <aside className="guide-loop" aria-label="The gameplay loop">
                        <p className="guide-loop-label">The gameplay loop</p>
                        <ol>
                            <li><span>01</span> Build</li>
                            <li><span>02</span> Collect</li>
                            <li><span>03</span> Train</li>
                            <li><span>04</span> Raid</li>
                        </ol>
                        <p className="guide-loop-foot">Then improve and repeat.</p>
                    </aside>
                </header>

                <section aria-labelledby="steps-title" className="guide-section">
                    <div className="guide-section-heading">
                        <div>
                            <p className="guide-overline">Your first deployment</p>
                            <h2 id="steps-title">Four steps to your first raid</h2>
                        </div>
                        <p>Follow the loop at your own pace. You can return to your base between battles.</p>
                    </div>
                    <ol className="guide-step-grid">
                        {guideSteps.map((step, index) => (
                            <li key={step.title} id={`step-${index + 1}`} className="guide-step-card">
                                <span className="guide-step-number">0{index + 1}</span>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                                <Link href={step.href} className="guide-step-link">
                                    {step.action}<span aria-hidden="true"> →</span>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </section>

                <section aria-labelledby="battle-title" className="guide-section guide-battle-section">
                    <div className="guide-section-heading">
                        <div>
                            <p className="guide-overline">Know your matchups</p>
                            <h2 id="battle-title">Ground or air?</h2>
                        </div>
                        <p>Choose troops with the enemy’s defenses in mind.</p>
                    </div>
                    <div className="guide-role-grid">
                        {battleRoles.map((role) => (
                            <article key={role.title} className={`guide-role-card guide-role-${role.tone}`}>
                                <span>{role.label}</span>
                                <h3>{role.title}</h3>
                                <p>{role.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="guide-bottom-grid">
                    <div className="guide-tip-panel">
                        <p className="guide-overline">Field notes</p>
                        <h2>Make each raid count</h2>
                        <ul>
                            <li>Protect your Town Hall and resource buildings with walls and defenses.</li>
                            <li>Keep storage space open so your resources can continue to accumulate.</li>
                            <li>Use Balloons when Cannons are the main threat; watch out for Towers.</li>
                        </ul>
                    </div>
                    <div className="guide-next-panel">
                        <p className="guide-overline">Ready, Commander?</p>
                        <h2>Your base is waiting.</h2>
                        <p>Start by checking your layout, then train a few troops for your first attack.</p>
                        <Link href="/base" className="td-btn td-btn-primary">Go to your base <span aria-hidden="true">↗</span></Link>
                        <Link href="/clans" className="guide-clan-link">Looking for a crew? Explore clans →</Link>
                    </div>
                </section>

                <footer className="td-footer guide-footer">
                    <p>Need the overview? <Link href="/about">Learn about {siteName}</Link>.</p>
                    <Link href="/">Back to home</Link>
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
