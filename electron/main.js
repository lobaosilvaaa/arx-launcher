const {
    app,
    BrowserWindow,
    ipcMain,
    shell,
    Tray,
    Menu,
    dialog,
} = require("electron");

const path = require("path");
const { spawn, exec } = require("child_process"); // ✅ DECLARADO APENAS UMA VEZ
const fs = require("fs");
const os = require("os");

const isDev = !app.isPackaged;

let mainWindow;
let tray = null;

app.disableHardwareAcceleration();

// 📂 CONFIG
const configPath = path.join(app.getPath("userData"), "config.json");

function saveConfig(data) {
    fs.writeFileSync(configPath, JSON.stringify(data));
}

function loadConfig() {
    if (fs.existsSync(configPath)) {
        return JSON.parse(fs.readFileSync(configPath));
    }
    return {};
}

// 🪟 WINDOW
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 720,
        frame: false,
        resizable: false,
        maximizable: false,
        fullscreenable: false,
        autoHideMenuBar: true,
        backgroundColor: "#00000000",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    mainWindow.setMenuBarVisibility(false);

    if (isDev) {
        mainWindow.loadURL("http://localhost:5173");
    } else {
        mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
    }
}

// ▶️ PLAY FIVEM (COM FALLBACK)
ipcMain.on("play-fivem", () => {
    try {
        exec(`explorer "fivem://connect/zx5p8p"`);

        if (mainWindow) mainWindow.hide();
    } catch (err) {
        console.error("Erro ao abrir FiveM:", err);
    }
});

// ❌ FECHAR
ipcMain.on("close-app", () => {
    app.quit();
});

// 📁 ABRIR PASTA
ipcMain.handle("open-fivem-folder", async () => {
    const config = loadConfig();

    if (config.fivemPath && fs.existsSync(config.fivemPath)) {
        await shell.openPath(config.fivemPath);
        return true;
    }

    const user = os.homedir();

    const possiblePaths = [
        path.join(user, "AppData", "Local", "FiveM"),
        path.join(user, "AppData", "Roaming", "CitizenFX"),
    ];

    for (const dir of possiblePaths) {
        if (fs.existsSync(dir)) {
            await shell.openPath(dir);
            return true;
        }
    }

    return false;
});

// 📂 SELECIONAR PASTA
ipcMain.handle("select-fivem-folder", async () => {
    const result = await dialog.showOpenDialog({
        properties: ["openDirectory"],
    });

    if (result.canceled) return null;

    let selected = result.filePaths[0];

    // 🔥 corrige caso usuário selecione FiveM.app
    if (selected.includes("FiveM.app")) {
        selected = path.dirname(selected);
    }

    saveConfig({ fivemPath: selected });

    return selected;
});

// 🧹 LIMPAR CACHE (ROBUSTO)
ipcMain.handle("clear-cache", async () => {
    const config = loadConfig();

    const basePaths = [];

    if (config.fivemPath) {
        basePaths.push(config.fivemPath);
    }

    const user = os.homedir();

    basePaths.push(
        path.join(user, "AppData", "Local", "FiveM"),
        path.join(user, "AppData", "Roaming", "CitizenFX")
    );

    let cleaned = false;

    for (const base of basePaths) {
        const dataPaths = [
            path.join(base, "FiveM.app", "data"),
            path.join(base, "data"),
        ];

        for (const dataPath of dataPaths) {
            if (fs.existsSync(dataPath)) {
                const folders = ["cache", "server-cache", "server-cache-priv"];

                for (const folder of folders) {
                    const fullPath = path.join(dataPath, folder);

                    if (fs.existsSync(fullPath)) {
                        try {
                            fs.rmSync(fullPath, { recursive: true, force: true });
                            fs.mkdirSync(fullPath, { recursive: true });

                            console.log("🧹 Limpou:", fullPath);
                            cleaned = true;
                        } catch (err) {
                            console.error("Erro ao limpar:", fullPath, err);
                        }
                    }
                }
            }
        }
    }

    return cleaned;
});

// 🧊 MINIMIZAR
ipcMain.on("minimize-to-tray", () => {
    if (mainWindow) mainWindow.hide();
});

// 👁️ OBSERVAR FIVEM
function watchFiveM() {
    const interval = setInterval(() => {
        exec("tasklist", (err, stdout) => {
            if (!stdout || !stdout.toLowerCase().includes("fivem.exe")) {
                if (mainWindow) mainWindow.show();
                clearInterval(interval);
            }
        });
    }, 5000);
}

ipcMain.on("watch-fivem", () => {
    watchFiveM();
});

// 🌐 LINKS EXTERNOS
ipcMain.on("open-external", (event, url) => {
    shell.openExternal(url);
});

// 🚀 READY
app.whenReady().then(() => {
    createWindow();

    const iconPath = app.isPackaged
        ? path.join(process.resourcesPath, "app.asar", "electron", "icon.png")
        : path.join(__dirname, "icon.png");

    if (fs.existsSync(iconPath)) {
        tray = new Tray(iconPath);

        const contextMenu = Menu.buildFromTemplate([
            { label: "Abrir", click: () => mainWindow.show() },
            { label: "Fechar", click: () => app.quit() },
        ]);

        tray.setToolTip("ARX Launcher");
        tray.setContextMenu(contextMenu);

        tray.on("click", () => {
            if (mainWindow) mainWindow.show();
        });
    }
});

// 🔒 NÃO FECHA TOTALMENTE
app.on("window-all-closed", (e) => {
    e.preventDefault();
});