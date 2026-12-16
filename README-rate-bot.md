# Rate Dost — Telegram par live swap rate 🤖

Ritika ka personal Telegram bot: **[@RateDostBot](https://t.me/RateDostBot)**

Bot ko bas itna likho:

```
0.01 BTC XMR
```

Wo turant bata dega ki lagbhag kitna milega. Rate live quote se aata hai.

## Commands

| Command | Kya hota hai |
|---|---|
| `0.01 BTC XMR` | Live estimate — 0.01 BTC ke badle lagbhag kitna XMR milega |
| `/rate 100 USDT XMR` | Wahi kaam, `/rate` ke saath |
| `/alert 0.01 BTC XMR 1.4` | Alert lag jata hai — jab 0.01 BTC ke badle 1.4 XMR ya zyada mile, bot khabar deta hai (har 5 minute me check) |
| `/help` | Saari jaankari |

## Dhyaan rahe

- Rate **estimate** hota hai. Asli hisaab deposit confirm hone ke baad banta hai.
- Pehli baar hamesha **chhoti amount se test** karo.
- Ye bot sirf rate batata hai — swap bot ke andar nahi hota, aur bot kabhi tumhari chaabi ya seed words nahi maangta. Jo maange, wo chor hai.

## Kaise bana hai

- Zero-dependency Node.js (koi npm package nahi)
- Telegram Bot API — long polling
- GhostSwap Partners API — `POST /v1/quotes` se live quote
- Render par hosted, saath me chhota health-check server

## Khud chalana hai toh

1. Telegram me [@BotFather](https://t.me/BotFather) se `/newbot` karke apna bot banao. Token password jaisa hai — kisi ko mat bhejo.
2. Environment variables set karo (bina quotes ke):
   - `TELEGRAM_BOT_TOKEN` — BotFather wala token
   - `GHOSTSWAP_PUBLIC_KEY` — Partners API public key
   - `GHOSTSWAP_SECRET` — Partners API secret (kabhi code ya repo me mat daalo)
3. Chalao:

```bash
node bot.js
```

## Ritika ke doosre projects

- [Fake XMR Checker](https://ritika12df.github.io/xmr-checker/) — Monero address asli hai ya nakli token, format se pehchano
- [Privacy Test quiz](https://ritika12df.github.io/privacy-quiz/) — 7 sawaal, tum kitne taiyaar ho?
- [Swap Desk](https://swap-desk.onrender.com) — browser me swap steps try karo

---

*Personal project hai, kisi company ka official bot nahi hai.*
