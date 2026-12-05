import type { Metadata } from "next";
import Link from "next/link";

import {
    contactEmail,
    creators,
    githubUrl,
    siteDescription,
    siteName,
    siteUrl,
} from "@/lib/site";

export const metadata: Metadata = {
    title: {
        absolute:
            "Tower Defense — Build Your Base, Train Troops, Raid Enemy Clans",
    },
    description: siteDescription,
    alternates: {
        canonical: "/",
    },
    openGraph: {
        type: "website",
        url: "/",
        siteName,
        title: "Tower Defense — Build Your Base, Train Troops, Raid Enemy Clans",
        description: siteDescription,
    },
    twitter: {
        card: "summary_large_image",
        title: "Tower Defense — Build Your Base, Train Troops, Raid Enemy Clans",
        description: siteDescription,
    },
};

const features = [
    {
        icon: "⌂",
        title: "Build Your Base",
        description:
            "Mine gold and elixir, store resources, and lay out walls, cannons, and towers to protect your town hall.",
    },
    {
        icon: "+",
        title: "Train Your Army",
        description:
            "Spend gold and elixir at the training camp to build a troop roster for every raid.",
    },
    {
        icon: "⚔",
        title: "Raid Enemy Bases",
        description:
            "Scout other commanders, deploy your troops, and earn loot and trophies from successful attacks.",
    },
    {
        icon: "⚑",
        title: "Create or Join Clans",
        description:
            "Team up with other players, compare trophies, and build a clan together.",
    },
];

const steps = [
    {
        title: "Create a free account",
        text: "Sign up with a username and email. Tower Defense runs in your browser — no download or payment required.",
    },
    {
        title: "Build and upgrade",
        text: "Place mines, storages, walls, cannons, and towers, then upgrade them with the resources you earn.",
    },
    {
        title: "Train your troops",
        text: "Use gold and elixir at the training camp to prepare an army for your next attack.",
    },
    {
        title: "Attack and climb",
        text: "Raid enemy bases for loot and trophies, then join a clan and keep upgrading your base.",
    },
];

const faqs = [
    {
        question: "Is Tower Defense free to play?",
        answer: "Yes. Tower Defense is free to play in your web browser. Create an account and start building your base.",
    },
    {
        question: "Do I need to download anything?",
        answer: "No. The game runs in a web browser, so you can play on desktop without installing a separate client.",
    },
    {
        question: "Can I play with other people?",
        answer: "Yes. You can attack other players' bases, compare trophies, and create or join clans.",
    },
    {
        question: "What should I build first?",
        answer: "Start with resource mines and storages so your gold and elixir keep growing, then add defenses and train troops for raids.",
    },
];

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            "@id": `${siteUrl}/#website`,
            url: siteUrl,
            name: siteName,
            description: siteDescription,
            inLanguage: "en",
            publisher: { "@id": `${siteUrl}/#organization` },
        },
        {
            "@type": "Organization",
            "@id": `${siteUrl}/#organization`,
            name: siteName,
            url: siteUrl,
            email: contactEmail,
            founder: creators.map((name) => ({ "@type": "Person", name })),
            sameAs: [githubUrl],
        },
        {
            "@type": "VideoGame",
            "@id": `${siteUrl}/#game`,
            name: siteName,
            url: siteUrl,
            description: siteDescription,
            genre: "Strategy",
            gamePlatform: "Web browser",
            operatingSystem: "Web browser",
            applicationCategory: "Game",
            author: creators.map((name) => ({ "@type": "Person", name })),
            publisher: { "@id": `${siteUrl}/#organization` },
            offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
            },
        },
    ],
};

export default function Home() {
    return (
        <main className="td-page">
            <div className="td-wrap td-home-wrap">
                <section className="td-home-hero">
                    <p className="td-kicker">{"// Free Browser Strategy Game"}</p>
                    <h1 className="td-title">Tower Defense</h1>
                    <p className="td-subtitle">
                        Build and upgrade your base, train troops, and attack
                        enemy bases for loot and trophies. Create or join a clan
                        and grow from a small outpost into a fortress.
                    </p>
                    <div className="td-home-actions">
                        <Link href="/auth" className="td-btn td-btn-primary">
                            Create free account
                        </Link>
                        <Link
                            href="/how-to-play"
                            className="td-btn td-btn-ghost"
                        >
                            How to play
                        </Link>
                    </div>
                </section>

                <section
                    aria-labelledby="features-title"
                    className="td-landing-section"
                >
                    <h2 id="features-title" className="td-landing-title">
                        Everything you need to dominate the battlefield
                    </h2>
                    <div className="td-home-grid">
                        {features.map((feature) => (
                            <article
                                key={feature.title}
                                className="td-card td-home-card"
                            >
                                <div className="td-card-head">
                                    <div
                                        className="td-card-icon td-home-icon"
                                        aria-hidden="true"
                                    >
                                        {feature.icon}
                                    </div>
                                    <div>
                                        <h3 className="td-card-name">
                                            {feature.title}
                                        </h3>
                                        <p className="td-card-desc">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section
                    aria-labelledby="how-title"
                    className="td-panel td-panel-pad td-landing-section"
                >
                    <h2 id="how-title" className="td-panel-title">
                        How Tower Defense works
                    </h2>
                    <ol className="td-steps">
                        {steps.map((step, index) => (
                            <li key={step.title} className="td-step">
                                <span className="td-step-number">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <h3 className="td-step-title">{step.title}</h3>
                                <p className="td-step-text">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                    <p className="td-landing-more">
                        <Link
                            href="/how-to-play"
                            className="td-btn td-btn-ghost"
                        >
                            Read the full guide
                        </Link>
                    </p>
                </section>

                <section
                    aria-labelledby="faq-title"
                    className="td-panel td-panel-pad td-landing-section"
                >
                    <h2 id="faq-title" className="td-panel-title">
                        Tower Defense FAQ
                    </h2>
                    <dl className="td-faq">
                        {faqs.map((faq) => (
                            <div key={faq.question} className="td-faq-item">
                                <dt className="td-faq-q">{faq.question}</dt>
                                <dd className="td-faq-a">{faq.answer}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <footer className="td-footer">
                    <p>
                        Built by {creators.join(" and ")}.
                    </p>
                    <p>
                        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                        {" · "}
                        <a href={githubUrl} rel="noreferrer">
                            GitHub
                        </a>
                        {" · "}
                        <Link href="/about">About</Link>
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
