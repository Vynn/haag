// Kurragömma glance: a clock face with a hand for each person, pointing at
// where they are. An easter egg: shown only while easter eggs are on. Its
// code loads only when it's on.
const manifest = {
  format: 'haag-glance/v1',
  name: 'kurragoemma',
  element: 'haag-kurragoemma',
  title: 'Kurragömma',
  version: '0.8.0',
};

(window.haagGlances ||= []).push({
  manifest,
  url: import.meta.url,
  // Load with this file's cache tag, so an update refreshes every file.
  load() {
    const url = new URL('./glance.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    return import(url);
  },
});
