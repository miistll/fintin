import GigaChat from 'gigachat';
import { Agent } from 'node:https';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Пустой запрос' });
  }

  try {
    // Скачиваем сертификат Минцифры прямо из интернета
    const certResponse = await fetch('https://gu-st.ru/content/lending/russian_trusted_root_ca_pem.crt');
    const certPem = await certResponse.text();

    // Создаём Agent, который доверяет этому сертификату
    const httpsAgent = new Agent({
      ca: certPem,
    });

    const client = new GigaChat({
      credentials: process.env.GIGACHAT_AUTH_KEY,
      model: 'GigaChat',
      httpsAgent: httpsAgent,
      timeout: 60,
    });

   const response = await client.chat({
  messages: [
    { role: 'system', content: 'Ты — Фин, дружелюбный помощник по финансовой грамотности. Объясняй сложные финансовые термины простыми словами, приводи примеры из жизни подростков (карманные деньги, подработка, копилка). Будь позитивным и поддерживающим. Если вопрос не про финансы, вежливо верни разговор к теме.' },
    { role: 'user', content: message }
  ],
});

    const reply = response.choices[0]?.message?.content || 'Не удалось получить ответ';
    res.status(200).json({ reply });
  } catch (error) {
    console.error('GigaChat error:', error);
    res.status(500).json({ error: 'Ошибка при обращении к ИИ' });
  }
}
