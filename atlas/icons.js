const paths = {
  expand: 'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
  compare: 'M3 20H21 M6 16V9 M12 16V4 M18 16V11',
  grid: 'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
  bookmark: 'M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z',
  globe: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0 M2 12H22 M12 2C6 7 6 17 12 22C18 17 18 7 12 2Z',
  book: 'M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21',
  sun: 'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0 M12 1V3 M12 21V23 M1 12H3 M21 12H23 M4 4L5.5 5.5 M18.5 18.5L20 20 M20 4L18.5 5.5 M5.5 18.5L4 20',
  moon: 'M21 14A9.5 9.5 0 0 1 10 3A9.5 9.5 0 1 0 21 14Z',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0 M16 16L21.5 21.5',
  menu: 'M3 6H21 M3 12H21 M3 18H21',
  close: 'M5 5L19 19 M19 5L5 19',
  rotate: 'M7 7C-4 9-1 18 12 18C25 18 28 9 17 7 M9 14L13 18L9 22 M12 2V10',
  reset: 'M3 10A9 9 0 1 1 5 18 M3 4V10H9',
  pose: 'M14 4A2 2 0 1 1 10 4A2 2 0 1 1 14 4 M3 6L12 9L21 6 M12 9V14L7 22 M12 14L17 22',
  diagonal: 'M19 19L5 5 M5 16V5H16',
  arrow: 'M21 12H3 M10 5L3 12L10 19',
  link: 'M10 13A5 5 0 0 0 17 13L21 9A5 5 0 0 0 14 2L11 5 M14 11A5 5 0 0 0 7 11L3 15A5 5 0 0 0 10 22L13 19',
};

export function icons(container = document) {
  for (const slot of container.querySelectorAll('i[data-icon]')) {
    slot.setAttribute('aria-hidden', 'true');
    slot.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + paths[slot.dataset.icon] + '"/></svg>';
  }
}
