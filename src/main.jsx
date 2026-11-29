import "@pollar/react/styles.css";
import "./solanaMobile.js";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./AuthContext.jsx";
import SolanaProvider from "./context/SolanaProvider.jsx";

import { PollarProvider } from "@pollar/react";
import { solanaWalletStandardAdapters } from "@pollar/solana-wallet-standard-adapter";

import "./App.css";

const pollarApiKey = import.meta.env.VITE_POLLAR_PUBLISHABLE_KEY;
console.log("Pollar publishable key loaded:", Boolean(pollarApiKey));

const walletAdapters = solanaWalletStandardAdapters();

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <PollarProvider
            client={{
                apiKey: pollarApiKey,
                walletAdapters
            }}
        >
            <SolanaProvider>
                <AuthProvider>
                    <App />
                </AuthProvider>
            </SolanaProvider>
        </PollarProvider>
    </React.StrictMode>
);
