# Rate Bot — Telegram par live swap rate
Ritika ka personal project. GhostSwap Partners API se live quote.

## Bot banana (Ritika, 3 minute)
1. Telegram me @BotFather kholo → /newbot
2. Naam: Rate Bot by Ritika (ya jo pasand ho)
3. Username: kuch aisa jo free ho, jaise ritika_rate_bot (bot par khatam hona chahiye)
4. BotFather ek token dega — wo password jaisa hai, kisi ko mat bhejo, chat me bhi nahi.

## Live karna (Render, Swap Desk ki tarah)
1. GitHub par naya repo `rate-bot`, ye files upload karo (.env kabhi upload mat karna — .gitignore me hai)
2. Render → New Web Service → repo chuno
3. Root Directory: blank | Build Command: khaali | Start Command: node bot.js
4. Environment variables (bina quotes ke):
   TELEGRAM_BOT_TOKEN = BotFather wala token
   GHOSTSWAP_PUBLIC_KEY = wahi jo Swap Desk me hai
   GHOSTSWAP_SECRET = wahi jo Swap Desk me hai
5. Deploy ke baad Telegram me apne bot ko /start bhejo, phir "0.01 BTC XMR" likh kar test karo.

## Commands
- 0.01 BTC XMR → live estimate
- /alert 0.01 BTC XMR 1.4 → target rate par khabar (har 5 min check)
- /help → saari jaankari
