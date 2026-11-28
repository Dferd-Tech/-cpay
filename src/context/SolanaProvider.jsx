
import { clusterApiUrl } from "@solana/web3.js";
import {
    ConnectionProvider,
    WalletProvider,
    WalletModalProvider
} from "@solana/wallet-adapter";

import "@solana/wallet-adapter/styles.css";

export default function SolanaProvider({ children }) {
    const endpoint = clusterApiUrl("devnet");

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider
                chain="solana:devnet"
                autoConnect
            >
                <WalletModalProvider>
                    {children}
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
}
