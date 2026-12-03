const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

function createWindow() {
  const url = process.env.LEARNIX_WEB_URL;
  if (!url) {
    console.error("Set LEARNIX_WEB_URL to your deployed HTTPS LEARNIX address.");
    app.quit();
    return;
  }
  const win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 900, minHeight: 650,
    title: "LEARNIX",
    backgroundColor: "#fbf8f4",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.loadURL(url);
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
}
app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
