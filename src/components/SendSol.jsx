
import { useState } from "react";
import { supabase } from "../supabase";
import { useWallet, useConnection } from "@solana/wallet-adapter";
import {
    PublicKey,
    SystemProgram,
    Transaction
} from "@solana/web3.js";

export default function SendSol() {
    const { publicKey, connected, sendTransaction } = useWallet();
    const { connection } = useConnection();

    const [recipient, setRecipient] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [signature, setSignature] = useState("");

    const handleSend = async (e) => {
        e.preventDefault();

        setMessage("");
        setSignature("");

        if (!connected || !publicKey) {
            setMessage("Please connect your Phantom wallet.");
            return;
        }

        try {
            const address = new PublicKey(recipient.trim());

            if (!/^\d+(\.\d{1,9})?$/.test(amount.trim())) {
                throw new Error("Enter a valid SOL amount (maximum 9 decimal places).");
            }

            const [whole, fraction = ""] = amount.trim().split(".");

            const lamports =
                BigInt(whole) * 1_000_000_000n +
                BigInt(fraction.padEnd(9, "0"));

            if (lamports <= 0n) {
                throw new Error("Amount must be greater than zero.");
            }

            if (address.equals(publicKey)) {
                throw new Error("You cannot send SOL to your own wallet.");
            }

            setLoading(true);
            setMessage("Preparing your Devnet transaction...");

            const { blockhash, lastValidBlockHeight } =
                await connection.getLatestBlockhash("confirmed");

            const transaction = new Transaction();

            transaction.feePayer = publicKey;
            transaction.recentBlockhash = blockhash;

            transaction.add(
                SystemProgram.transfer({
                    fromPubkey: publicKey,
                    toPubkey: address,
                    lamports
                })
            );

            setMessage("Waiting for Phantom wallet approval...");

            const txSignature = await sendTransaction(
                transaction,
                connection
            );

            setMessage("Transaction submitted. Confirming...");

            await connection.confirmTransaction(
                {
                    signature: txSignature,
                    blockhash,
                    lastValidBlockHeight
                },
                "confirmed"
            );

setSignature(txSignature);

try {
    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("No authenticated CPAY user found.");
    }

    const { error: databaseError } = await supabase
        .from("wallet_transactions")
        .insert({
            user_id: user.id,
            signature: txSignature,
            network: "devnet",
            transaction_type: "sent",
            amount: Number(lamports) / 1_000_000_000,
            status: "confirmed"
        });

    if (databaseError) throw databaseError;

    setMessage("SOL transfer confirmed and saved to CPAY successfully!");

} catch (databaseError) {
    console.error("CPAY transaction database error:", databaseError);

    setMessage(
        "SOL transfer confirmed on Solana, but saving to CPAY database failed."
    );
}


            setSignature(txSignature);
            setMessage("SOL transfer confirmed successfully!");

            setRecipient("");
            setAmount("");

        } catch (error) {
            console.error("CPAY SOL transfer error:", error);

            setMessage(
                error?.message || "Transaction failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="panel send-sol-panel">

            <div className="panel-heading">
                <div>
                    <h3>Send SOL</h3>
                    <p>Transfer SOL using your connected Phantom wallet.</p>
                </div>

                <span className="status-badge success">
                    Solana Devnet
                </span>
            </div>

            {!connected ? (
                <p>Connect your Phantom wallet to send SOL.</p>
            ) : (
                <form onSubmit={handleSend} className="send-sol-form">

                    <div className="form-group">
                        <label htmlFor="sol-recipient">
                            Recipient Wallet Address
                        </label>

                        <input
                            id="sol-recipient"
                            name="recipient"
                            type="text"
                            placeholder="Enter Solana wallet address"
                            value={recipient}
                            onChange={(e) => setRecipient(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="sol-amount">
                            Amount (SOL)
                        </label>

                        <input
                            id="sol-amount"
                            name="amount"
                            type="number"
                            placeholder="0.01"
                            min="0.000000001"
                            step="0.000000001"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading ? "Processing..." : "Send SOL"}
                    </button>

                    {message && (
                        <p className="send-sol-message" role="status">
                            {message}
                        </p>
                    )}

                    {signature && (
                        <div className="transaction-success">
                            <p>Transaction Signature:</p>

                            <code>{signature}</code>

                            <a
                                href={`https://explorer.solana.com/tx/${signature}?cluster=devnet`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View on Solana Explorer
                            </a>
                        </div>
                    )}

                </form>
            )}
        </section>
    );
}
