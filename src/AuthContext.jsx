
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { supabase } from "./supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        let authEventReceived = false;

        // Listen for authentication changes first.
        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((event, session) => {
            authEventReceived = true;

            if (mounted) {
                setUser(session?.user ?? null);
                setLoading(false);
            }
        });

        // Retrieve the existing login session.
        const loadSession = async () => {
            try {
                const { data, error } = await supabase.auth.getSession();

                if (!mounted) return;

                if (error) {
                    console.error("Session error:", error);
                    setLoading(false);
                    return;
                }

                // Do not overwrite a newer authentication event.
                if (!authEventReceived) {
                    setUser(data?.session?.user ?? null);
                }

                setLoading(false);

            } catch (error) {
                console.error("Session initialization error:", error);

                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadSession();

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            throw error;
        }
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, signOut }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
