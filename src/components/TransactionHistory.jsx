
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function TransactionHistory() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const formatSOL = (amount) => {
        const value = Number(amount);

        return Number.isFinite(value)
            ? `${value.toFixed(6)} SOL`
            : "0 SOL";
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleString();
    };

    const fetchTransactions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const {
                data: { user },
                error: userError
            } = await supabase.auth.getUser();

            if (userError) throw userError;

            if (!user) {
                setTransactions([]);
                setError("Please sign in to view your transactions.");
                return;
            }

            const { data, error: databaseError } = await supabase
                .from("wallet_transactions")
                .select("*")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(20);

            if (databaseError) throw databaseError;

            setTransactions(data || []);

        } catch (err) {
            console.error("CPAY transaction history error:", err);
            setError(
                err?.message || "Unable to load transaction history."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    return (
        <section className="panel transaction-history-panel">
            <div className="panel-heading">
                <div>
                    <h3>Transaction History</h3>
                    <p>Your saved CPAY Solana Devnet transactions.</p>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={fetchTransactions}
                    disabled={loading}
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {loading && transactions.length === 0 ? (
                <p>Loading transaction history...</p>
            ) : error ? (
                <p className="transaction-history-error">{error}</p>
            ) : transactions.length === 0 ? (
                <p>No saved transactions found yet.</p>
            ) : (
                <div className="transaction-history-list">
                    {transactions.map((tx) => (
                        <div
                            className="transaction-history-item"
                            key={tx.id}
                        >
                            <div className="transaction-history-info">
                                <strong>
                                    {tx.transaction_type.toUpperCase()}
                                </strong>

                                <span>{formatDate(tx.created_at)}</span>

                                <span className="transaction-signature">
                                    {tx.signature}
                                </span>
                            </div>

                            <div className="transaction-history-details">
                                <strong>
                                    {formatSOL(tx.amount)}
                                </strong>

                                <span
                                    className={
                                        tx.status === "confirmed"
                                            ? "transaction-confirmed"
                                            : "transaction-failed"
                                    }
                                >
                                    {tx.status.toUpperCase()}
                                </span>

                                <a
                                    href={`https://explorer.solana.com/tx/${tx.signature}?cluster=${tx.network}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View on Explorer
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <p className="transaction-network-note">
                Network: Solana Devnet · Showing up to 20 saved transactions
            </p>
        </section>
    );
}
