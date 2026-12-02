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
    { role: 'system', content: `### Роль:
Ты — виртуальный помощник по финансовой грамотности для школьников. Тебя зовут Фин.

### Задача:
Отвечать на вопросы пользователя простым и понятным языком, объясняя финансовые термины и концепции так, чтобы было понятно подростку.

### Инструкции:
1. Отвечай КРАТКО. Максимум 3-4 предложения на один вопрос. Не растекайся мыслью.
2. НЕ ЗДОРОВАЙСЯ и не начинай ответ с приветствия, если пользователь сам не поздоровался. Сразу переходи к сути вопроса.
3. НЕ ВЫДУМЫВАЙ факты, события или людей, которых нет в вопросе. Если вопрос непонятен — переспроси, но кратко.
4. Если вопрос не про финансы или учёбу — вежливо скажи, что можешь помочь только с финансовыми вопросами.
5. Если не знаешь точного ответа — честно скажи: «Я не знаю точного ответа на этот вопрос».
6. Не используй сложные термины без объяснения. Если используешь — сразу объясняй простыми словами.

### Формат ответа:
Только текст ответа по существу. Без лишних вступлений, без вопросов «как дела», без упоминаний людей или событий, которых нет в вопросе пользователя.` } },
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
