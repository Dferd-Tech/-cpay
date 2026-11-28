import "./solanaMobile.js";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./AuthContext.jsx";
import SolanaProvider from "./context/SolanaProvider.jsx";
import "./App.css";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <SolanaProvider>
            <AuthProvider>
                <App />
            </AuthProvider>
        </SolanaProvider>
    </React.StrictMode>
);
