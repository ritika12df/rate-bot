// Rate Bot — Ritika ka personal Telegram bot.
// Live swap rate batata hai GhostSwap Partners API se. Zero dependency Node.
// Secrets sirf environment variables me: TELEGRAM_BOT_TOKEN,
// GHOSTSWAP_PUBLIC_KEY, GHOSTSWAP_SECRET. Kabhi code me mat likho.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createServer } from 'node:http';

const __dir = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dir, '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const TG = process.env.TELEGRAM_BOT_TOKEN || '';
const PUB = process.env.GHOSTSWAP_PUBLIC_KEY || '';
const SECRET = process.env.GHOSTSWAP_SECRET || '';
const BASE = 'https://partners-api.ghostswap.io';
const READY = TG && PUB.startsWith('gspk_') && SECRET.startsWith('gssk_');

// Render free tier ke liye chhota health server
createServer((req, res) => { res.writeHead(200); res.end('Rate Bot chal raha hai'); })
  .listen(process.env.PORT || 3000);

async function tg(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${TG}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}
async function send(chatId, text) {
  await tg('sendMessage', { chat_id: chatId, text });
}

// Coin naam samajhna: USDT jaise coin har network par alag ticker rakhte hain,
// isliye currencies list se sahi ticker dhoondhte hain.
const ALIAS = { USDT: 'usdterc20', USDC: 'usdc', MATIC: 'pol', XBT: 'btc' };
let coinList = [];
async function loadCoins() {
  try {
    const res = await fetch(`${BASE}/v1/currencies`, {
      headers: { Authorization: `Bearer ${PUB}:${SECRET}` },
    });
    const data = await res.json().catch(() => ({}));
    const list = data.currencies || data.data || data;
    if (Array.isArray(list) && list.length) coinList = list.filter(c => c.enabled !== false);
  } catch {}
}
loadCoins();
setInterval(loadCoins, 60 * 60 * 1000);

function resolveCoin(input) {
  const s = String(input).trim().toLowerCase();
  if (ALIAS[s.toUpperCase()]) return ALIAS[s.toUpperCase()];
  if (!coinList.length) return s;
  const exact = coinList.find(c => c.ticker === s);
  if (exact) return exact.ticker;
  const byName = coinList.filter(c => (c.fullName || '').toLowerCase() === s);
  if (byName.length === 1) return byName[0].ticker;
  const prefix = coinList.filter(c => c.ticker.startsWith(s));
  if (prefix.length) {
    // sabse chhota ticker = aam taur par main network wala
    prefix.sort((a, b) => a.ticker.length - b.ticker.length);
    return prefix[0].ticker;
  }
  return s;
}

async function quote(from, to, amount) {
  if (!coinList.length) await loadCoins();
  const res = await fetch(`${BASE}/v1/quotes`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${PUB}:${SECRET}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: resolveCoin(from), to: resolveCoin(to), amountFrom: String(amount) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || '';
    const min = msg.match(/Minimum:\s*([\d.]+)/i);
    if (min) return { belowMin: min[1] };
    return null;
  }
  const q = data.quote ?? data;
  const out = q.amountUserReceives ?? q.amountExpectedTo ?? q.amountTo ?? q.estimatedAmountTo ?? q.toAmount ?? q.amount_to;
  return out != null ? Number(out) : null;
}

const HELP = `Namaste! Main Ritika ka Rate Bot hu. 🪙
Live swap rate jaanne ke liye aise likho:
0.01 BTC XMR
ya
/rate 100 USDT XMR

Alert lagana hai toh:
/alert 0.01 BTC XMR 1.4
(matlab: jab 0.01 BTC ke badle 1.4 XMR ya zyada mile, bata dena)

Rate estimate hota hai, settle baad me hota hai. Pehli baar hamesha chhoti amount se test karo.
Rate GhostSwap ke live quote se aata hai. Ye bot Ritika ka personal project hai.`;

const alerts = []; // { chatId, amount, from, to, target }
async function checkAlerts() {
  for (let i = alerts.length - 1; i >= 0; i--) {
    const a = alerts[i];
    const out = await quote(a.from, a.to, a.amount).catch(() => null);
    if (out != null && out >= a.target) {
      await send(a.chatId, `🔔 Alert! ${a.amount} ${a.from} ke badle ab ${out} ${a.to} mil raha hai (tumhara target ${a.target} tha). Rate estimate hai, jaldi check kar lo.`);
      alerts.splice(i, 1);
    }
  }
}
setInterval(() => checkAlerts().catch(() => {}), 5 * 60 * 1000);

function parseRate(text) {
  const m = text.trim().match(/^(?:\/rate\s+)?([\d.]+)\s+([A-Za-z]{2,10})\s+(?:to\s+)?([A-Za-z]{2,10})$/i);
  if (!m) return null;
  return { amount: parseFloat(m[1]), from: m[2].toUpperCase(), to: m[3].toUpperCase() };
}

async function handle(msg) {
  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();
  if (text.startsWith('/start') || text.startsWith('/help')) return send(chatId, HELP);
  if (text.startsWith('/alert')) {
    const m = text.match(/^\/alert\s+([\d.]+)\s+([A-Za-z]{2,10})\s+([A-Za-z]{2,10})\s+([\d.]+)$/i);
    if (!m) return send(chatId, 'Alert aise lagao: /alert 0.01 BTC XMR 1.4');
    alerts.push({ chatId, amount: parseFloat(m[1]), from: m[2].toUpperCase(), to: m[3].toUpperCase(), target: parseFloat(m[4]) });
    return send(chatId, `✅ Alert lag gaya. Jab ${m[1]} ${m[2].toUpperCase()} ke badle ${m[4]} ${m[3].toUpperCase()} ya zyada milega, mai bata dunga. Har 5 minute me check karta hu.`);
  }
  const r = parseRate(text);
  if (r) {
    if (!READY) return send(chatId, 'Bot abhi taiyaar ho raha hai, thodi der me try karo.');
    const out = await quote(r.from, r.to, r.amount).catch(() => null);
    if (out?.belowMin) return send(chatId, `Amount kam hai. ${r.from} → ${r.to} ke liye kam se kam ${out.belowMin} ${r.from} chahiye. Usse zyada likh kar try karo.`);
    if (out == null || typeof out !== 'number') return send(chatId, `Ye pair abhi nahi mila: ${r.from} → ${r.to}. Naam check karke phir try karo, jaise: 0.01 BTC XMR`);
    return send(chatId, `💱 ${r.amount} ${r.from} ke badle lagbhag ${out} ${r.to} milega.\nRate estimate hai, settle deposit confirm hone ke baad hota hai. Pehli baar chhoti amount se test karo.`);
  }
  return send(chatId, 'Samajh nahi aaya. Aise likho: 0.01 BTC XMR\nYa /help dabao.');
}

async function main() {
  if (!TG) { console.log('TELEGRAM_BOT_TOKEN missing — .env me daalo'); return; }
  console.log('Rate Bot shuru ho gaya');
  let offset = 0;
  while (true) {
    try {
      const res = await tg('getUpdates', { offset, timeout: 30 });
      for (const u of res.result || []) {
        offset = u.update_id + 1;
        if (u.message) handle(u.message).catch(() => {});
      }
    } catch (e) {
      console.log('poll error, 5s ruk kar phir try:', e.message);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}
main();

