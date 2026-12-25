async function enhanceImgPrompt() {
  const p = document.getElementById('imgPrompt').value.trim();
  if (!p) return alert('Напиши описание!');
  document.getElementById('imgStat').innerText = '✨ Улучшаю промпт...';
  const r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: p, model: 'openai',
      system: 'Translate to English and expand into a cinematic photorealistic image prompt. Return ONLY the English prompt.'
    })
  });
  const d = await r.json();
  if (d.reply) document.getElementById('imgPrompt').value = d.reply;
  document.getElementById('imgStat').innerText = 'Промпт готов!';
}

function runImg() {
  const p = document.getElementById('imgPrompt').value.trim();
  if (!p) return alert('Введи описание!');
  const model = document.getElementById('imgModel').value;
  const [w, h] = document.getElementById('imgSize').value.split('x');
  const seed = Math.floor(Math.random() * 1000000);
  const stat = document.getElementById('imgStat');
  const img = document.getElementById('imgRes');
  const dl = document.getElementById('imgDl');
  const toVid = document.getElementById('toVidBtn');

  stat.innerText = '🎨 Генерация (5–12 сек)...';
  img.style.display = 'none';
  dl.classList.add('hidden');
  toVid.classList.add('hidden');

  const url = `https://pollinations.ai{encodeURIComponent(p)}?model=${model}&width=${w}&height=${h}&seed=${seed}&nologo=true`;
  img.onload = () => {
    stat.innerText = 'Готово!';
    img.style.display = 'block';
    dl.href = url;
    dl.classList.remove('hidden');
    toVid.classList.remove('hidden');
    saveHistory(url);
  };
  img.onerror = () => { stat.innerText = 'Шлюз занят, нажми ещё раз.'; };
  img.src = url;
}

function sendToVideo() {
  const url = document.getElementById('imgRes').src;
  document.getElementById('vidImgUrl').value = url;
  document.querySelectorAll('.tab')[2].click();
}

async function runTxt() {
  const prompt = document.getElementById('txtPrompt').value.trim();
  const model = document.getElementById('txtModel').value;
  const box = document.getElementById('txtRes');
  const copyBtn = document.getElementById('copyTxtBtn');
  if (!prompt) return;
  box.classList.remove('hidden');
  box.innerText = '⏳ Думаю...';
  const r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt, model,
      userGroqKey: localStorage.getItem('groqKey'),
      userGeminiKey: localStorage.getItem('geminiKey')
    })
  });
  const d = await r.json();
  box.innerText = d.reply || d.error;
  copyBtn.classList.remove('hidden');
}

function copyTxt() {
  navigator.clipboard.writeText(document.getElementById('txtRes').innerText);
  alert('Ответ скопирован!');
}
async function makeVidPrompt() {
  const idea = document.getElementById('vidIdea').value.trim();
  if (!idea) return alert('Опиши сцену!');
  const out = document.getElementById('vidOut');
  out.value = '✨ Собираю промпт...';
  const r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: idea, model: 'openai',
      system: 'Write a vertical 9:16 handheld smartphone video prompt in English for Veo 3 / Kling AI. Keep Russian dialogue in quotes in Russian. Output ONLY the prompt.'
    })
  });
  const d = await r.json();
  out.value = d.reply || d.error;
}

function copyVid() {
  navigator.clipboard.writeText(document.getElementById('vidOut').value);
  alert('Промпт скопирован!');
}

async function runVidApi() {
  const prompt = document.getElementById('vidOut').value.trim() || document.getElementById('vidIdea').value.trim();
  const imageUrl = document.getElementById('vidImgUrl').value.trim();
  const falKey = localStorage.getItem('falKey');
  const model = document.getElementById('vidModel').value;
  const stat = document.getElementById('vidStat');
  const vid = document.getElementById('vidRes');
  if (!prompt) return alert('Введи промпт!');
  stat.innerText = imageUrl ? '⏳ Оживляю фото...' : '⏳ Отправляю в очередь рендера...';
  vid.style.display = 'none';

  const r = await fetch('/api/video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, falKey, model, imageUrl })
  });
  const data = await r.json();
  if (data.error) return stat.innerText = data.error;

  stat.innerText = '🎬 Видео рендерится (40–60 сек)...';
  const timer = setInterval(async () => {
    const sr = await fetch(`/api/video-status?statusUrl=${encodeURIComponent(data.status_url)}&falKey=${falKey}`);
    const sd = await sr.json();
    if (sd.status === 'COMPLETED') {
      clearInterval(timer);
      const resR = await fetch(`/api/video-status?statusUrl=${encodeURIComponent(data.response_url)}&falKey=${falKey}`);
      const resD = await resR.json();
      stat.innerText = 'Готово!';
      vid.src = resD.video.url;
      vid.style.display = 'block';
    }
  }, 4000);
}

function runAudioMp3() {
  const text = document.getElementById('ttsInput').value.trim();
  if (!text) return alert('Введи текст!');
  const voice = document.getElementById('ttsVoice').value;
  const stat = document.getElementById('ttsStat');
  const audio = document.getElementById('ttsAudio');
  const dl = document.getElementById('ttsDl');

  stat.innerText = '🎙 Генерирую MP3...';
  audio.style.display = 'none';
  dl.classList.add('hidden');

  const prompt = `Прочитай этот текст с выражением: ${text}`;
  const url = `https://pollinations.ai{encodeURIComponent(prompt)}?model=openai-audio&voice=${voice}`;

  audio.onloadeddata = () => {
    stat.innerText = 'Озвучка готова!';
    audio.style.display = 'block';
    dl.href = url;
    dl.classList.remove('hidden');
  };
  audio.onerror = () => { stat.innerText = 'Ошибка генерации звука, попробуй ещё раз.'; };
  audio.src = url;
}
