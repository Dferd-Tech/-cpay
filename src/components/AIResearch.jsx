
import { useState } from "react";
import { supabase } from "../supabase";

export default function AIResearch() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();

        if (!query.trim()) {
            setError("Enter a topic to research.");
            return;
        }

        setLoading(true);
        setError("");
        setResults([]);
        setSearched(false);

        try {
            const {
    data: { session },
    error: sessionError
} = await supabase.auth.getSession();

if (sessionError) {
    throw new Error("Unable to verify your login session.");
}

if (!session?.access_token) {
    throw new Error("Please sign in to use AI Research.");
}

const response = await fetch("/api/firecrawl-search", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`
    },
    body: JSON.stringify({
        query: query.trim()
    })
});

            const responseText = await response.text();

let data;

try {
    data = JSON.parse(responseText);
} catch (error) {
    console.error("Invalid API response:", responseText);
    throw new Error("The research API returned an empty or invalid response.");
}

if (!response.ok || !data.success) {
    throw new Error(data.error || "Research request failed.");
}

            setResults(Array.isArray(data.results) ? data.results : []);
            setSearched(true);

        } catch (err) {
            setError(err.message || "Unable to complete research.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="welcome-row page-heading">
                <div>
                    <div className="eyebrow">CPAY INTELLIGENCE</div>
                    <h1>
                        AI Research<span className="accent">.</span>
                    </h1>
                    <p>
                        Explore blockchain, fintech, digital assets and market
                        developments with web-powered research.
                    </p>
                </div>
            </div>

            <section className="panel" style={{ marginBottom: "20px" }}>
                <div className="panel-heading">
                    <div>
                        <h3>Research assistant</h3>
                        <p>Powered by Firecrawl web search</p>
                    </div>

                    <span className="status-badge success">
                        Connected
                    </span>
                </div>

                <form onSubmit={handleSearch}>
                    <textarea
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Example: Latest developments in Solana blockchain payments..."
                        rows={4}
                        maxLength={500}
                        style={{
                            width: "100%",
                            padding: "14px",
                            borderRadius: "10px",
                            border: "1px solid var(--border-color, #334155)",
                            background: "var(--input-bg, transparent)",
                            color: "inherit",
                            resize: "vertical",
                            font: "inherit",
                            boxSizing: "border-box",
                            marginBottom: "12px"
                        }}
                    />

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading ? "Researching..." : "Search the web"}
                    </button>
                </form>

                {error && (
                    <p style={{ color: "#ef6464", marginTop: "15px" }}>
                        {error}
                    </p>
                )}
            </section>

            {searched && (
                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Research results</h3>
                            <p>
                                {results.length} sources found for "{query}"
                            </p>
                        </div>
                    </div>

                    {results.length === 0 ? (
                        <p className="muted">
                            No web results were returned. Try a different
                            research query.
                        </p>
                    ) : (
                        <div style={{
                            display: "grid",
                            gap: "16px"
                        }}>
                            {results.map((item, index) => (
                                <article
                                    key={item.url || index}
                                    style={{
                                        padding: "16px",
                                        border: "1px solid var(--border-color, #334155)",
                                        borderRadius: "10px"
                                    }}
                                >
                                    <h3 style={{ marginTop: 0 }}>
                                        {item.title || "Untitled source"}
                                    </h3>

                                    <p className="muted">
                                        {item.description ||
                                            item.markdown?.slice(0, 300) ||
                                            "No description available."}
                                    </p>

                                    {item.url && (
                                        <a
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                color: "#27C994",
                                                fontWeight: 600
                                            }}
                                        >
                                            Read source →
                                        </a>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}
