
const PI_SANDBOX = import.meta.env.VITE_PI_SANDBOX !== "false";

let piInitialized = false;

export function initializePi() {
    if (typeof window === "undefined") {
        throw new Error("Pi SDK requires a browser environment.");
    }

    if (!window.Pi) {
        throw new Error(
            "Pi SDK is unavailable. Open CPAY through the Pi Browser or Pi Sandbox."
        );
    }

    if (!piInitialized) {
        window.Pi.init({
            version: "2.0",
            sandbox: PI_SANDBOX
        });

        piInitialized = true;

        console.log(
            `CPAY Pi SDK initialized in ${PI_SANDBOX ? "Testnet" : "Mainnet"} mode.`
        );
    }

    return window.Pi;
}

export async function authenticateWithPi() {
    const Pi = initializePi();

    const authentication = await Pi.authenticate(
        ["username"],
        (payment) => {
            console.warn(
                "An incomplete Pi payment was detected:",
                payment?.identifier
            );
        }
    );

    if (!authentication?.accessToken) {
        throw new Error(
            "Pi authentication did not return a valid access token."
        );
    }

    return authentication;
}
