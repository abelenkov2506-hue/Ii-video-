const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
  const { prompt, model, system, userGroqKey } = req.body;
  const groqKey = userGroqKey || process.env.GROQ_API_KEY;

  if (groqKey && model.startsWith('groq:')) {
    const cleanModel = model.replace('groq:', '');
    try {
      const r = await fetch('https://groq.com', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: cleanModel,
          messages: [
            { role: 'system', content: system || 'Ты полезный ИИ-помощник.' },
            { role: 'user', content: prompt }
          ]
        })
      });
      const data = await r.json();
      return res.json({ reply: data.choices[0].message.content });
    } catch (e) {
      return res.status(500).json({ error: 'Ошибка Groq API' });
    }
  }

  try {
    const url = `https://pollinations.ai{encodeURIComponent(prompt)}?model=${encodeURIComponent(model)}&system=${encodeURIComponent(system || '')}`;
    const r = await fetch(url);
    const text = await r.text();
    res.json({ reply: text });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка шлюза нейросети' });
  }
});

app.post('/api/video', async (req, res) => {
  const { prompt, falKey, model } = req.body;
  if (!falKey) {
    return res.status(400).json({ error: 'Введи API-ключ Fal.ai во вкладке Настройки' });
  }
  try {
    const endpoint = model || 'fal-ai/wan/v2.1/t2v-480p';
    const r = await fetch(`https://fal.run{endpoint}`, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${falKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt, aspect_ratio: '9:16' })
    });
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка запуска видео-генерации' });
  }
});

app.get('/api/video-status', async (req, res) => {
  const { statusUrl, falKey } = req.query;
  try {
    const r = await fetch(statusUrl, {
      headers: { 'Authorization': `Key ${falKey}` }
    });
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка проверки статуса' });
  }
});

app.listen(PORT, () => console.log(`AI Studio Hub v3 запущен на порту ${PORT}`));

