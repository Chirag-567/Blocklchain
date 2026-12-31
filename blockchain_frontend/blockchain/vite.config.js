import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function walletDiagnosticLogger() {
  return {
    name: 'wallet-diagnostic-logger',
    configureServer(server) {
      server.middlewares.use('/__wallet_log', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          try {
            const payload = JSON.parse(body || '{}');
            const timestamp = new Date().toISOString();
            const level = (payload.level || 'ERROR').toUpperCase();
            const divider = '='.repeat(65);
            console.log(`\n${divider}`);
            console.log(`🚨 [WALLET DIAGNOSTIC - ${level}] (${timestamp})`);
            console.log(`📍 Page Route : ${payload.route || 'unknown'}`);
            console.log(`🎭 Demo Mode  : ${payload.demoMode ? 'ON' : 'OFF'}`);
            console.log(`🦊 Ethereum   : ${payload.hasEthereum ? 'Detected (window.ethereum present)' : 'MISSING (No MetaMask/Web3 provider)'}`);
            if (payload.code !== undefined) {
              console.log(`🔢 Error Code : ${payload.code}`);
            }
            console.log(`💬 Message    : ${payload.message || 'Unknown wallet event'}`);
            if (payload.details) {
              console.log(`🔍 Details    : ${typeof payload.details === 'string' ? payload.details : JSON.stringify(payload.details, null, 2)}`);
            }
            console.log(`${divider}\n`);
          } catch (err) {
            console.error('[WALLET DIAGNOSTIC PARSE ERROR]:', err);
          }
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: true }));
        });
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), walletDiagnosticLogger()],
})

