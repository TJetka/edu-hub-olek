import { links, readPreferences, savePreferences } from './preferences.js';

const dialog = document.querySelector('dialog');
const form = document.querySelector('form');
const status = document.querySelector('#notice');
const open = document.querySelector('#parents');
let settings = readPreferences();

function showSettings() {
  const routes = links(settings);
  for (const activity of ['maths', 'reading']) {
    document.getElementById(activity).href = routes[activity];
    form.elements[activity].value = settings[activity];
  }
}

open.addEventListener('click', () => {
  showSettings();
  dialog.showModal();
});
document.querySelector('#close').addEventListener('click', () => dialog.close());
form.addEventListener('submit', event => {
  event.preventDefault();
  settings = Object.fromEntries(new FormData(form));
  const saved = savePreferences(settings);
  showSettings();
  dialog.close();
  status.textContent = saved ? 'Ustawienia zapisane.' : 'Pamięć jest niedostępna. Skróty działają do opuszczenia strony.';
});
window.addEventListener('storage', () => {
  if (dialog.open) return;
  settings = readPreferences();
  showSettings();
});
showSettings();
