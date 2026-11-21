import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

console.log('===========================================================');
console.log('🏛️  STARTING GRIHA SAATHI FULL-STACK ECOSYSTEM');
console.log('📡 Backend API: http://localhost:5000/api/v1');
console.log('🌐 Frontend Client: http://localhost:5173');
console.log('===========================================================');

const backend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(rootDir, 'backend'),
  stdio: 'inherit',
  shell: true,
});

const frontend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(rootDir, 'frontend'),
  stdio: 'inherit',
  shell: true,
});

function cleanup() {
  console.log('\nStopping Griha Saathi servers...');
  if (backend.pid) process.kill(backend.pid);
  if (frontend.pid) process.kill(frontend.pid);
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

