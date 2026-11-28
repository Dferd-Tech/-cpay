
import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import {
    useWallet,
    useConnection,
    WalletMultiButton
} from "@solana/wallet-adapter";

export default function WalletConnect() {
    const { publicKey, connected } = useWallet();
    const { connection } = useConnection();

useEffect(() => {
    const saveWalletAddress = async () => {
        if (!connected || !publicKey) return;

        try {
            const {
                data: { user },
                error: userError
            } = await supabase.auth.getUser();

            if (userError) throw userError;

            if (!user) {
                console.warn("No authenticated CPAY user found.");
                return;
            }

            const { error } = await supabase
                .from("profiles")
                .update({
                    wallet_address: publicKey.toBase58(),
                    updated_at: new Date().toISOString()
                })
                .eq("id", user.id);

            if (error) throw error;

            console.log("CPAY wallet address saved successfully.");

        } catch (error) {
            console.error("Wallet profile update error:", error);
        }
    };

    saveWalletAddress();
}, [connected, publicKey]);


    const [balance, setBalance] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!connected || !publicKey) {
            setBalance(null);
            setError("");
            return;
        }

        let active = true;
        let subscriptionId;

        const fetchBalance = async () => {
            try {
                setLoading(true);
                setError("");

                const lamports = await connection.getBalance(publicKey);

                if (active) {
                    setBalance(Number(lamports) / 1_000_000_000);
                }
            } catch (err) {
                if (active) {
    setError(
        err?.message || "Unable to retrieve SOL balance."
    );
}
console.error("Balance error:", err);
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchBalance();

        subscriptionId = connection.onAccountChange(
            publicKey,
            (accountInfo) => {
                if (active) {
                    setBalance(Number(accountInfo.lamports) / 1_000_000_000);
                }
            },
            "confirmed"
        );

        return () => {
            active = false;

            if (subscriptionId !== undefined) {
                connection
                    .removeAccountChangeListener(subscriptionId)
                    .catch(console.error);
            }
        };
    }, [connected, publicKey, connection]);

    return (
        <div className="wallet-connect-section">

            <WalletMultiButton />

            {connected && publicKey && (
                <div className="wallet-connected-details">

                    <p className="wallet-status">
                        Connected successfully
                    </p>

                    <p className="wallet-address">
                        <strong>Wallet Address:</strong>
                        <br />
                        {publicKey.toBase58()}
                    </p>

                    <div className="wallet-balance">
                        <span>Live SOL Balance</span>

                        <h2>
                            {loading
                                ? "Loading..."
                                : balance !== null
                                    ? `${balance.toFixed(6)} SOL`
                                    : "-- SOL"}
                        </h2>
                    </div>

                    {error && (
                        <p className="wallet-error">{error}</p>
                    )}

                    <p className="wallet-network">
                        Network: Solana Devnet
                    </p>

                </div>
            )}

            {!connected && (
                <p className="wallet-status">
                    Connect your Phantom wallet to CPAY.
                </p>
            )}

        </div>
    );
}
