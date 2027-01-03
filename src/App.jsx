import PollarStatus from "./components/PollarStatus";
import SendSol from "./components/SendSol.jsx";
import Brand from "./Brand";
import { useEffect, useMemo, useState } from "react";
import TransactionHistory from "./components/TransactionHistory.jsx";
import InvestmentMarketplace from "./components/InvestmentMarketplace";
import NetworkSelector from "./components/NetworkSelector.jsx";
import LegalPage from "./LegalPage";
import {
  LayoutDashboard, Wallet, ArrowLeftRight, ChartNoAxesCombined,
  ShieldCheck, Settings, Bell, ChevronDown, Plus,
  ArrowUpRight, ArrowDownLeft, Eye, EyeOff, Bitcoin,
  CircleDollarSign, Landmark, Menu, X, Activity,
  Clock3, CheckCircle2, Copy, LockKeyhole, LogOut,
  Sun, Moon
} from "lucide-react";

import {
  AreaChart, Area, XAxis, Tooltip, ResponsiveContainer
} from "recharts";

import "./App.css";
import AuthPage from "./AuthPage";
import { useAuth } from "./AuthContext";
import WalletConnect from "./components/WalletConnect";
import CPayPay from "./components/CPayPay";
import AIResearch from "./components/AIResearch";
import VoiceAI from "./components/VoiceAI";

const assets = [
  { name: "US Dollar", symbol: "USD", amount: "12,400.00", value: 12400, change: "+0.00%", holder: "Meridian Bank", icon: CircleDollarSign, type: "Cash" },
  { name: "USD Coin", symbol: "USDC", amount: "6,250.00", value: 6250, change: "+0.01%", holder: "On-chain wallet", icon: CircleDollarSign, type: "Crypto" },
  { name: "Bitcoin", symbol: "BTC", amount: "9,120.40", value: 9120.40, change: "+1.8%", holder: "On-chain wallet", icon: Bitcoin, type: "Crypto" },
  { name: "Ethereum", symbol: "ETH", amount: "4,310.72", value: 4310.72, change: "-0.6%", holder: "On-chain wallet", icon: Activity, type: "Crypto" },
  { name: "Tokenized 3-month T-bill", symbol: "TBILL", amount: "9,979.00", value: 9979, change: "+0.04%", holder: "Custodian", icon: Landmark, type: "Securities" },
  { name: "Tokenized S&P 500 ETF", symbol: "SPX", amount: "6,200.00", value: 6200, change: "+0.7%", holder: "Custodian", icon: ChartNoAxesCombined, type: "Securities" }
];

const transactions = [
  { name: "Bitcoin purchase", date: "Nov 20, 2026", type: "Buy", amount: "$1,200.00", status: "Settled" },
  { name: "USDC transfer", date: "Nov 19, 2026", type: "Transfer", amount: "$450.00", status: "Processing" },
  { name: "T-bill purchase", date: "Nov 18, 2026", type: "Buy", amount: "$2,000.00", status: "Settled" },
  { name: "Ethereum purchase", date: "Nov 17, 2026", type: "Buy", amount: "$750.00", status: "Settled" }
];

const chartData = [
  { day: "Mon", value: 39000 },
  { day: "Tue", value: 40500 },
  { day: "Wed", value: 39800 },
  { day: "Thu", value: 42100 },
  { day: "Fri", value: 41400 },
  { day: "Sat", value: 44900 },
  { day: "Sun", value: 48260 }
];

const settlement = [
  ["Order placed", "You", "0 seconds"],
  ["Matched", "Broker-dealer", "2 seconds"],
  ["Cleared", "Clearing agent", "41 seconds"],
  ["Custodian confirmed", "Custodian", "Completed"],
  ["Token minted on-chain", "4 of 12 confirmations", "Processing"],
  ["Settled", "CPAY ledger", "Pending"]
];

function Dashboard({ user, onSignOut }) {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("cpay-theme");
    return savedTheme === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cpay-theme", theme);
  }, [theme]);

  const [active, setActive] = useState("Overview");
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [address, setAddress] = useState("");
  const [checkedAddress, setCheckedAddress] = useState(false);
  const [copied, setCopied] = useState(false);

  const total = assets.reduce((sum, item) => sum + item.value, 0);

  const filteredAssets = useMemo(
    () => filter === "All"
      ? assets
      : assets.filter(a => a.type === filter),
    [filter]
  );

  const validAddress = /^0x[a-fA-F0-9]{40}$/.test(address.trim());

  const navigate = (page) => {
    setActive(page);
    setMobileOpen(false);
  };

  const money = (value) => hidden
    ? "••••••"
    : "$" + value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

  const checkAddress = () => setCheckedAddress(true);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        "0x71C7A9B4E3F2810D6C5B4A3928170E6F12D8976F"
      );
      setCopied(true);
    } catch (error) {
      console.error("Copy failed:", error);
      alert("Unable to copy address. Please copy it manually.");
    }
  };

  // SIDEBAR
  const sidebar = (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="sidebar-logo">
          <Brand />
        </div>

        <button
          className="mobile-close"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
        >
          <X />
        </button>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      <nav>
        {[
          { name: "Overview", icon: LayoutDashboard },
          { name: "Portfolio", icon: ChartNoAxesCombined },
          { name: "Investments", icon: ChartNoAxesCombined },
          { name: "Wallet", icon: Wallet },
          { name: "Transactions", icon: ArrowLeftRight },
          { name: "AI Research", icon: Activity },
          { name: "Voice AI", icon: Activity }
        ].map(item => (
          <button
            key={item.name}
            className={`nav-item ${active === item.name ? "active" : ""}`}
            onClick={() => navigate(item.name)}
          >
            <item.icon size={19} />
            <span>{item.name}</span>
            {item.name === "Transactions" && (
              <span className="nav-count">4</span>
            )}
          </button>
        ))}
      </nav>

      <div className="workspace-label security-label">
        PREFERENCES
      </div>

      <nav>
        <button
          className={`nav-item ${active === "Security" ? "active" : ""}`}
          onClick={() => navigate("Security")}
        >
          <ShieldCheck size={19} />
          <span>Security</span>
        </button>

        <button
          className={`nav-item ${active === "Settings" ? "active" : ""}`}
          onClick={() => navigate("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon">
            <ShieldCheck size={20} />
          </div>

          <strong>Your assets, protected.</strong>

          <p>
            Security and custody transparency built into CPAY.
          </p>

          <button onClick={() => navigate("Security")}>
            Security centre <ArrowUpRight size={14} />
          </button>
        </div>
                <div className="sidebar-legal-links">
          <a href="/privacy-policy">Privacy Policy</a>
          <span>·</span>
          <a href="/terms-of-service">Terms of Service</a>
        </div>

        <div className="profile">
          <div className="avatar">
            {(user?.user_metadata?.full_name || user?.email || "CP")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>
              {user?.user_metadata?.full_name || "CPAY User"}
            </strong>
            <span>{user?.email}</span>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );

  // TOP NAVIGATION
  const header = (
    <header className="topbar">
      <button
        className="mobile-menu"
        onClick={() => setMobileOpen(true)}
      >
        <Menu />
      </button>

      <div className="breadcrumb">
        Workspace <span>/</span> <strong>{active}</strong>
      </div>

      <div className="topbar-actions">
        <NetworkSelector />

        <button
          type="button"
          className="theme-toggle"
          onClick={() =>
            setTheme(current => current === "dark" ? "light" : "dark")
          }
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <Sun size={17} />
          ) : (
            <Moon size={17} />
          )}

          <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
        </button>

        <div className="sandbox-pill">
          <span /> Sandbox environment
        </div>

        <button className="icon-button" title="Notifications">
          <Bell size={19} />
          <i />
        </button>

       <div className="account-menu">
  <button
    type="button"
    className="top-avatar"
    onClick={() => setProfileMenuOpen(open => !open)}
    aria-label="Open account menu"
    aria-expanded={profileMenuOpen}
    title="Account"
  >
    {(user?.user_metadata?.full_name || user?.email || "DF")
      .slice(0, 2)
      .toUpperCase()}
  </button>

  {profileMenuOpen && (
    <div className="account-dropdown">
      <div className="account-dropdown-info">
        <strong>
          {user?.user_metadata?.full_name || "CPAY User"}
        </strong>
        <span>{user?.email}</span>
      </div>

      <button
        type="button"
        className="account-dropdown-signout"
        onClick={() => {
          setProfileMenuOpen(false);
          onSignOut();
        }}
      >
        <LogOut size={17} />
        <span>Sign out</span>
      </button>
    </div>
  )}
</div>
      </div>
    </header>
  );

  // OVERVIEW PAGE
  const overview = (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            THURSDAY, NOVEMBER 20, 2026
          </div>

          <h1>
            Welcome back<span className="accent">.</span>
          </h1>

          <p>
            Here's what's happening with your money today.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("Wallet")}
        >
          <Plus size={17} /> Add funds
        </button>
      </div>

      <div className="stats-grid">
        <div className="balance-card">
          <div className="card-top">
            <span>Total net worth</span>

            <button onClick={() => setHidden(!hidden)}>
              {hidden
                ? <EyeOff size={18} />
                : <Eye size={18} />
              }
            </button>
          </div>

          <h2>{money(total)}</h2>

          <div className="balance-change">
            <span>↑ 2.84%</span>
            <small>vs. last month</small>
          </div>

          <div className="balance-footer">
            <span>ALL ASSETS COMBINED</span>
            <span>USD <ChevronDown size={13} /></span>
          </div>
        </div>

        {[
          {
            label: "Cash balance",
            value: 12400,
            icon: CircleDollarSign,
            color: "green",
            sub: "Bank custody"
          },
          {
            label: "Crypto assets",
            value: 19681.12,
            icon: Bitcoin,
            color: "orange",
            sub: "On-chain wallet"
          },
          {
            label: "Securities",
            value: 16179,
            icon: Landmark,
            color: "purple",
            sub: "Custodian held"
          }
        ].map(card => (
          <div className="stat-card" key={card.label}>
            <div className={`stat-icon ${card.color}`}>
              <card.icon size={20} />
            </div>

            <span className="stat-label">{card.label}</span>

            <h3>{money(card.value)}</h3>

            <small>{card.sub}</small>
          </div>
        ))}
      </div>

      <div className="content-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Portfolio performance</h3>
              <p>Your portfolio value over time</p>
            </div>

            <span className="period-select">
              7 days <ChevronDown size={14} />
            </span>
          </div>

          <div className="chart-summary">
            <strong>{money(total)}</strong>
            <span>+2.84%</span>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient
                    id="chartFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#27C994"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="100%"
                      stopColor="#27C994"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: theme === "light" ? "#64748b" : "#82909D",
                    fontSize: 11
                  }}
                />

                <Tooltip
                  formatter={v => money(v)}
                  contentStyle={{
                    background: theme === "light" ? "#ffffff" : "#15212B",
                    color: theme === "light" ? "#172033" : "#edf3f5",
                    border: theme === "light"
                      ? "1px solid #e5eaf0"
                      : "1px solid #293846",
                    borderRadius: 10
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#27C994"
                  strokeWidth={2.5}
                  fill="url(#chartFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel allocation-panel">
          <div className="panel-heading">
            <div>
              <h3>Asset allocation</h3>
              <p>How your wealth is distributed</p>
            </div>
          </div>

          {[
            { name: "Cash", amount: 12400, percent: 25.7, color: "#27C994" },
            { name: "Crypto", amount: 19681.12, percent: 40.8, color: "#F3A94B" },
            { name: "Securities", amount: 16179, percent: 33.5, color: "#9D83F6" }
          ].map(a => (
            <div className="allocation-item" key={a.name}>
              <div className="allocation-title">
                <span>
                  <i style={{ background: a.color }} />
                  {a.name}
                </span>

                <strong>{a.percent}%</strong>
              </div>

              <div className="allocation-track">
                <div
                  style={{
                    width: `${a.percent}%`,
                    background: a.color
                  }}
                />
              </div>

              <small>{money(a.amount)}</small>
            </div>
          ))}
        </section>
      </div>

      <section className="panel assets-panel">
        <div className="panel-heading">
          <div>
            <h3>Your assets</h3>
            <p>Everything you own, in one place.</p>
          </div>

          <button
            className="text-button"
            onClick={() => navigate("Portfolio")}
          >
            View all <ArrowUpRight size={15} />
          </button>
        </div>

        <AssetRows items={assets.slice(0, 4)} money={money} />
      </section>

      {/* UPCOMING INTEGRATIONS */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Upcoming integrations</h3>
            <p>New capabilities coming to the CPAY ecosystem.</p>
          </div>

          <span className="status-badge warning">Coming Soon</span>
        </div>

        <div className="security-grid">
          <div className="panel security-item">
            <div className="stat-icon green">
              <Activity size={22} />
            </div>

            <h3>ElevenLabs Voice AI</h3>

            <p>
              AI-powered voice interaction and intelligent
              voice assistance within the CPAY ecosystem.
            </p>

            <span className="status-badge warning">
              Integration in progress
            </span>
          </div>

          <div className="panel security-item">
            <div className="stat-icon green">
              <CircleDollarSign size={22} />
            </div>

            <h3>Pollar Payments</h3>

            <p>
              Payment processing and checkout capabilities
              through the planned Pollar.xyz integration.
            </p>

            <span className="status-badge warning">
              Awaiting developer access
            </span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Recent transactions</h3>
            <p>Your latest account activity</p>
          </div>

          <button
            className="text-button"
            onClick={() => navigate("Transactions")}
          >
            View all <ArrowUpRight size={15} />
          </button>
        </div>

        <TransactionRows />
      </section>
    </>
  );

  // PORTFOLIO PAGE
  const portfolio = (
    <>
      <PageHeading
        title="Your portfolio"
        subtitle="All your assets, in one consolidated view."
      />

      <div className="stats-grid single-stat">
        <div className="balance-card">
          <div className="card-top">
            <span>Total portfolio value</span>
            <Eye size={18} />
          </div>

          <h2>{money(total)}</h2>

          <div className="balance-change">
            <span>↑ 2.84%</span>
            <small>vs. last month</small>
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Asset positions</h3>
            <p>Custody and ownership transparency</p>
          </div>
        </div>

        <div className="filter-tabs">
          {["All", "Cash", "Crypto", "Securities"].map(f => (
            <button
              className={filter === f ? "selected" : ""}
              key={f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <AssetRows items={filteredAssets} money={money} />
      </section>
    </>
  );

  // INVESTMENTS PAGE
  const investments = (
    <>
      <PageHeading
        title="Investment marketplace"
        subtitle="Explore simulated stocks, bonds, investment funds, and tokenized real-world assets."
      />

      <InvestmentMarketplace />
    </>
  );

  // WALLET PAGE
  const wallet = (
    <>
      <PageHeading
        title="Wallet"
        subtitle="Manage your digital asset addresses and transfers."
      />

      <section className="panel" style={{ marginBottom: "20px" }}>
        <div className="panel-heading">
          <div>
            <h3>Connect Solana Wallet</h3>
            <p>
              Connect Phantom to access your CPAY Devnet wallet.
            </p>
          </div>
          <span className="status-badge success">Solana Devnet</span>
        </div>
        <WalletConnect />
        <PollarStatus />
      </section>

      <CPayPay />

      <SendSol />

      <TransactionHistory />

      <div className="wallet-grid">
        <div className="panel wallet-balance">
          <div className="stat-icon green">
            <Wallet />
          </div>

          <p>Available wallet balance</p>

          <h2>{money(15561.12)}</h2>

          <span>Sample wallet balance</span>

          <div className="wallet-buttons">
            <button
              className="primary-button"
              onClick={() => alert("Demo only: real deposits are not enabled.")}
            >
              <ArrowDownLeft size={16} /> Receive
            </button>

            <button
              className="secondary-button"
              onClick={() => alert("Demo only: real transfers are not enabled.")}
            >
              <ArrowUpRight size={16} /> Send
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Wallet address</h3>
              <p>Ethereum-compatible address</p>
            </div>

            <span className="status-badge success">Demo</span>
          </div>

          <div className="address-box">
            0x71C7A9B4E3F2810D6C5B4A3928170E6F12D8976F
          </div>

          <button
            className="secondary-button copy-button"
            onClick={copyAddress}
          >
            <Copy size={15} />
            {copied ? "Copied" : "Copy address"}
          </button>

          <div className="divider" />

          <h3>Address verification</h3>

          <p className="muted">
            Check an Ethereum-style address format before sending.
          </p>

          <input
            className="address-input"
            value={address}
            onChange={e => {
              setAddress(e.target.value);
              setCheckedAddress(false);
            }}
            placeholder="0x..."
          />

          <button
            className="primary-button verify-button"
            onClick={checkAddress}
          >
            Check address
          </button>

          {checkedAddress && (
            <div className={`address-result ${validAddress ? "valid" : "invalid"}`}>
              {validAddress
                ? "Valid Ethereum address format."
                : "Invalid address format. Enter 0x followed by 40 hexadecimal characters."
              }
            </div>
          )}
        </div>
      </div>
    </>
  );

  // TRANSACTIONS PAGE
  const txPage = (
    <>
      <PageHeading
        title="Transactions"
        subtitle="Follow every order from placement to settlement."
      />

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Transaction history</h3>
            <p>All your recent account activity</p>
          </div>

          <button
            className="secondary-button"
            onClick={() => alert("CSV export will be connected to the backend.")}
          >
            Export CSV
          </button>
        </div>

        <TransactionRows />
      </section>

      <section className="panel settlement-panel">
        <div className="panel-heading">
          <div>
            <h3>Settlement tracker</h3>
            <p>Sample T-bill token order · 12 units</p>
          </div>

          <span className="status-badge warning">
            Processing
          </span>
        </div>

        <div className="timeline">
          {settlement.map((s, i) => (
            <div className="timeline-item" key={s[0]}>
              <div className={`timeline-marker ${i < 4 ? "complete" : i === 4 ? "current" : ""}`}>
                {i < 4
                  ? <CheckCircle2 size={15} />
                  : i === 4
                    ? <Clock3 size={15} />
                    : i + 1
                }
              </div>

              <div className="timeline-content">
                <strong>{s[0]}</strong>
                <span>{s[1]}</span>
              </div>

              <small>{s[2]}</small>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  // SECURITY PAGE
  const security = (
    <>
      <PageHeading
        title="Security centre"
        subtitle="Transparency and protection for your account."
      />

      <div className="security-score">
        <div className="stat-icon green">
          <ShieldCheck />
        </div>

        <div>
          <span>ACCOUNT SECURITY</span>
          <h2>Strong protection</h2>
          <p>Illustrative sandbox security status</p>
        </div>

        <span className="status-badge success">Demo</span>
      </div>

      <div className="security-grid">
        {[
          [
            "Two-factor authentication",
            "Protect your account with an additional verification step.",
            "Designed"
          ],
          [
            "Recovery phrase",
            "Keep your wallet recovery information secure.",
            "Not configured"
          ],
          [
            "Trusted devices",
            "Review devices signed into your account.",
            "Demo"
          ],
          [
            "Address verification",
            "Check destination address formats before sending.",
            "Available"
          ]
        ].map(item => (
          <div className="panel security-item" key={item[0]}>
            <div className="stat-icon green">
              <LockKeyhole />
            </div>

            <h3>{item[0]}</h3>

            <p>{item[1]}</p>

            <span className="status-badge success">
              {item[2]}
            </span>
          </div>
        ))}
      </div>
    </>
  );

  // SETTINGS PAGE
  const settings = (
    <>
      <PageHeading
        title="Settings"
        subtitle="Manage your CPAY profile and preferences."
      />

      <section className="panel settings-panel">
        <h3>Profile information</h3>

        <label>
          Full name
          <input
            defaultValue={
              user?.user_metadata?.full_name || "CPAY User"
            }
          />
        </label>

        <label>
          Email address
          <input
            defaultValue={user?.email || ""}
            readOnly
          />
        </label>

        <label>
          Preferred currency
          <select defaultValue="USD">
            <option>USD</option>
            <option>NGN</option>
            <option>EUR</option>
            <option>GBP</option>
          </select>
        </label>

        <button
          className="primary-button"
          onClick={() => alert("Demo settings only. Backend saving is not connected.")}
        >
          Save changes
        </button>
      </section>
    </>
  );

  // PAGE ROUTING
  const pages = {
    Overview: overview,
    Portfolio: portfolio,
    Investments: investments,
    Wallet: wallet,
    Transactions: txPage,
    "AI Research": <AIResearch />,
    "Voice AI": <VoiceAI />,
    Security: security,
    Settings: settings
  };

  return (
    <div className="app-shell">
      {sidebar}

      {mobileOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <main className="main-area">
        {header}

        <div className="page-content">
          <div className="sandbox-notice">
            <ShieldCheck size={16} />

            <span>
              <strong>Sandbox mode:</strong> All balances and transactions
              are sample data. No real funds or securities are held.
            </span>
          </div>

          {pages[active]}

          <footer className="footer">
            <span>© 2026 CPAY. All rights reserved.</span>
            <span>Sandbox prototype · Built for transparency.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

// PAGE HEADING
function PageHeading({ title, subtitle }) {
  return (
    <div className="welcome-row page-heading">
      <div>
        <div className="eyebrow">CPAY WORKSPACE</div>

        <h1>
          {title}<span className="accent">.</span>
        </h1>

        <p>{subtitle}</p>
      </div>
    </div>
  );
}

// ASSET TABLE
function AssetRows({ items, money }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>ASSET</th>
            <th>HELD BY</th>
            <th>VALUE</th>
            <th>24H CHANGE</th>
          </tr>
        </thead>

        <tbody>
          {items.map(a => (
            <tr key={a.symbol}>
              <td>
                <div className="asset-name">
                  <div className="asset-icon">
                    <a.icon size={18} />
                  </div>

                  <div>
                    <strong>{a.name}</strong>
                    <small>{a.symbol}</small>
                  </div>
                </div>
              </td>

              <td className="muted">{a.holder}</td>

              <td className="value-cell">
                {money(a.value)}
              </td>

              <td className={a.change.startsWith("-") ? "negative" : "positive"}>
                {a.change}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// TRANSACTION TABLE
function TransactionRows() {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>DATE</th>
            <th>TYPE</th>
            <th>AMOUNT</th>
            <th>STATUS</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((t, i) => (
            <tr key={i}>
              <td>
                <div className="transaction-name">
                  <div className="transaction-icon">
                    <ArrowLeftRight size={16} />
                  </div>

                  <strong>{t.name}</strong>
                </div>
              </td>

              <td className="muted">{t.date}</td>

              <td>{t.type}</td>

              <td className="value-cell">{t.amount}</td>

              <td>
                <span className={`status-badge ${t.status === "Settled" ? "success" : "warning"}`}>
                  {t.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


// MAIN APPLICATION
function App() {
  const { user, loading, signOut } = useAuth();

  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase();

  if (path === "/privacy-policy" || path === "/terms-of-service") {
    return <LegalPage />;
  }

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-brand-icon">C</div>
        <p>Loading CPAY...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <Dashboard
      user={user}
      onSignOut={async () => {
        try {
          await signOut();
        } catch (error) {
          console.error("Sign out failed:", error);
          alert("Unable to sign out. Please try again.");
        }
      }}
    />
  );
}

export default App;
