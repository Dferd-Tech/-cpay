
import {
    createDefaultAuthorizationCache,
    createDefaultChainSelector,
    createDefaultWalletNotFoundHandler,
    registerMwa
} from "@solana-mobile/wallet-standard-mobile";

registerMwa({
    appIdentity: {
        name: "CPAY",
        uri: window.location.origin
    },
    authorizationCache: createDefaultAuthorizationCache(),
    chains: ["solana:devnet"],
    chainSelector: createDefaultChainSelector(),
    onWalletNotFound: createDefaultWalletNotFoundHandler()
});
