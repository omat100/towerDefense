import Link from "next/link";

const destinations = [
    {
        href: "/base",
        icon: "⌂",
        title: "Your Base",
        description: "Arrange defenses, manage resources, and upgrade buildings.",
        label: "Manage defenses"
    },
    {
        href: "/attack",
        icon: "⚔",
        title: "Battlefield",
        description: "Choose an opponent and deploy your troops in battle.",
        label: "Enter battle"
    },
    {
        href: "/training",
        icon: "+",
        title: "Training Camp",
        description: "Reinforce your army with the resources you have earned.",
        label: "Train troops"
    },
    {
        href: "/search",
        icon: "⌕",
        title: "Player Directory",
        description: "Find commanders, compare trophies, and see their clans.",
        label: "Find players"
    }
];

export default function Home() {
    return (
        <main className="td-page">
            <div className="td-wrap td-home-wrap">
                <section className="td-home-hero">
                    <p className="td-kicker">{"// Command Center"}</p>
                    <h1 className="td-title">Welcome, Commander</h1>
                    <p className="td-subtitle">
                        Your base is ready. Choose where to take the fight next.
                    </p>
                    <div className="td-home-actions">
                        <Link href="/base" className="td-btn td-btn-primary">
                            Open your base
                        </Link>
                        <Link href="/attack" className="td-btn td-btn-ghost">
                            Start a battle
                        </Link>
                    </div>
                </section>

                <section aria-label="Game areas" className="td-home-grid">
                    {destinations.map((destination) => (
                        <Link
                            key={destination.href}
                            href={destination.href}
                            className="td-home-link"
                        >
                            <article className="td-card td-home-card">
                                <div className="td-card-head">
                                    <div className="td-card-icon td-home-icon" aria-hidden="true">
                                        {destination.icon}
                                    </div>
                                    <div>
                                        <h2 className="td-card-name">
                                            {destination.title}
                                        </h2>
                                        <p className="td-card-desc">
                                            {destination.description}
                                        </p>
                                    </div>
                                </div>
                                <span className="td-home-card-action">
                                    {destination.label} <span aria-hidden="true">→</span>
                                </span>
                            </article>
                        </Link>
                    ))}
                </section>
            </div>
        </main>
    );
}
