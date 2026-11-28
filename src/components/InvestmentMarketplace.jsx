
import "./InvestmentMarketplace.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import {
    Search,
    TrendingUp,
    TrendingDown,
    ShoppingCart,
    BriefcaseBusiness,
    Landmark,
    Building2,
    Coins,
    X,
    ShieldCheck
} from "lucide-react";

const CATEGORIES = ["All", "Stocks", "Bonds", "Funds", "RWAs"];

const CATEGORY_ICONS = {
    Stocks: TrendingUp,
    Bonds: Landmark,
    Funds: BriefcaseBusiness,
    RWAs: Building2
};

const formatMoney = value =>
    Number(value || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

export default function InvestmentMarketplace() {
    const [category, setCategory] = useState("All");
    const [search, setSearch] = useState("");

    const [assets, setAssets] = useState([]);
    const [holdings, setHoldings] = useState([]);
    const [transactions, setTransactions] = useState([]);

    const [selectedAsset, setSelectedAsset] = useState(null);
    const [quantity, setQuantity] = useState("1");
    const [action, setAction] = useState("Buy");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(true);
    const [trading, setTrading] = useState(false);

    // LOAD INVESTMENT DATA FROM SUPABASE
    const loadInvestmentData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const {
                data: assetRows,
                error: assetError
            } = await supabase
                .from("investment_assets")
                .select("*")
                .order("name");

            if (assetError) throw assetError;

            const {
                data: holdingRows,
                error: holdingError
            } = await supabase
                .from("investment_holdings")
                .select("*");

            if (holdingError) throw holdingError;

            const {
                data: transactionRows,
                error: transactionError
            } = await supabase
                .from("investment_transactions")
                .select("*")
                .order("created_at", { ascending: false })
                .limit(50);

            if (transactionError) throw transactionError;

            // FORMAT ASSET DATA
            const formattedAssets = (assetRows || []).map(asset => ({
                ...asset,
                price: Number(asset.price),
                change: Number(asset.change || 0),
                risk: asset.risk || "Not specified",
                network: asset.network || "Off-chain simulation"
            }));

            // MAP ASSETS BY DATABASE ID
            const assetMap = new Map(
                formattedAssets.map(asset => [asset.id, asset])
            );

            setAssets(formattedAssets);

            // FORMAT USER HOLDINGS
            const formattedHoldings = (holdingRows || [])
                .map(row => {
                    const asset = assetMap.get(row.asset_id);

                    if (!asset) return null;

                    return {
                        id: asset.id,
                        name: asset.name,
                        symbol: asset.symbol,
                        category: asset.category,
                        quantity: Number(row.quantity),
                        averagePrice: Number(row.average_price)
                    };
                })
                .filter(Boolean);

            setHoldings(formattedHoldings);

            // FORMAT INVESTMENT TRANSACTIONS
            const formattedTransactions = (transactionRows || [])
                .map(row => {
                    const asset = assetMap.get(row.asset_id);

                    return {
                        id: row.id,
                        asset: asset?.name || row.asset_id,
                        symbol: asset?.symbol || row.asset_id,
                        category: asset?.category || "Investment",
                        action: row.action,
                        quantity: Number(row.quantity),
                        price: Number(row.price),
                        total: Number(row.total),
                        date: row.created_at,
                        status: row.status
                    };
                });

            setTransactions(formattedTransactions);

        } catch (err) {
            console.error("Investment data loading error:", err);

            setError(
                err.message || "Unable to load investment data from Supabase."
            );

        } finally {
            setLoading(false);
        }
    }, []);

    // LOAD DATA WHEN MARKETPLACE OPENS
    useEffect(() => {
        loadInvestmentData();
    }, [loadInvestmentData]);

    // SEARCH AND FILTER ASSETS
    const filteredAssets = useMemo(() => {
        const term = search.trim().toLowerCase();

        return assets.filter(asset => {
            const matchesCategory =
                category === "All" || asset.category === category;

            const matchesSearch =
                !term ||
                asset.name.toLowerCase().includes(term) ||
                asset.symbol.toLowerCase().includes(term);

            return matchesCategory && matchesSearch;
        });
    }, [assets, category, search]);

    // CALCULATE SIMULATED INVESTMENT VALUE
    const totalInvested = holdings.reduce(
        (sum, holding) =>
            sum + holding.quantity * holding.averagePrice,
        0
    );

    // OPEN BUY OR SELL MODAL
    const openTrade = (asset, tradeAction) => {
        setSelectedAsset(asset);
        setAction(tradeAction);
        setQuantity("1");
        setMessage("");
        setError("");
    };

    // CLOSE TRADE MODAL
    const closeTrade = () => {
        if (trading) return;

        setSelectedAsset(null);
        setError("");
    };

    // EXECUTE TRADE THROUGH SUPABASE RPC
    const executeTrade = async () => {
        const units = Number(quantity);

        if (
            !Number.isFinite(units) ||
            units <= 0 ||
            units > 1000000
        ) {
            setError("Enter a valid quantity greater than zero.");
            return;
        }

        if (!selectedAsset) return;

        setTrading(true);
        setError("");
        setMessage("");

        try {
            const {
                error: tradeError
            } = await supabase.rpc(
                "execute_investment_trade",
                {
                    p_asset_id: selectedAsset.id,
                    p_action: action,
                    p_quantity: units
                }
            );

            if (tradeError) throw tradeError;

            const tradedSymbol = selectedAsset.symbol;
            const tradedAction = action;

            // REFRESH HOLDINGS AND TRANSACTION HISTORY
            await loadInvestmentData();

            setMessage(
                `${tradedAction} simulation completed successfully: ${units} ${tradedSymbol}.`
            );

            setSelectedAsset(null);

        } catch (err) {
            console.error("Investment trade error:", err);

            setError(
                err.message ||
                "The investment transaction could not be completed."
            );

        } finally {
            setTrading(false);
        }
    };

    return (
        <div className="investment-market">

            {/* PAGE HEADER */}
            <div className="investment-heading">
                <div>
                    <span className="investment-eyebrow">
                        CPAY DIGITAL ASSETS
                    </span>

                    <h1>Investment Marketplace</h1>

                    <p>
                        Explore tokenized securities and illustrative
                        investment opportunities.
                    </p>
                </div>

                <span className="investment-demo-badge">
                    <ShieldCheck size={14} />
                    Sandbox Demo
                </span>
            </div>

            {/* DEMO NOTICE */}
            <div className="investment-notice">
                <ShieldCheck size={17} />

                <span>
                    Demo environment. Prices and securities are illustrative.
                    Purchases and sales update simulated holdings only.
                    No actual securities are issued or transferred.
                </span>
            </div>

            {/* LOADING AND ERROR STATES */}
            {loading && (
                <p className="investment-empty">
                    Loading investment data from Supabase...
                </p>
            )}

            {!loading && error && !selectedAsset && (
                <div className="investment-error">
                    {error}

                    <button
                        type="button"
                        onClick={loadInvestmentData}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* INVESTMENT STATISTICS */}
            <div className="investment-stats">

                <div className="investment-stat">
                    <span>Simulated invested value</span>

                    <strong>
                        ${formatMoney(totalInvested)}
                    </strong>
                </div>

                <div className="investment-stat">
                    <span>Asset positions</span>

                    <strong>{holdings.length}</strong>
                </div>

                <div className="investment-stat">
                    <span>Simulated transactions</span>

                    <strong>{transactions.length}</strong>
                </div>

            </div>

            {/* SEARCH AND FILTER */}
            <div className="investment-toolbar">

                <div className="investment-search">
                    <Search size={17} />

                    <input
                        type="search"
                        id="investment-search"
                        name="investmentSearch"
                        placeholder="Search assets or symbols..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />
                </div>

                <div className="investment-filters">
                    {CATEGORIES.map(item => (
                        <button
                            type="button"
                            key={item}
                            className={
                                category === item ? "selected" : ""
                            }
                            onClick={() => setCategory(item)}
                        >
                            {item}
                        </button>
                    ))}
                </div>

            </div>

            {/* SUCCESS MESSAGE */}
            {message && (
                <div className="investment-success">
                    {message}

                    <button
                        type="button"
                        onClick={() => setMessage("")}
                        aria-label="Dismiss message"
                    >
                        <X size={15} />
                    </button>
                </div>
            )}

            {/* INVESTMENT ASSET CATALOGUE */}
            <div className="investment-section-title">
                <div>
                    <h2>Explore investments</h2>

                    <p>
                        {filteredAssets.length} available demo assets
                    </p>
                </div>
            </div>

            <div className="investment-grid">

                {!loading && filteredAssets.length === 0 && !error && (
                    <p className="investment-empty">
                        No matching investment assets found.
                    </p>
                )}

                {filteredAssets.map(asset => {
                    const Icon =
                        CATEGORY_ICONS[asset.category] || Coins;

                    const owned = holdings.some(
                        item => item.id === asset.id
                    );

                    return (
                        <article
                            className="investment-card"
                            key={asset.id}
                        >

                            <div className="investment-card-top">

                                <div className="investment-asset-icon">
                                    <Icon size={21} />
                                </div>

                                <span className="investment-category">
                                    {asset.category}
                                </span>

                            </div>

                            <h3>{asset.name}</h3>

                            <span className="investment-symbol">
                                {asset.symbol}
                            </span>

                            <p className="investment-description">
                                {asset.description}
                            </p>

                            <div className="investment-price-row">

                                <strong>
                                    ${formatMoney(asset.price)}
                                </strong>

                                <span
                                    className={
                                        asset.change >= 0
                                            ? "positive"
                                            : "negative"
                                    }
                                >
                                    {asset.change >= 0
                                        ? <TrendingUp size={14} />
                                        : <TrendingDown size={14} />
                                    }

                                    {asset.change > 0 ? "+" : ""}
                                    {asset.change}%
                                </span>

                            </div>

                            {asset.coupon && (
                                <div className="investment-detail">
                                    Coupon: {asset.coupon}
                                    {" · "}
                                    Maturity: {asset.maturity || "N/A"}
                                </div>
                            )}

                            <div className="investment-risk">
                                <span>
                                    Risk: {asset.risk}
                                </span>

                                <span>Demo asset</span>
                            </div>

                            <div className="investment-actions">

                                <button
                                    type="button"
                                    className="investment-buy"
                                    disabled={loading || trading}
                                    onClick={() => openTrade(asset, "Buy")}
                                >
                                    <ShoppingCart size={15} />
                                    Buy
                                </button>

                                <button
                                    type="button"
                                    className="investment-sell"
                                    disabled={!owned || loading || trading}
                                    onClick={() => openTrade(asset, "Sell")}
                                >
                                    Sell
                                </button>

                            </div>

                        </article>
                    );
                })}

            </div>

            {/* USER INVESTMENT HOLDINGS */}
            <section className="investment-panel">

                <div className="investment-section-title">
                    <div>
                        <h2>My simulated investments</h2>

                        <p>Your sandbox asset positions</p>
                    </div>
                </div>

                {holdings.length === 0 ? (
                    <p className="investment-empty">
                        You have no simulated investments yet.
                        Select an asset above to begin.
                    </p>
                ) : (

                    <div className="investment-table-wrap">

                        <table className="investment-table">

                            <thead>
                                <tr>
                                    <th>Asset</th>
                                    <th>Category</th>
                                    <th>Units</th>
                                    <th>Average price</th>
                                    <th>Simulated value</th>
                                </tr>
                            </thead>

                            <tbody>
                                {holdings.map(item => {

                                    const current = assets.find(
                                        asset => asset.id === item.id
                                    );

                                    const currentPrice =
                                        current?.price || item.averagePrice;

                                    return (
                                        <tr key={item.id}>

                                            <td>
                                                <strong>{item.name}</strong>
                                                <small>{item.symbol}</small>
                                            </td>

                                            <td>{item.category}</td>

                                            <td>{item.quantity}</td>

                                            <td>
                                                ${formatMoney(item.averagePrice)}
                                            </td>

                                            <td>
                                                ${formatMoney(
                                                    item.quantity * currentPrice
                                                )}
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>

                    </div>
                )}

            </section>

            {/* INVESTMENT TRANSACTION HISTORY */}
            <section className="investment-panel">

                <div className="investment-section-title">
                    <div>
                        <h2>Investment activity</h2>

                        <p>
                            Recent simulated buy and sell operations
                        </p>
                    </div>
                </div>

                {transactions.length === 0 ? (
                    <p className="investment-empty">
                        No investment activity recorded yet.
                    </p>
                ) : (

                    <div className="investment-table-wrap">

                        <table className="investment-table">

                            <thead>
                                <tr>
                                    <th>Asset</th>
                                    <th>Action</th>
                                    <th>Units</th>
                                    <th>Total</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {transactions.map(item => (
                                    <tr key={item.id}>

                                        <td>
                                            <strong>{item.asset}</strong>
                                            <small>{item.symbol}</small>
                                        </td>

                                        <td>{item.action}</td>

                                        <td>{item.quantity}</td>

                                        <td>
                                            ${formatMoney(item.total)}
                                        </td>

                                        <td>
                                            {item.date
                                                ? new Date(item.date).toLocaleDateString()
                                                : "N/A"
                                            }
                                        </td>

                                        <td>
                                            <span className="investment-simulated-status">
                                                {item.status}
                                            </span>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </section>

            {/* BUY / SELL MODAL */}
            {selectedAsset && (
                <div className="investment-modal-backdrop">

                    <div
                        className="investment-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="investment-modal-title"
                    >

                        <button
                            type="button"
                            className="investment-modal-close"
                            onClick={closeTrade}
                            disabled={trading}
                            aria-label="Close trade dialog"
                        >
                            <X />
                        </button>

                        <span className="investment-eyebrow">
                            SANDBOX TRANSACTION
                        </span>

                        <h2 id="investment-modal-title">
                            {action} {selectedAsset.symbol}
                        </h2>

                        <p>{selectedAsset.name}</p>

                        <label htmlFor="investment-quantity">
                            Quantity
                        </label>

                        <input
                            id="investment-quantity"
                            name="investmentQuantity"
                            type="number"
                            min="0.000001"
                            max="1000000"
                            step="any"
                            value={quantity}
                            disabled={trading}
                            onChange={event => {
                                setQuantity(event.target.value);
                                setError("");
                            }}
                        />

                        <div className="investment-order-summary">

                            <span>Unit price</span>

                            <strong>
                                ${formatMoney(selectedAsset.price)}
                            </strong>

                            <span>Estimated total</span>

                            <strong>
                                ${formatMoney(
                                    Math.max(0, Number(quantity) || 0) *
                                    selectedAsset.price
                                )}
                            </strong>

                        </div>

                        {error && (
                            <p className="investment-error">
                                {error}
                            </p>
                        )}

                        <button
                            type="button"
                            className="investment-confirm"
                            onClick={executeTrade}
                            disabled={trading}
                        >
                            {trading
                                ? "Processing..."
                                : `Confirm simulated ${action.toLowerCase()}`
                            }
                        </button>

                        <p className="investment-modal-note">
                            This operation updates your CPAY demo
                            investment records in Supabase. It does not
                            move funds, issue securities, or execute
                            a blockchain transaction.
                        </p>

                    </div>

                </div>
            )}

        </div>
    );
}
