import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play } from "lucide-react";
import { Globe, MessageCircle, Camera } from "lucide-react";
import bgVideo from "./assets/video.mp4";

const SERVER_ID = "zx5p8p";

export default function App() {
    const [players, setPlayers] = useState(0);
    const [maxPlayers, setMaxPlayers] = useState(0);
    const [online, setOnline] = useState(false);

    const [updating, setUpdating] = useState(false);
    const [openConfig, setOpenConfig] = useState(false);
    const [loading, setLoading] = useState(true);

    // 🔥 SPLASH
    useEffect(() => {
        setTimeout(() => setLoading(false), 1800);
    }, []);

    // 🔥 FETCH STATUS
    const fetchStatus = async () => {
        try {
            const res = await fetch(
                `https://servers-frontend.fivem.net/api/servers/single/${SERVER_ID}`
            );
            const data = await res.json();

            const server = data?.Data;

            if (server) {
                setPlayers(server.clients ?? 0);
                setMaxPlayers(server.sv_maxclients ?? 0);
                setOnline(true);
            } else {
                setOnline(false);
            }
        } catch {
            setOnline(false);
            setPlayers(0);
            setMaxPlayers(0);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 15000);
        return () => clearInterval(interval);
    }, []);

    const handleUpdate = async () => {
        setUpdating(true);
        await fetchStatus();
        setTimeout(() => setUpdating(false), 800);
    };

    const play = () => {
        window.electronAPI.minimizeToTray();
        window.electronAPI.playFiveM("fivem://connect/cfx.re/join/zx5p8p");
        window.electronAPI.watchFiveM();
    };

    return (
        <div className="w-screen h-screen overflow-hidden text-white bg-black">

            {/* SPLASH */}
            <AnimatePresence>
                {loading && (
                    <motion.div className="fixed inset-0 z-[999] bg-black flex items-center justify-center">
                        <motion.div className="text-6xl font-bold tracking-[0.4em]">
                            ARX
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* DRAG */}
            <div className="absolute top-0 left-0 w-full h-10 drag-region z-40" />

            {/* BOTÕES */}
            <div className="absolute top-2 right-4 flex gap-3 no-drag z-50">
                <button onClick={() => window.electronAPI.minimizeToTray()}>─</button>
                <button onClick={() => window.electronAPI.closeApp()}>✕</button>
            </div>

            {/* VIDEO */}
            <video autoPlay loop muted className="absolute w-full h-full object-cover opacity-70">
                <source src={bgVideo} type="video/mp4" />
            </video>

            {/* OVERLAY */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/70" />

            <div className="relative z-10 flex h-full w-full m-0 p-0">

                {/* SIDEBAR */}
                <div className="w-80 min-w-[320px] bg-white/5 backdrop-blur-3xl border-r border-white/10 p-6 flex flex-col">

                    <h1 className="text-3xl font-bold tracking-[0.3em] text-center mb-10">
                        ARX
                    </h1>

                    {/* JOGAR */}
                    <motion.button onClick={play} className="py-4 rounded-2xl bg-purple-600">
                        JOGAR
                    </motion.button>

                    {/* ATUALIZAR */}
                    <button onClick={handleUpdate} className="mt-4 py-3 bg-white/10 rounded-xl">
                        {updating ? "ATUALIZANDO..." : "ATUALIZAR"}
                    </button>

                    {/* CONFIG */}
                    <button
                        onClick={() => setOpenConfig(true)}
                        className="mt-2 py-3 border border-white/20 rounded-xl"
                    >
                        CONFIGURAÇÕES
                    </button>

                    {/* STATUS */}
                    <div className="mt-auto text-center mt-10">
                        {online ? (
                            <span className="text-green-400">
                                ONLINE • {players}/{maxPlayers}
                            </span>
                        ) : (
                            <span className="text-red-400">OFFLINE</span>
                        )}
                    </div>

                    {/* REDES */}
                    <div className="mt-6 flex justify-center gap-6">

                        <button
                            onClick={() => window.electronAPI.openExternal("https://discord.gg/Tw3AV8qJjy")}
                            className="p-3 rounded-xl glass hover-lift no-drag"
                        >
                            <MessageCircle size={20} />
                        </button>

                        <button
                            onClick={() => window.electronAPI.openExternal("https://www.instagram.com/arxroleplay.ofc/")}
                            className="p-3 rounded-xl glass hover-lift no-drag"
                        >
                            <Camera size={20} />
                        </button>

                        {/*<button
                            onClick={() => window.electronAPI.openExternal("https://seusite.com")}
                            className="p-3 rounded-xl glass hover-lift no-drag"
                        >
                            <Globe size={20} />
                        </button>*/}

                    </div>

                </div>

                {/* NOTÍCIAS */}
                <div className="flex-1 p-10">
                    <h2 className="text-2xl mb-6">NOTÍCIAS</h2>

                    <div className="grid grid-cols-2 gap-6">
                        {[
                            "🚀 Nova atualização disponível",
                            "🎉 Evento especial este fim de semana",
                            "⚠️ Vagas abertas para STAFF",
                            "🔥 Novo sistema liberado"
                        ].map((item, index) => (
                            <motion.div key={index} className="p-6 bg-white/10 rounded-2xl">
                                {item}
                            </motion.div>
                        ))}
                    </div>
                </div>

            </div>

            {/* MODAL CONFIG */}
            <AnimatePresence>
                {openConfig && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0, y: 40 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-[420px] p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl"
                        >

                            {/* HEADER */}
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-semibold tracking-wide">
                                    ⚙️ Configurações
                                </h2>

                                <button
                                    onClick={() => setOpenConfig(false)}
                                    className="text-white/50 hover:text-red-400 transition"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* BOTÕES */}
                            <div className="flex flex-col gap-4">

                                {/* BAIXAR FIVEM */}
                                <button
                                    onClick={() => window.open("https://fivem.net")}
                                    className="py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 transition font-medium"
                                >
                                    ⬇️ Baixar FiveM
                                </button>

                                {/* LIMPAR CACHE */}
                                <button
                                    onClick={async () => {
                                        const result = await window.electronAPI.clearCache();

                                        if (result) {
                                            alert("✅ Cache limpo com sucesso!");
                                        } else {
                                            alert("❌ FiveM não encontrado.");
                                        }
                                    }}
                                    className="py-3 rounded-xl bg-white/10 hover:bg-white/20 transition"
                                >
                                    🧹 Limpar Cache
                                </button>

                                {/* ABRIR PASTA */}
                                <button
                                    onClick={async () => {
                                        const result = await window.electronAPI.openFiveMFolder();

                                        if (!result) {
                                            const path = await window.electronAPI.selectFiveM();

                                            if (path) {
                                                alert("📁 Pasta selecionada!");
                                            } else {
                                                alert("❌ Operação cancelada.");
                                            }
                                        }
                                    }}
                                    className="py-3 rounded-xl bg-white/10 hover:bg-white/20 transition"
                                >
                                    📂 Abrir Pasta FiveM
                                </button>

                            </div>

                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}