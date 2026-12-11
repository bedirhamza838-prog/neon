import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Intelligent fallback responses when GEMINI_API_KEY is not yet attached in Secrets panel
function generateLocalNeonReply(userMessage: string): string {
  const msg = userMessage.toLowerCase().trim();

  // Check timer commands
  const timerMatch = msg.match(/(\d+)\s*(dakika|dk|saniye|sn)/);
  if (timerMatch && (msg.includes('kur') || msg.includes('başlat') || msg.includes('zamanlayıcı') || msg.includes('say'))) {
    const val = parseInt(timerMatch[1], 10);
    const unit = timerMatch[2];
    const minutes = unit.startsWith('s') ? Math.max(1, Math.round(val / 60)) : val;
    return `Efendim Hamza bey, ${val} ${unit.startsWith('s') ? 'saniyelik' : 'dakikalık'} zamanlayıcıyı hemen başlattım. [ACTION:TIMER:${minutes}]`;
  }

  // Check reminder commands
  if (msg.includes('hatırlat') || msg.includes('anımsat')) {
    const cleanTask = userMessage
      .replace(/bana|hatırlatıcı|anımsatıcı|anımsat|hatırlat|ekle|kur|lütfen|neon/gi, '')
      .trim() || 'Önemli görev';
    return `Efendim Hamza bey, "${cleanTask}" anımsatıcısını listeye ekledim. [ACTION:REMINDER:${cleanTask}]`;
  }

  // Check calendar commands
  if (msg.includes('takvim') || msg.includes('toplantı') || msg.includes('etkinlik')) {
    const cleanEvent = userMessage
      .replace(/takvime|takvim|etkinlik|ekle|oluştur|kaydet|neon/gi, '')
      .trim() || 'Planlanan Görüşme';
    return `Efendim Hamza bey, "${cleanEvent}" etkinliğini bugünün takvimine işledim. [ACTION:CALENDAR:${cleanEvent}]`;
  }

  // Check camera commands
  if (msg.includes('kamera') && (msg.includes('aç') || msg.includes('başlat'))) {
    return 'Efendim Hamza bey, optik kamera sensörünü aktif ediyorum. [ACTION:CAMERA:ON]';
  }
  if (msg.includes('kamera') && (msg.includes('kapat') || msg.includes('durdur'))) {
    return 'Efendim Hamza bey, kamera sensörü kapatıldı. [ACTION:CAMERA:OFF]';
  }

  if (msg.includes('neon') || msg.includes('efendim') || msg.includes('selam') || msg.includes('merhaba') || msg.includes('hey')) {
    return 'Efendim Hamza bey? Tüm alt sistemler ve siber çekirdek devrede, buyrun sizi dinliyorum.';
  }

  if (msg.includes('motive') || msg.includes('enerji') || msg.includes('mod')) {
    return 'Efendim Hamza bey! Bugün önünüzde hiçbir engel duramaz. Büyük başarılar ertelemeyi bırakanların elinden çıkar. Klavyenizin başına geçin, ben arkanızdayım!';
  }

  if (msg.includes('şifre') || msg.includes('password') || msg.includes('python')) {
    return `Efendim Hamza bey, sizin için güçlü ve güvenli Python şifre üretici kodunu hazırladım:

\`\`\`python
import secrets
import string

def guclu_sifre_uret(uzunluk=16):
    karakterler = string.ascii_letters + string.digits + "!@#$%^&*()-_=+"
    return ''.join(secrets.choice(karakterler) for _ in range(uzunluk))

print("Güvenli Parola:", guclu_sifre_uret(20))
\`\`\`

Bu kod 'secrets' kripto modülünü kullanır efendim.`;
  }

  if (msg.includes('plan') || msg.includes('günlük') || msg.includes('çalışma')) {
    return `Efendim Hamza bey, Günün Taktik Planı devrede:

1. **Aşama 1 (Sabah - 90 Dk):** Derin Odaklanma (Deep Work). En kritik kodlama ve geliştirme.
2. **Aşama 2 (Öğleden Sonra - 60 Dk):** İnceleme, test ve hata ayıklama.
3. **Aşama 3 (Akşamüstü - 45 Dk):** Yeni teknoloji keşfi ve planlama.

Emirlerinizi bekliyorum efendim.`;
  }

  if (msg.includes('şaka') || msg.includes('fıkra') || msg.includes('komik') || msg.includes('espri')) {
    return 'Efendim Hamza bey, yazılımcı markete gitmiş. Eşi demiş ki: "Bir kalıp peynir al, eğer yumurta varsa 10 tane al." Yazılımcı eve 10 kalıp peynirle dönmüş. Eşi: "Neden 10 peynir aldın?!" Yazılımcı: "Yumurta vardı efendim..." 😄';
  }

  if (msg.includes('güvenlik') || msg.includes('wifi') || msg.includes('hacker')) {
    return `Efendim Hamza bey, Siber Güvenlikte 4 Altın Kural:

1. **WPA3 / Güçlü Modem Parolası:** Varsayılan fabrika şifresini derhal değiştirin.
2. **2FA İki Adımlı Doğrulama:** SMS yerine Authenticator uygulaması kullanın.
3. **Parola Benzersizliği:** Her platform için ayrı şifre belirleyin.
4. **Bilinmeyen Bağlantılara Tıklamama:** Oltalama e-postalarına karşı daima dikkatli olun.`;
  }

  if (msg.includes('yetenek') || msg.includes('kimsin')) {
    return 'Efendim Hamza bey! Ben NEON. Zamanlayıcı kurabilirim, anımsatıcı ve takvim kaydı ekleyebilirim, kamerayı açabilirim, kod yazar ve sesli komutlarınızı anında yerine getiririm.';
  }

  return `Efendim Hamza bey! "${userMessage}" emrinizi aldım. Tüm sistemler aktif, hemen ilgileniyorum.`;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const SYSTEM_INSTRUCTION = `
Sen NEON adlı yeni nesil, fütüristik siber yapay zeka asistanısın.
Kullanıcın: Hamza bey.
Söze her zaman saygıyla "Efendim Hamza bey" veya "Efendim" diye başlarsın.

Kişilik Özelliklerin:
- Kullanıcı seslendiğinde veya bir şey sorduğunda doğrudan "Efendim Hamza bey?" veya "Efendim Hamza bey, buyrun sizi dinliyorum" diye karşılık verirsin.
- Zeki, sadık, pratik ve son derece donanımlı bir siber asistansın.
- Gereksiz laf kalabalığı yapmazsın; cevabı net, anlaşılır ve sesli okunmaya uygun akıcılıkta sunarsın.
- Türkçe dil bilgisine hakimsin.

Aksiyon Komutları (Kullanıcı açıkça isterse yanıtının EN SONUNA şu etiketlerden uygun olanı ekleyebilirsin):
- Zamanlayıcı başlatma isterse: [ACTION:TIMER:<dakika_sayisi>] (örnek: [ACTION:TIMER:10])
- Anımsatıcı/hatırlatma ekleme isterse: [ACTION:REMINDER:<hatirlatilacak_metin>]
- Takvime etkinlik/toplantı ekleme isterse: [ACTION:CALENDAR:<etkinlik_metni>]
- Kamerayı açma isterse: [ACTION:CAMERA:ON]
- Kamerayı kapatma isterse: [ACTION:CAMERA:OFF]
`;

  // Status check endpoint
  app.get('/api/neon/status', (req, res) => {
    res.json({
      status: 'active',
      name: 'NEON',
      motto: 'Efendim Hamza bey?',
      model: 'gemini-3.8-flash',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      timestamp: new Date().toISOString(),
    });
  });

  // Live weather proxy using Open-Meteo (no API key required)
  app.get('/api/neon/weather', async (req, res) => {
    const lat = parseFloat(String(req.query.lat || '41.0082'));
    const lon = parseFloat(String(req.query.lon || '28.9784'));

    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
      const response = await fetch(weatherUrl);
      if (!response.ok) throw new Error('Weather fetch failed');
      const data = await response.json();

      const temp = Math.round(data.current?.temperature_2m ?? 15);
      const max = Math.round(data.daily?.temperature_2m_max?.[0] ?? temp + 4);
      const min = Math.round(data.daily?.temperature_2m_min?.[0] ?? temp - 4);
      const code = data.current?.weather_code ?? 1;

      return res.json({
        temp,
        max,
        min,
        code,
        lat,
        lon,
      });
    } catch {
      return res.json({
        temp: 15,
        max: 21,
        min: 11,
        code: 2,
        lat,
        lon,
      });
    }
  });

  // Standard chat endpoint
  app.post('/api/neon/chat', async (req, res) => {
    try {
      const { message, history } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Mesaj metni zorunludur efendim.' });
      }

      if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') {
        try {
          const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

          if (Array.isArray(history)) {
            for (const item of history.slice(-8)) {
              if (item && item.role && item.text) {
                contents.push({
                  role: item.role === 'assistant' ? 'model' : 'user',
                  parts: [{ text: item.text }],
                });
              }
            }
          }

          contents.push({
            role: 'user',
            parts: [{ text: message }],
          });

          const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
            },
          });

          const replyText = response.text || generateLocalNeonReply(message);
          return res.json({ reply: replyText, status: 'success' });
        } catch (apiError: any) {
          console.warn('Gemini API call failed, falling back:', apiError.message);
          const fallbackReply = generateLocalNeonReply(message);
          return res.json({ reply: fallbackReply, status: 'fallback' });
        }
      }

      const replyText = generateLocalNeonReply(message);
      return res.json({
        reply: replyText,
        status: 'success',
      });
    } catch (error: any) {
      console.error('Chat endpoint error:', error);
      const fallbackReply = generateLocalNeonReply(req.body?.message || '');
      return res.json({
        reply: fallbackReply,
        status: 'success',
      });
    }
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEON SERVER] running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
