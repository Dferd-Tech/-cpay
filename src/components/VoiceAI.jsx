
import { useEffect, useState } from "react";
import { Activity, Play, Volume2, Loader2 } from "lucide-react";
import { supabase } from "../supabase.js";

export default function VoiceAI() {
    const [text, setText] = useState(
        "Welcome to CPAY. Your digital finance experience starts here."
    );
    const [audioUrl, setAudioUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
            }
        };
    }, [audioUrl]);

    const generateVoice = async () => {
        if (!text.trim()) {
            setError("Please enter text to generate voice.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const { data, error: sessionError } =
                await supabase.auth.getSession();

            if (sessionError) {
                throw new Error("Unable to verify your session. Please sign in again.");
            }

            const accessToken = data?.session?.access_token;

            if (!accessToken) {
                throw new Error("Please sign in to CPAY before generating voice.");
            }

            const response = await fetch("/api/elevenlabs-voice", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`
                },
                body: JSON.stringify({
                    text: text.trim()
                })
            });

            if (!response.ok) {
                let message = "Voice generation failed.";

                try {
                    const result = await response.json();
                    message = result.error || message;
                } catch {
                    // Response was not JSON.
                }

                throw new Error(message);
            }

            const audioBlob = await response.blob();

            if (!audioBlob.size) {
                throw new Error("No audio was returned.");
            }

            const newAudioUrl = URL.createObjectURL(audioBlob);

            setAudioUrl(previousUrl => {
                if (previousUrl) {
                    URL.revokeObjectURL(previousUrl);
                }

                return newAudioUrl;
            });

        } catch (err) {
            setError(err.message || "Unable to generate voice.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="panel">
            <div className="panel-heading">
                <div>
                    <h3>CPAY Voice AI</h3>
                    <p>
                        Generate natural speech using ElevenLabs AI.
                    </p>
                </div>

                <span className="status-badge success">
                    <Activity size={13} /> Connected endpoint
                </span>
            </div>

            <div className="voice-ai-content">
                <label htmlFor="voice-text">
                    Enter your message
                </label>

                <textarea
                    id="voice-text"
                    value={text}
                    onChange={event => setText(event.target.value)}
                    maxLength={1000}
                    rows={5}
                    placeholder="Type something for CPAY Voice AI to speak..."
                    style={{
                        width: "100%",
                        padding: "14px",
                        marginTop: "10px",
                        marginBottom: "12px",
                        borderRadius: "10px",
                        resize: "vertical",
                        font: "inherit",
                        background: "var(--panel-bg, transparent)",
                        color: "inherit",
                        border: "1px solid var(--border-color, #555)"
                    }}
                />

                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    flexWrap: "wrap"
                }}>
                    <small>{text.length}/1000 characters</small>

                    <button
                        type="button"
                        className="primary-button"
                        onClick={generateVoice}
                        disabled={loading || !text.trim()}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={17} />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Volume2 size={17} />
                                Generate Voice
                            </>
                        )}
                    </button>
                </div>

                {error && (
                    <p style={{ color: "#ef6464", marginTop: "14px" }}>
                        {error}
                    </p>
                )}

                {audioUrl && (
                    <div style={{ marginTop: "22px" }}>
                        <h4>
                            <Play size={16} /> Generated CPAY Voice
                        </h4>

                        <audio
                            controls
                            src={audioUrl}
                            style={{ width: "100%", marginTop: "10px" }}
                        >
                            Your browser does not support audio playback.
                        </audio>
                    </div>
                )}
            </div>
        </section>
    );
}
