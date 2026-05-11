const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { exec, spawn } = require('child_process');
const isDev = require('electron-is-dev');

let mainWindow;
let splashWindow;
let nextProcess;

// Robust Environment Discovery
const getSystemEnv = () => {
  const env = { ...process.env };
  if (process.platform === 'win32') {
    // Force set critical Windows variables if missing
    env.SystemRoot = process.env.SystemRoot || 'C:\\Windows';
    env.ComSpec = process.env.ComSpec || 'C:\\Windows\\System32\\cmd.exe';
    
    // Add default system paths if PATH is corrupted or missing
    const defaultPaths = [
      'C:\\Windows\\system32',
      'C:\\Windows',
      'C:\\Windows\\System32\\Wbem',
      'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\',
      path.dirname(process.execPath)
    ];
    
    if (!env.PATH) {
      env.PATH = defaultPaths.join(';');
    } else if (!env.PATH.includes('C:\\Windows\\system32')) {
      env.PATH = `${env.PATH};${defaultPaths.join(';')}`;
    }
  }
  return env;
};

// Application Paths
const appPath = isDev ? __dirname : path.join(process.resourcesPath, 'app');
const dockerConfigPath = path.join(appPath, 'docker-compose.yml');

function createSplash() {
  splashWindow = new BrowserWindow({
    width: 550,
    height: 400,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    backgroundColor: '#0a0a0a',
    webPreferences: { 
      nodeIntegration: true,
      contextIsolation: false 
    }
  });

  const splashPath = path.join(appPath, 'splash.html');
  splashWindow.loadFile(splashPath);
}

async function startServices() {
  const env = getSystemEnv();
  
  return new Promise((resolve, reject) => {
    if (splashWindow) {
      splashWindow.webContents.send('status-update', { 
        main: 'Waking up Docker Stack...', 
        sub: 'Checking media containers (Jellyfin, Radarr, etc.)' 
      });
    }
    
    // 1. Ensure Docker Compose is up
    const dockerCmd = `docker-compose -f "${dockerConfigPath}" up -d`;
    exec(dockerCmd, { env, shell: true }, (error) => {
      if (error) {
        console.warn('Docker check warning (ignoring):', error.message);
      }

      // If we are in Production and not using a local Next.js server (e.g. connecting to Docker web or pre-built)
      // we could resolve here. But currently, the app expects to run 'npm run dev/start'.
      
      if (splashWindow) {
        splashWindow.webContents.send('status-update', { 
          main: 'Starting Media Engine...', 
          sub: 'Initializing local Soniplex APIs' 
        });
      }
      
      // 2. Start Next.js
      const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      const npmArgs = isDev ? ['run', 'dev'] : ['run', 'start'];
      
      console.log(`Starting ${npmCmd} with args:`, npmArgs);

      // Use shell: true to let the OS find npm.cmd in the PATH
      nextProcess = spawn(npmCmd, npmArgs, {
        cwd: appPath,
        env: { 
          ...env, 
          NODE_ENV: isDev ? 'development' : 'production'
        },
        shell: true // This is crucial for Windows to find .cmd files
      });

      nextProcess.stdout.on('data', (data) => {
        const output = data.toString();
        if (splashWindow) {
           splashWindow.webContents.send('status-update', { 
             main: 'Booting Core Systems...', 
             sub: output.substring(0, 60).trim()
           });
        }
        
        // Listen for Next.js to be ready
        if (output.includes('ready on') || output.includes('started server on') || output.includes('localhost:3000')) {
          if (splashWindow) {
            splashWindow.webContents.send('status-update', { 
              main: 'System Fully Operational.', 
              sub: 'Unlocking Interface...' 
            });
          }
          setTimeout(() => resolve(), 2000);
        }
      });

      nextProcess.on('error', (err) => {
        console.error('Startup Critical Error:', err);
        if (splashWindow) {
          splashWindow.webContents.send('status-update', { 
            main: 'Startup Critical Error', 
            sub: `Error: ${err.message}. Ensure Node.js is installed.` 
          });
        }
        // Don't reject immediately, let the timeout handle it or user see the error
      });
      
      // Safety timeout in case Next.js output is suppressed or missed
      setTimeout(() => resolve(), 15000); 
    });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    show: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0a',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    }
  });

  mainWindow.loadURL('http://localhost:3000');

  mainWindow.once('ready-to-show', () => {
    if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close();
    mainWindow.maximize();
    mainWindow.show();
  });

  // Handle case where localhost:3000 isn't ready yet
  mainWindow.webContents.on('did-fail-load', () => {
    setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.loadURL('http://localhost:3000');
      }
    }, 1000);
  });
}

app.on('ready', async () => {
  createSplash();
  try {
    await startServices();
    createWindow();
  } catch (err) {
    console.error('Final failure:', err);
    // app.quit(); // Keep open so user can see splash error
  }
});

app.on('window-all-closed', () => {
  if (nextProcess) {
    if (process.platform === 'win32') {
      exec(`taskkill /pid ${nextProcess.pid} /T /F`);
    } else {
      nextProcess.kill();
    }
  }
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('window-minimize', () => mainWindow?.minimize());
ipcMain.on('window-maximize', () => {
  if (!mainWindow) return;
  mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
});
ipcMain.on('window-close', () => mainWindow?.close());

