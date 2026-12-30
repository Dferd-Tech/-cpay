
import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin } from "../lib/supabaseAdmin.js";
import { checkPiAuthRateLimit } from "../lib/piRateLimit.js";

export default async function handler(req, res) {
        res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            error: "Method not allowed."
        });
    }
        // Apply distributed IP-based rate limiting.
    try {
        const rateLimit = await checkPiAuthRateLimit(req);

        res.setHeader(
            "RateLimit-Limit",
            "10"
        );

        res.setHeader(
            "RateLimit-Remaining",
            String(rateLimit.remaining)
        );

        if (!rateLimit.success) {
            const retryAfter = Math.max(
                1,
                Math.ceil((rateLimit.reset - Date.now()) / 1000)
            );

            res.setHeader("Retry-After", String(retryAfter));

            return res.status(429).json({
                success: false,
                error: "Too many authentication attempts. Please try again later."
            });
        }
    } catch (error) {
        console.error("Pi rate-limit service error:", error);

        return res.status(503).json({
            success: false,
            error: "Authentication service is temporarily unavailable."
        });
    }

    let newlyCreatedUserId = null;

    try {
const { accessToken } = req.body || {};
        if (
            typeof accessToken !== "string" ||
            accessToken.length < 10 ||
            accessToken.length > 4096
        ) {
            return res.status(400).json({
                success: false,
                error: "A valid Pi access token is required."
            });
        }

        // 1. Verify the Pi access token with Pi Network.
        const piResponse = await fetch(
            "https://api.minepi.com/v2/me",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    Accept: "application/json"
                },
                signal: AbortSignal.timeout(10000)
            }
        );

        if (!piResponse.ok) {
            return res.status(401).json({
                success: false,
                error: "Pi authentication verification failed."
            });
        }

        const piData = await piResponse.json();
        const verifiedUser = piData.user || piData;

        if (
            typeof verifiedUser.uid !== "string" ||
            !verifiedUser.uid ||
            typeof verifiedUser.username !== "string" ||
            !verifiedUser.username
        ) {
            return res.status(502).json({
                success: false,
                error: "Pi returned an invalid user response."
            });
        }

        const piUid = verifiedUser.uid;
        const piUsername = verifiedUser.username;

        // 2. Find an existing Pi identity mapping.
        const { data: identity, error: identityError } =
            await supabaseAdmin
                .from("pi_identities")
                .select("pi_uid, supabase_user_id")
                .eq("pi_uid", piUid)
                .maybeSingle();

        if (identityError) {
            throw identityError;
        }

        let supabaseUserId;

        if (identity) {
            // 3. Reuse the existing Supabase Auth user.
            const { data: userData, error: userError } =
                await supabaseAdmin.auth.admin.getUserById(
                    identity.supabase_user_id
                );

            if (userError || !userData?.user) {
                throw new Error(
                    "The linked Supabase user could not be retrieved."
                );
            }

            supabaseUserId = userData.user.id;

            // Keep the stored Pi username current.
            const { error: updateError } = await supabaseAdmin
                .from("pi_identities")
                .update({ pi_username: piUsername })
                .eq("pi_uid", piUid);

            if (updateError) {
                throw updateError;
            }

        } else {
            // 4. Generate a stable, private synthetic email.
            const uidHash = createHash("sha256")
                .update(piUid)
                .digest("hex");

            const syntheticEmail =
                `pi-${uidHash}@users.cpay.invalid`;

            // Generate a random password that is never exposed.
            const temporaryPassword =
                randomBytes(48).toString("base64url");

            // 5. Create a confirmed Supabase Auth account.
            const { data: createdData, error: createError } =
                await supabaseAdmin.auth.admin.createUser({
                    email: syntheticEmail,
                    password: temporaryPassword,
                    email_confirm: true,
                    user_metadata: {
                        full_name: piUsername,
                        provider: "pi"
                    }
                });

            if (createError || !createdData?.user) {
                throw createError || new Error(
                    "Could not create the Supabase user."
                );
            }

            supabaseUserId = createdData.user.id;
            newlyCreatedUserId = supabaseUserId;

            // 6. Save the verified Pi identity mapping.
            const { error: insertError } = await supabaseAdmin
                .from("pi_identities")
                .insert({
                    pi_uid: piUid,
                    supabase_user_id: supabaseUserId,
                    pi_username: piUsername
                });

            if (insertError) {
                throw insertError;
            }
        }

                // 7. Retrieve the Supabase user safely.
        const {
            data: authUserData,
            error: authUserError
        } = await supabaseAdmin.auth.admin.getUserById(
            supabaseUserId
        );

        if (authUserError || !authUserData?.user?.email) {
            throw authUserError || new Error(
                "The linked Supabase user email could not be retrieved."
            );
        }

        // 8. Generate a one-time Supabase magic-link token.
        const {
            data: linkData,
            error: linkError
        } = await supabaseAdmin.auth.admin.generateLink({
            type: "magiclink",
            email: authUserData.user.email
        });

        if (
            linkError ||
            !linkData?.properties?.hashed_token
        ) {
            throw linkError || new Error(
                "Could not generate the Supabase sign-in token."
            );
        }
        // The frontend exchanges this token with verifyOtp().
        return res.status(200).json({
            success: true,
            token_hash: linkData.properties.hashed_token,
            type: "magiclink",
            user: {
                uid: piUid,
                username: piUsername,
                provider: "pi"
            }
        });

    } catch (error) {
        console.error("Pi authentication error:", error);

        // Clean up a newly created account if setup failed.
        if (newlyCreatedUserId) {
            try {
                await supabaseAdmin.auth.admin.deleteUser(
                    newlyCreatedUserId
                );

                await supabaseAdmin
                    .from("pi_identities")
                    .delete()
                    .eq("supabase_user_id", newlyCreatedUserId);

            } catch (cleanupError) {
                console.error(
                    "Pi account cleanup error:",
                    cleanupError
                );
            }
        }

               return res.status(500).json({
            success: false,
            error: "Unable to complete Pi authentication."
        });
    }
}
