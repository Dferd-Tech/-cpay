
import Brand from "./Brand";
import { useState } from "react";
import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    UserRound,
    ShieldCheck
} from "lucide-react";
import { supabase } from "./supabase";
import "./AuthPage.css";

export default function AuthPage() {
    const [mode, setMode] = useState("login");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            if (mode === "register") {
                if (!fullName.trim()) {
                    throw new Error("Please enter your full name.");
                }

                if (password.length < 8) {
                    throw new Error("Password must contain at least 8 characters.");
                }

                const { data, error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                    options: {
                        data: { full_name: fullName.trim() }
                    }
                });

                if (error) throw error;

                if (data.session) {
                    setMessage("Account created successfully. Welcome to CPAY!");
                } else {
                    setMessage(
                        "Account created. Please check your email to verify your account before logging in."
                    );
                    setMode("login");
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password
                });

                if (error) throw error;
            }
        } catch (err) {
            setError(err.message || "Authentication failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setError("");
        setMessage("");
    };

    return (
        <main className="auth-screen">
            <div className="auth-card">

                <div className="auth-brand">
                    <Brand />
                </div>

                <div className="auth-security">
                    <ShieldCheck size={16} />
                    <span>Secure digital finance workspace</span>
                </div>

                <div className="auth-heading">
                    <h1>
                        {mode === "login"
                            ? "Welcome back"
                            : "Create your account"}
                        <span className="accent">.</span>
                    </h1>

                    <p>
                        {mode === "login"
                            ? "Sign in to access your CPAY workspace."
                            : "Join CPAY and access your financial workspace."}
                    </p>
                </div>

                <div className="auth-tabs">
                    <button
                        type="button"
                        className={mode === "login" ? "selected" : ""}
                        onClick={() => switchMode("login")}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        className={mode === "register" ? "selected" : ""}
                        onClick={() => switchMode("register")}
                    >
                        Create account
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">

                    {mode === "register" && (
                        <label>
                            Full name

                            <div className="auth-input-wrap">
                                <UserRound size={18} />

                                <input
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                />
                            </div>
                        </label>
                    )}

                    <label>
                        Email address

                        <div className="auth-input-wrap">
                            <Mail size={18} />

                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </label>

                    <label>
                        Password

                        <div className="auth-input-wrap">
                            <LockKeyhole size={18} />

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={8}
                                required
                            />

                            <button
                                type="button"
                                className="auth-eye-button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />}
                            </button>
                        </div>
                    </label>

                    {error && (
                        <div className="auth-message error" role="alert">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="auth-message success" role="status">
                            {message}
                        </div>
                    )}

                    <button
                        className="auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        <span>
                            {loading
                                ? "Please wait..."
                                : mode === "login"
                                    ? "Sign in to CPAY"
                                    : "Create CPAY account"}
                        </span>

                        {!loading && <ArrowRight size={19} />}
                    </button>
                </form>

                <p className="auth-switch">
                    {mode === "login"
                        ? "New to CPAY?"
                        : "Already have an account?"}

                    <button
                        type="button"
                        onClick={() =>
                            switchMode(mode === "login" ? "register" : "login")
                        }
                    >
                        {mode === "login"
                            ? "Create an account"
                            : "Sign in"}
                    </button>
                </p>

                <div className="auth-footer">
                    <LockKeyhole size={14} />
                    <span>
                        Your authentication is managed securely by Supabase.
                    </span>
                </div>

            </div>
        </main>
    );
}
