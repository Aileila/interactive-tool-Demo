// Version bureau : ouvre la galerie des scènes fabriquées (sortie/index.html).
const { app, BrowserWindow } = require('electron');
const path = require('path');

function ouvrir() {
  const fenetre = new BrowserWindow({
    width: 1280,
    height: 860,
    backgroundColor: '#1C1C22',
    title: 'MAQNIN · Scènes éclatées',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  fenetre.loadFile(path.join(__dirname, '..', 'sortie', 'index.html'));
}

app.whenReady().then(ouvrir);
app.on('window-all-closed', () => app.quit());
