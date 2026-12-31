
import { supabaseAdmin } from "./supabaseAdmin.js";

export async function getAuthenticatedUser(req) {
    const authorization = req.headers?.authorization;

    if (
        typeof authorization !== "string" ||
        !authorization.startsWith("Bearer ")
    ) {
        return null;
    }

    const accessToken = authorization.slice(7).trim();

    if (!accessToken) {
        return null;
    }

    const { data, error } =
        await supabaseAdmin.auth.getUser(accessToken);

    if (error || !data?.user) {
        return null;
    }

    return data.user;
}
