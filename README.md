# Aburaq WhatsApp Bot

بوت واتساب لمنصة البراق للقبولات والمنح الدولية.

## الملفات
- index.js
- package.json
- .env.example
- README.md
- .gitignore

## إعداد Render

Build Command:
```bash
npm install
```

Start Command:
```bash
npm start
```

Environment Variables:
```text
VERIFY_TOKEN=alburaq_verify_2026
ACCESS_TOKEN=ضع رمز Meta هنا
PHONE_NUMBER_ID=ضع Phone Number ID هنا
META_API_VERSION=v25.0
```

## إعداد Meta Webhook

Callback URL:
```text
https://YOUR-RENDER-LINK.onrender.com/webhook
```

Verify Token:
```text
alburaq_verify_2026
```

ثم اشترك في حدث:
```text
messages
```

## ملاحظة
لا تضع ACCESS_TOKEN داخل GitHub، ضعه فقط في Render Environment Variables.
