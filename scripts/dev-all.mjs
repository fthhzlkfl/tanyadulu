// Starts the website (Vite, port 5173) and the AI backend (FastAPI, port 8000) together.
// Usage: npm run dev:full   (needs the .venv from the README and GEMINI_API_KEY in .env)
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const isWin = process.platform === 'win32';
const py = isWin ? '.venv\Scripts\python.exe' : '.venv/bin/python';
if (!existsSync(py)) {
  console.error('No .venv found. Create it first (see README: "Run locally").');
  process.exit(1);
}
const run = (name, cmd, args) => {
  const child = spawn(cmd, args, { stdio: 'inherit', shell: isWin });
  child.on('exit', (code) => { console.log(`[${name}] exited (${code}). Stopping.`); process.exit(code ?? 0); });
  return child;
};
const api = run('api', py, ['-m', 'uvicorn', 'api.index:app', '--port', '8000']);
const web = run('web', 'npm', ['run', 'dev', '--', '--port', '5173', '--strictPort']);
const stop = () => { api.kill(); web.kill(); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
