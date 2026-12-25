const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
  const { prompt, model, system, userGroqKey, userGeminiKey } = req.body;
  const groqKey = userGroqKey || process.env.GROQ_API_KEY;
  const geminiKey = userGeminiKey || process.env.GEMINI_API_KEY;

  if (model.startsWith('groq:')) {
    if (!groqKey) return res.status(400).json({ error: 'Укажи Groq API Key во вкладке Ключи' });
    try {
      const r = await fetch('https://groq.com', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model.replace('groq:', ''),
          messages: [
            { role: 'system', content: system || 'Ты умный ИИ-помощник.' },
            { role: 'user', content: prompt }
          ]
        })
      });
      const data = await r.json();
      return res.json({ reply: data.choices?.[0]?.message?.content || 'Нет ответа от Groq' });
    } catch (e) {
      return res.status(500).json({ error: 'Ошибка соединения с Groq' });
    }
  }

  if (model.startsWith('gemini:')) {
    if (!geminiKey) return res.status(400).json({ error: 'Укажи Gemini API Key во вкладке Ключи' });
    try {
      const m = model.replace('gemini:', '');
      const url = `https://googleapis.com{m}:generateContent?key=${geminiKey}`;
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: (system ? system + '\n' : '') + prompt }] }] })
      });
      const data = await r.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return res.json({ reply: text || 'Ошибка ответа Gemini' });
    } catch (e) {
      return res.status(500).json({ error: 'Ошибка соединения с Gemini' });
    }
  }

  try {
    const url = `https://pollinations.ai{encodeURIComponent(prompt)}?model=${encodeURIComponent(model)}&system=${encodeURIComponent(system || '')}`;
    const r = await fetch(url);
    const text = await r.text();
    res.json({ reply: text });
  } catch (e) {
    res.status(500).json({ error: 'Бесплатный шлюз временно перегружен, попробуй ещё раз' });
  }
});

app.post('/api/video', async (req, res) => {
  const { prompt, falKey, model, imageUrl } = req.body;
  if (!falKey) return res.status(400).json({ error: 'Введи Fal.ai API Key во вкладке Ключи' });
  try {
    const endpoint = imageUrl ? 'fal-ai/wan-i2v' : (model || 'fal-ai/wan/v2.1/t2v-480p');
    const body = { prompt, aspect_ratio: '9:16' };
    if (imageUrl) body.image_url = imageUrl;

    const r = await fetch(`https://fal.run{endpoint}`, {
      method: 'POST',
      headers: { 'Authorization': `Key ${falKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка запуска видео' });
  }
});

app.get('/api/video-status', async (req, res) => {
  const { statusUrl, falKey } = req.query;
  try {
    const r = await fetch(statusUrl, { headers: { 'Authorization': `Key ${falKey}` } });
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка проверки статуса' });
  }
});

app.listen(PORT, () => console.log(`AI Studio Hub v5.1 running on port ${PORT}`));
