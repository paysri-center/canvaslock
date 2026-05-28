import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '.env');

console.log('Checking .env file at:', envPath);

if (fs.existsSync(envPath)) {
  console.log('.env file exists.');
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log('.env content length:', envContent.length);
} else {
  console.error('.env file does NOT exist.');
}

dotenv.config();

console.log('VITE_SUPABASE_URL:', process.env.VITE_SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', process.env.VITE_SUPABASE_ANON_KEY ? 'Present' : 'Missing');
