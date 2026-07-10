import {useEffect, useState} from "react";
import {PLATFORMS} from "../assets/assets.tsx";
import {PlusIcon} from "lucide-react";
import AccountList from "../components/AccountList.tsx";
import PlatformPickerModal from "../components/PlatformPickerModal.tsx";
import toast from "react-hot-toast";
import api from "../api/axios.ts";

const Accounts = () => {

    const [accounts, setAccounts] = useState<any[]>([])
    const [connecting, setConnecting] = useState<string | null>(null)
    const [showPlatformPicker, setShowPlatformPicker] = useState(false)

    const fetchAccounts = async (isSync: boolean = false, platform?: string | null, successMsg?: string) => {
        try {
            if (isSync) {
                const label = platform ? platform.charAt(0).toUpperCase() + platform.slice(1) : "Social Media";
                toast.loading(`Syncing ${label} account...`, {id: "sync"});
                await api.get("/api/oauth/sync");
                toast.success(successMsg || "Accounts synced", {id: "sync"});
            }

            const {data} = await api.get("/api/accounts");
            setAccounts(data)
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error?.message || "Failed to load accounts");
        }
    }

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const connectedPlatforms = params.get("connected");
        const connectedUsername = params.get("username");
        const syncNeeded = params.get("sync") === "true";
        const errorMsg = params.get("error");

        window.history.replaceState({}, document.title, window.location.pathname);

        if (connectedPlatforms) {
            const label = connectedPlatforms.charAt(0).toUpperCase() + connectedPlatforms.slice(1);

            const handle = connectedUsername ? `(@${connectedUsername})` : "";

            fetchAccounts(true, connectedPlatforms, `${label}${handle} connected!`)
        } else if (errorMsg) {
            toast.error(`Connection failed: ${decodeURIComponent(errorMsg)}`);
            fetchAccounts();
        } else if (syncNeeded) {
            fetchAccounts(true, null, "Acccounts synced!")
        } else {
            fetchAccounts()
        }

    }, [])

    const handleConnect = async (platformId: string) => {
        setConnecting(platformId)
        try {
            const {data} = await api.get(`/api/oauth/${platformId}/url`);
            window.location.href = data.url;
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error?.message || `Failed to connect ${platformId}`);
            setConnecting(null);
        }
    }

    const handleDisconnect = async (accountId: string) => {
        try {
            await api.delete(`api/accounts/${accountId}`);
            toast.success("Account disconnected successfully.");
            await fetchAccounts();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error?.message || "Failed to disconnect account");
        }
    }

    const connectedIds = accounts.map((a) => a.platform)

    return (
        <div className={"space-y-8 max-w-4xl"}>
            {/*header*/}

            <div className={"flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm"}>
                <div>
                    <h2 className={"text-xl text-slate-900"}>Connected Accounts</h2>
                    <p className={"text-slate-500 text-sm mt-0.5"}>{accounts.length} of {PLATFORMS.length} platforms connected</p>
                </div>
                <button onClick={() => setShowPlatformPicker(true)} className={"flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-full font-medium transition-all w-full sm:w-auto justify-center"}>
                    <PlusIcon className={"size-4"} /> Connect Account
                </button>
            </div>

            {/*platform picker model*/}
            {showPlatformPicker && <PlatformPickerModal connectedIds={connectedIds} connecting={connecting} onClose={() => setShowPlatformPicker(false)} onConnect={handleConnect} />}

            {/*connected accounts list*/}
            <AccountList accounts={accounts} onDisconnect={handleDisconnect} />

        </div>
    );
};

export default Accounts;
