/** Parent choices only. Never store reading events or merge the two activities' scores. */
export const key = 'licze-czytam.preferences.v1';
export const planets = ['dodawanie', 'odejmowanie', 'mnozenie', 'podzielnosc', 'final'];
export const mathsChoices = [...planets, 'puchar', 'nalesniki'];
export const levels = ['proste', 'trudniejsze'];

export function preferences(value) {
  return {
    maths: mathsChoices.includes(value?.maths) ? value.maths : '',
    reading: levels.includes(value?.reading) ? value.reading : '',
  };
}

export function readPreferences() {
  try {
    return preferences(JSON.parse(localStorage.getItem(key)));
  } catch {
    return preferences();
  }
}

export function savePreferences(value) {
  try {
    localStorage.setItem(key, JSON.stringify(preferences(value)));
    return true;
  } catch {
    return false;
  }
}

/** Only known routes can be built from browser storage. */
export function links(value) {
  const { maths, reading } = preferences(value);
  return {
    maths: './licze/' + (maths ? '#' + maths : ''),
    reading: './czytam/' + (reading ? '#' + reading : ''),
  };
}
