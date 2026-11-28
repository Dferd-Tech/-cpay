
import { useState } from "react";
import { ChevronDown, Globe, CheckCircle2, Clock } from "lucide-react";
import "./NetworkSelector.css";

const NETWORKS = [
    {
        id: "solana-devnet",
        name: "Solana Devnet",
        chain: "Solana",
        status: "Active",
        active: true
    },
    {
        id: "ethereum-sepolia",
        name: "Ethereum Sepolia",
        chain: "Ethereum",
        status: "Coming soon",
        active: false
    },
    {
        id: "base-sepolia",
        name: "Base Sepolia",
        chain: "Base",
        status: "Coming soon",
        active: false
    },
    {
        id: "bnb-testnet",
        name: "BNB Chain Testnet",
        chain: "BNB Chain",
        status: "Coming soon",
        active: false
    }
];

export default function NetworkSelector() {
    const [selectedNetwork] = useState("solana-devnet");
    const [open, setOpen] = useState(false);

    const currentNetwork = NETWORKS.find(
        network => network.id === selectedNetwork
    );

    return (
        <div className="network-selector">

            <button
                type="button"
                className="network-selector-trigger"
                onClick={() => setOpen(previous => !previous)}
                aria-expanded={open}
                aria-label="View blockchain networks"
            >
                <Globe size={16} />

                <span>{currentNetwork.name}</span>

                <ChevronDown
                    size={14}
                    className={open ? "network-chevron-open" : ""}
                />
            </button>

            {open && (
                <>
                    <button
                        type="button"
                        className="network-click-away"
                        aria-label="Close network menu"
                        onClick={() => setOpen(false)}
                    />

                    <div className="network-dropdown">

                        <div className="network-dropdown-heading">
                            <strong>Blockchain networks</strong>
                            <span>Select a supported network</span>
                        </div>

                        {NETWORKS.map(network => (
                            <div
                                key={network.id}
                                className={`network-option ${
                                    network.active ? "network-active" : "network-disabled"
                                }`}
                            >
                                <div className="network-option-icon">
                                    <Globe size={17} />
                                </div>

                                <div className="network-option-info">
                                    <strong>{network.name}</strong>
                                    <span>{network.chain}</span>
                                </div>

                                <div className={`network-option-status ${
                                    network.active ? "network-status-active" : ""
                                }`}>
                                    {network.active ? (
                                        <CheckCircle2 size={13} />
                                    ) : (
                                        <Clock size={13} />
                                    )}

                                    <span>{network.status}</span>
                                </div>
                            </div>
                        ))}

                        <div className="network-dropdown-footer">
                            Network switching will become available
                            as additional wallet integrations are completed.
                        </div>

                    </div>
                </>
            )}

        </div>
    );
}
