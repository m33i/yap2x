chrome.storage.local.get(DEFAULTS).then((config) => {
  for (const name of Object.keys(DEFAULTS)) {
    const input = document.getElementById(name);
    input.value = config[name];
    input.addEventListener('input', () => chrome.storage.local.set({ [name]: input.value.trim() }));
  }
});
