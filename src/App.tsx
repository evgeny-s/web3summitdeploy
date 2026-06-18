import { useState, useEffect } from "react";
import { isInsideContainerSync } from "@parity/product-sdk-host";
import { useSignerState, signerManager, short } from "./utils.ts";
import Home from "./pages/Home.tsx";
import SoloGame from "./pages/SoloGame.tsx";

type View = { page: "home" } | { page: "solo" };
type Theme = "neon" | "arcade";

export default function App() {
    const { status, accounts, selectedAccount, error } = useSignerState();

    // Retro theme toggle — persisted so it survives reloads.
    const [theme, setTheme] = useState<Theme>(
        () => (localStorage.getItem("rps-theme") as Theme) || "neon",
    );
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("rps-theme", theme);
    }, [theme]);
    const toggleTheme = () => setTheme(t => (t === "neon" ? "arcade" : "neon"));

    useEffect(() => {
        signerManager.connect(isInsideContainerSync() ? "host" : "dev").then(result => {
            if (result.ok && result.value.length > 0) {
                signerManager.selectAccount(result.value[0].address);
            }
        });
    }, []);

    const account = selectedAccount;
    const [view, setView] = useState<View>({ page: "home" });
    const [refreshKey, setRefreshKey] = useState(0);

    if (status === "connecting") {
        return <div className="spinner">Connecting wallet...</div>;
    }

    const goHome = () => {
        setRefreshKey(k => k + 1);
        setView({ page: "home" });
    };

    return (
        <>
            <header>
                <h1 onClick={goHome} style={{ cursor: "pointer" }}>RPS</h1>
                <div className="header-right">
                    <button
                        className="theme-toggle"
                        onClick={toggleTheme}
                        title="Switch retro theme"
                    >
                        {theme === "neon" ? "◐ NEON" : "◑ ARCADE"}
                    </button>
                    {accounts.length > 0 ? (
                        <select
                            className="account-select"
                            value={account?.address ?? ""}
                            onChange={e => signerManager.selectAccount(e.target.value)}
                        >
                            {accounts.map(acc => (
                                <option key={acc.address} value={acc.address}>
                                    {acc.name ?? short(acc.address)} ({acc.source})
                                </option>
                            ))}
                        </select>
                    ) : (
                        <span className="account-select">{error?.message ?? "No accounts"}</span>
                    )}
                </div>
            </header>

            {view.page !== "home" && (
                <button className="back-btn" onClick={goHome}>
                    &larr; Back
                </button>
            )}

            {view.page === "home" && (
                <Home
                    account={account}
                    refreshKey={refreshKey}
                    onSolo={() => setView({ page: "solo" })}
                />
            )}

            {view.page === "solo" && account && (
                <SoloGame account={account} onDone={goHome} />
            )}

            {view.page === "solo" && !account && (
                <div className="empty">Please connect a wallet to play.</div>
            )}
        </>
    );
}
