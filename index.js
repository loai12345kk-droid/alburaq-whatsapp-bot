require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 10000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "alburaq_verify_2026";
const ACCESS_TOKEN = process.env.ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const META_API_VERSION = process.env.META_API_VERSION || "v25.0";

app.get("/", (req, res) => {
  res.status(200).send("Alburaq WhatsApp Bot is running ✅");
});

// Meta Webhook Verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  console.log("Webhook verification request:", { mode, token });

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verified successfully ✅");
    return res.status(200).send(challenge);
  }

  console.log("Webhook verification failed ❌");
  return res.sendStatus(403);
});

// Receive WhatsApp Webhook Events
app.post("/webhook", async (req, res) => {
  console.log("Webhook POST received:");
  console.log(JSON.stringify(req.body, null, 2));

  // Always respond quickly to Meta
  res.sendStatus(200);

  try {
    const value = req.body.entry?.[0]?.changes?.[0]?.value;
    const message = value?.messages?.[0];

    if (!message) {
      console.log("No incoming message found. This may be a status/update event.");
      return;
    }

    const from = message.from; // phone number without +
    const text = normalizeText(message.text?.body || "");

    console.log(`Incoming message from: ${from} | text: ${text}`);

    const reply = getReply(text);
    await sendWhatsAppMessage(from, reply);
  } catch (error) {
    console.error("Error handling webhook:", error.response?.data || error.message);
  }
});

function normalizeText(text) {
  return String(text || "")
    .trim()
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
}

function mainMenu() {
  return `أهلًا وسهلًا بك في منصة البراق للقبولات والمنح الدولية 🌍🎓

يسعدنا تواصلك معنا.
يرجى اختيار الخدمة المطلوبة بالرد برقم الخيار:

1️⃣ التقديم على منحة دراسية
2️⃣ الحصول على قبول جامعي
3️⃣ تجهيز السيرة الذاتية CV
4️⃣ كتابة خطاب الدافع Motivation Letter
5️⃣ إعداد رسالة توصية Recommendation Letter
6️⃣ تجهيز ملف التقديم كاملًا
7️⃣ الاستفسار عن منحة أو جامعة معيّنة
8️⃣ التواصل مع مستشار

⚠️ تنويه مهم:
منصة البراق تساعدك في تجهيز وتقديم ملفك بأفضل صورة ممكنة، لكن القبول أو المنحة غير مضمون، لأن القرار النهائي يعود للجامعة أو لجنة المنح.

أرسل رقم الخدمة المطلوبة.`;
}

function getReply(text) {
  const lower = text.toLowerCase();

  if (
    lower === "" ||
    lower === "menu" ||
    lower === "start" ||
    lower === "القائمة" ||
    lower === "قائمة" ||
    lower.includes("مرحبا") ||
    lower.includes("السلام") ||
    lower.includes("اهلا") ||
    lower.includes("أهلا") ||
    lower.includes("hello") ||
    lower.includes("hi")
  ) {
    return mainMenu();
  }

  switch (text) {
    case "1":
      return `شكرًا لاختيارك خدمة التقديم على منحة دراسية 🎓

حتى نقدر نساعدك بشكل صحيح، يرجى إرسال المعلومات التالية:

1. الاسم الكامل
2. العمر
3. الجنسية
4. المرحلة الدراسية المطلوبة: بكالوريوس / ماجستير / دكتوراه
5. التخصص المطلوب
6. آخر شهادة حصلت عليها
7. المعدل الدراسي
8. هل لديك جواز سفر؟ نعم / لا
9. هل لديك شهادة لغة؟ نعم / لا
10. الدولة أو المنحة التي ترغب بالتقديم عليها إن وجدت

بعد إرسال المعلومات، سيقوم فريق منصة البراق بمراجعة بياناتك وتوجيهك للخطوة المناسبة.`;

    case "2":
      return `شكرًا لاختيارك خدمة الحصول على قبول جامعي 🎓

يرجى إرسال البيانات التالية:

1. الاسم الكامل
2. المرحلة المطلوبة: بكالوريوس / ماجستير / دكتوراه
3. التخصص المطلوب
4. الدولة المفضلة للدراسة
5. آخر شهادة حصلت عليها
6. المعدل الدراسي
7. هل لديك جواز سفر؟ نعم / لا
8. هل لديك شهادة لغة؟ نعم / لا

📌 ملاحظة:
بعض الجامعات قد تطلب رسوم تقديم أو رسوم تثبيت مقعد، ويتم الدفع عادةً من خلال بوابة الجامعة الرسمية أو تحويل بنكي رسمي باسم الجامعة. منصة البراق لا تستلم رسوم الجامعة إلا إذا تم الاتفاق بوضوح على خدمة منفصلة.`;

    case "3":
      return `خدمة تجهيز السيرة الذاتية CV 📄

يرجى إرسال المعلومات التالية:

1. الاسم الكامل
2. البريد الإلكتروني
3. رقم الهاتف
4. المؤهل العلمي
5. التخصص
6. الخبرات العملية إن وجدت
7. الدورات أو الشهادات التدريبية
8. المهارات
9. اللغات ومستواك فيها

بعدها نجهز لك CV بصيغة احترافية مناسبة للتقديم على الجامعات والمنح.`;

    case "4":
      return `خدمة كتابة خطاب الدافع Motivation Letter ✍️

يرجى إرسال:

1. الاسم الكامل
2. التخصص المطلوب
3. المرحلة الدراسية
4. اسم الجامعة أو المنحة إن وجد
5. سبب اختيارك للتخصص
6. أهدافك المستقبلية
7. أهم إنجازاتك أو خبراتك

سنساعدك في إعداد خطاب دافع احترافي ومناسب للتقديم.`;

    case "5":
      return `خدمة إعداد رسالة توصية Recommendation Letter 📝

يرجى إرسال:

1. اسم الطالب الكامل
2. التخصص والمرحلة الدراسية
3. اسم الشخص الموصي وصفته
4. العلاقة بين الطالب والموصي
5. أهم نقاط القوة الأكاديمية أو الشخصية
6. اسم الجامعة أو المنحة إن وجد

سنقوم بصياغة رسالة توصية مناسبة واحترافية.`;

    case "6":
      return `خدمة تجهيز ملف التقديم كاملًا 📁

تشمل الخدمة:

✅ مراجعة المستندات
✅ ترتيب وتجهيز الملف
✅ تجهيز السيرة الذاتية CV
✅ كتابة خطاب الدافع
✅ إعداد رسائل التوصية
✅ دمج وتحويل الملفات PDF
✅ التدقيق قبل إرسال الطلب
✅ متابعة الطالب خطوة بخطوة

يرجى إرسال المستندات المتوفرة لديك، وسيتم توجيهك للخطوة التالية.`;

    case "7":
      return `للاستفسار عن منحة أو جامعة معيّنة 🔎

يرجى إرسال:

1. اسم المنحة أو الجامعة
2. الدولة
3. المرحلة الدراسية المطلوبة
4. التخصص المطلوب
5. صورة أو رابط الإعلان إن وجد

سيتم مراجعة التفاصيل وإبلاغك بالمعلومات المتاحة وطريقة التقديم.`;

    case "8":
      return `تم استلام طلبك للتواصل مع مستشار من منصة البراق ✅

يرجى كتابة استفسارك بالتفصيل، وسيتم الرد عليك بأقرب وقت ممكن.

منصة البراق للقبولات والمنح الدولية
طريقك نحو فرصة تعليمية أفضل 🌍🎓`;

    default:
      return `لم أفهم اختيارك بشكل واضح.

يرجى إرسال رقم من القائمة:
1️⃣ منحة دراسية
2️⃣ قبول جامعي
3️⃣ سيرة ذاتية CV
4️⃣ خطاب دافع
5️⃣ رسالة توصية
6️⃣ ملف تقديم كامل
7️⃣ استفسار عن منحة أو جامعة
8️⃣ التواصل مع مستشار

أو اكتب "القائمة" لعرض الخيارات مرة أخرى.`;
  }
}

async function sendWhatsAppMessage(to, messageText) {
  if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) {
    console.error("Missing ACCESS_TOKEN or PHONE_NUMBER_ID in environment variables.");
    return;
  }

  const url = `https://graph.facebook.com/${META_API_VERSION}/${PHONE_NUMBER_ID}/messages`;

  try {
    const response = await axios.post(
      url,
      {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: {
          preview_url: false,
          body: messageText,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Message sent successfully ✅");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("Failed to send message:");
    console.error(JSON.stringify(error.response?.data || error.message, null, 2));
  }
}

app.listen(PORT, () => {
  console.log(`Alburaq bot listening on port ${PORT}`);
});
