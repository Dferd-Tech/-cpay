
import { usePollar, WalletButton } from "@pollar/react";

export default function PollarStatus() {
    const {
        configStatus,
        retryConfig,
        isAuthenticated,
        wallet
    } = usePollar();

    return (
        <div className="panel" style={{ padding: "20px" }}>
            <h3>CPAY Pollar Wallet</h3>

            <p>
                Configuration status: <strong>{configStatus}</strong>
            </p>

            <p>
                Authentication: {isAuthenticated ? "Connected" : "Not connected"}
            </p>

            {wallet?.address && (
                <p>Wallet: {wallet.address}</p>
            )}

            {configStatus === "loading" && (
                <p>Loading Pollar application configuration...</p>
            )}

            {configStatus === "error" && (
                <>
                    <p>
                        Pollar configuration failed to load.
                        Check your application settings and network.
                    </p>

                    <button onClick={retryConfig}>
                        Retry configuration
                    </button>
                </>
            )}

            {configStatus === "ready" && (
                <div style={{ marginTop: "16px" }}>
                    <WalletButton />
                </div>
            )}
        </div>
    );
}
