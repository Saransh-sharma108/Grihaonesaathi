import { spawn, execSync } from 'child_process';
import path from 'path';
import net from 'net';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function checkPort(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(400);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true); // Port is occupied / server running
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, '127.0.0.1');
  });
}

function killProcess(proc) {
  if (!proc || !proc.pid) return;
  if (isWin) {
    try {
      execSync(`taskkill /pid ${proc.pid} /t /f`, { stdio: 'ignore' });
    } catch {
      try { process.kill(proc.pid); } catch {}
    }
  } else {
    try { process.kill(proc.pid); } catch {}
  }
}

async function start() {
  console.log('===========================================================');
  console.log('🏛️  GRIHA SAATHI (गृह साथी) — FULL-STACK ECOSYSTEM');
  console.log('📡 Backend API:      http://localhost:5000/api/v1');
  console.log('🌐 Frontend Client:   http://localhost:5173');
  console.log('ℹ️  Note: Please open http://localhost:5173 in your browser.');
  console.log('    Do not use VS Code Live Server (port 5500).');
  console.log('===========================================================');

  let backend = null;
  const backendActive = await checkPort(5000);

  if (backendActive) {
    console.log('✅ Backend API is already running and healthy on port 5000.');
  } else {
    console.log('🚀 Launching Backend API server on port 5000...');
    backend = spawn(npmCmd, ['run', 'dev'], {
      cwd: path.join(rootDir, 'backend'),
      stdio: 'inherit',
      shell: true,
    });
  }

  console.log('🚀 Launching Frontend Vite dev server on port 5173...');
  const frontend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(rootDir, 'frontend'),
    stdio: 'inherit',
    shell: true,
  });

  function cleanup() {
    console.log('\nStopping Griha Saathi ecosystem servers...');
    if (backend) killProcess(backend);
    killProcess(frontend);
    process.exit(0);
  }

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

start();
