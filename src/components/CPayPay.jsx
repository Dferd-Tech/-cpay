
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter";
import { QRCodeSVG } from "qrcode.react";

export default function CPayPay() {
    const { publicKey, connected } = useWallet();

    const [amount, setAmount] = useState("0.05");
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState("");

    const walletAddress = publicKey?.toBase58() || "";

    const validAmount =
        amount.trim() !== "" &&
        Number.isFinite(Number(amount)) &&
        Number(amount) > 0 &&
        Number(amount) <= 1000000;

    const paymentUrl = (() => {
        if (!connected || !walletAddress || !validAmount) {
            return "";
        }

        const params = new URLSearchParams({
            amount: amount,
            label: "CPAY Pay",
            message: "CPAY Devnet Payment Request"
        });

        return `solana:${walletAddress}?${params.toString()}`;
    })();

    const handleCopy = async () => {
        if (!paymentUrl) return;

        try {
            await navigator.clipboard.writeText(paymentUrl);
            setCopied(true);
            setError("");

            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Unable to copy payment request.");
        }
    };

    const handleShare = async () => {
        if (!paymentUrl) return;

        try {
            if (navigator.share) {
                await navigator.share({
                    title: "CPAY Payment Request",
                    text: `Please pay ${amount} SOL to my CPAY wallet.`,
                    url: paymentUrl
                });
            } else {
                await handleCopy();
            }
        } catch (err) {
            if (err.name !== "AbortError") {
                setError("Unable to share payment request.");
            }
        }
    };

    return (
        <section className="cpay-pay-section cpay-surface">

            <div className="cpay-pay-header">
                <div>
                    <h2>CPAY Pay</h2>
                    <p>Generate a QR code to request SOL payments.</p>
                </div>
            </div>

            {!connected || !publicKey ? (
                <div className="cpay-pay-empty">
                    <p>
                        Connect your Phantom wallet to generate a payment request.
                    </p>
                </div>
            ) : (
                <>
                    <div className="cpay-pay-form">

                        <label htmlFor="cpay-payment-amount">
                            Payment Amount (SOL)
                        </label>

                        <input
                            id="cpay-payment-amount"
                            name="paymentAmount"
                            type="number"
                            min="0.000001"
                            max="1000000"
                            step="any"
                            value={amount}
                            onChange={(e) => {
                                setAmount(e.target.value);
                                setError("");
                            }}
                            placeholder="Enter SOL amount"
                        />

                        {!validAmount && (
                            <p className="cpay-pay-error">
                                Enter a valid positive SOL amount.
                            </p>
                        )}

                    </div>

                    {validAmount && (
                        <div className="cpay-pay-result">

                            <div className="cpay-pay-qr">
                                <QRCodeSVG
                                    value={paymentUrl}
                                    size={220}
                                    level="H"
                                    includeMargin={true}
                                />
                            </div>

                            <h3>{amount} SOL</h3>

                            <p className="cpay-pay-network">
                                Solana Devnet
                            </p>

                            <div className="cpay-pay-address">
                                <span>Receiving Wallet</span>
                                <p>{walletAddress}</p>
                            </div>

                            <div className="cpay-pay-actions">

                                <button
                                    type="button"
                                    onClick={handleCopy}
                                >
                                    {copied ? "Copied!" : "Copy Request"}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleShare}
                                >
                                    Share Request
                                </button>

                            </div>

                            <p className="cpay-pay-note">
                                Scan this QR code with a compatible Solana
                                Pay wallet. The sender must approve the
                                transaction in their wallet.
                            </p>

                        </div>
                    )}

                    {error && (
                        <p className="cpay-pay-error">{error}</p>
                    )}

                </>
            )}

        </section>
    );
}
