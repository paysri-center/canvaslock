import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 3000;

const DIST_DIR = path.join(__dirname, 'dist');
const HTML_FILE = path.join(DIST_DIR, 'index.html');

// Middleware Security
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

// Serve Static Files (kecuali index.html)
app.use(express.static(DIST_DIR, { index: false }));

// Helper: Cek apakah env var valid
const isValidEnv = (val) => val && val !== '' && val !== 'undefined';

app.get('*', (req, res) => {
  if (!fs.existsSync(HTML_FILE)) {
    return res.status(500).send("Error: 'dist/index.html' not found. Run 'npm run build'.");
  }

  fs.readFile(HTML_FILE, 'utf8', (err, data) => {
    if (err) return res.status(500).send('Server Error');

    // Ambil variable dari Server (aaPanel Env / .env file)
    const envVars = {
      VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY
    };

    // Debugging di Terminal Server (Cek logs di aaPanel)
    console.log('Incoming Request. Injecting Env:', {
      URL_Exists: isValidEnv(envVars.VITE_SUPABASE_URL),
      Key_Exists: isValidEnv(envVars.VITE_SUPABASE_ANON_KEY)
    });

    // Injeksi Script yang LEBIH AMAN menggunakan JSON.stringify
    // Ini mencegah error syntax jika ada karakter aneh di key
    const envScript = `
      <script>
        window.__RUNTIME_ENV__ = ${JSON.stringify(envVars)};
        console.log('CanvasLock Env Loaded:', !!window.__RUNTIME_ENV__.VITE_SUPABASE_URL);
      </script>
    `;

    let finalHtml = data;
    if (data.includes('<!--ENV_INJECTION-->')) {
      finalHtml = data.replace('<!--ENV_INJECTION-->', envScript);
    } else {
      finalHtml = data.replace('</head>', `${envScript}</head>`);
    }

    res.set('Content-Type', 'text/html');
    res.send(finalHtml);
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});