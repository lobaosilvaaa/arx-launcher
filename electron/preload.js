const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
    // ▶️ Abrir FiveM
    playFiveM: (url) => {
        if (typeof url === "string") {
            ipcRenderer.send("play-fivem", url);
        }
    },

    // ❌ Fechar app
    closeApp: () => ipcRenderer.send("close-app"),

    // 🧊 Minimizar para tray
    minimizeToTray: () => ipcRenderer.send("minimize-to-tray"),

    // 👁️ Monitorar FiveM
    watchFiveM: () => ipcRenderer.send("watch-fivem"),

    // 📁 Abrir pasta do FiveM
    openFiveMFolder: () => ipcRenderer.invoke("open-fivem-folder"),

    // 📂 Selecionar pasta manualmente
    selectFiveM: () => ipcRenderer.invoke("select-fivem-folder"),

    // 🧹 Limpar cache
    clearCache: () => ipcRenderer.invoke("clear-cache"),

    openExternal: (url) => ipcRenderer.send("open-external", url),
});