import { app, BrowserWindow, shell } from 'electron';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

if (isDev) {
	try {
		const electronReload = await import('electron-reload');
		electronReload.default(__dirname, {
			electron: path.join(__dirname, 'node_modules', '.bin', 'electron'),
		});
	} catch (err) {
		// electron-reload not installed
	}
}

const MESSAGES_URL = 'https://www.facebook.com/messages';
const WINDOW_HEIGHT = 800;
const WINDOW_WIDTH = 800;

const create_window = () => {
	const win = new BrowserWindow({
		width: WINDOW_WIDTH,
		height: WINDOW_HEIGHT,
		show: false,
		icon: path.join(__dirname, 'build/icon.png'),
		webPreferences: {
			nodeIntegration: false,
			contextIsolation: true,
			webSecurity: true,
		},
	});

	win.once('ready-to-show', () => {
		win.show();
	});

	// Load Messenger URL
	win.loadURL(MESSAGES_URL).catch(err => {
		console.error('Failed to load URL:', err);
	});

	win.webContents.on('dom-ready', () => {
		win.webContents.insertCSS(`
			body::before {
				content: 'Look ma, no Facebook!';
				position: fixed;
				line-height: 1;
				display: flex;
				align-items: center;
				justify-content: flex-start;
				top: 0;
				left: 0;
				right: 0;
				padding: 16px;
				padding-left: 66px;
				box-sizing: border-box;
				color: var(--primary-text);
				height: 55px;
				background: var(--surface-background);
				z-index: 99997;
			}
			body::after {
				content: '';
				font-size: 32px;
				line-height: 32pz;
				display: flex;
				color: var(--secondary-text);
				align-items: center;
				justify-content: center;
				position: absolute; 
				background: var(--secondary-button-background);
				border-radius: 20px;
				width: 36px;
				height: 36px;
				top: 12px;
				left: 16px;
				z-index: 99999;
			}
		`);
	});

	win.webContents.on('will-navigate', (event, url) => {
		if (!url.startsWith(MESSAGES_URL)) {
			event.preventDefault();
			shell.openExternal(url);
		}
	});

	win.webContents.setWindowOpenHandler(({ url }) => {
		shell.openExternal(url);
		return { action: 'deny' };
	});
};

app.whenReady().then(() => {
	create_window();

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) create_window();
	});
});

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit();
});

