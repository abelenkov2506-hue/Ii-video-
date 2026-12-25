const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
  const { prompt, model, system } = req.body;
  const groqKey = process.env.GROQ_API_KEY;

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

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
