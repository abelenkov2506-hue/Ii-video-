window.onload = () => {
  document.getElementById('cfgGroq').value = localStorage.getItem('groqKey') || '';
  document.getElementById('cfgFal').value = localStorage.getItem('falKey') || '';
  renderHistory();
};

function tab(id, btn) {
  document.querySelectorAll('.card').forEach(e => e.classList.add('hidden'));
  document.querySelectorAll('.tab').forEach(e => e.classList.remove('active'));
  document.getElementById('p-' + id).classList.remove('hidden');
  btn.classList.add('active');
}

function saveKeys() {
  localStorage.setItem('groqKey', document.getElementById('cfgGroq').value.trim());
  localStorage.setItem('falKey', document.getElementById('cfgFal').value.trim());
  alert('Ключи сохранены в браузере!');
}

function saveHistory(url) {
  let arr = JSON.parse(localStorage.getItem('imgHist') || '[]');
  arr.unshift(url);
  if (arr.length > 9) arr = arr.slice(0, 9);
  localStorage.setItem('imgHist', JSON.stringify(arr));
  renderHistory();
}

function renderHistory() {
  const box = document.getElementById('imgHistory');
  const arr = JSON.parse(localStorage.getItem('imgHist') || '[]');
  box.innerHTML = arr.map(u => `<img src="${u}" onclick="window.open('${u}', '_blank')">`).join('');
}
