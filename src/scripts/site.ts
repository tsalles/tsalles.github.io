const themeButton = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const themeStatus = document.querySelector<HTMLElement>('[data-theme-status]');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let explicitTheme = false;
try {
  const saved = localStorage.getItem('tsalles-theme');
  explicitTheme = saved === 'light' || saved === 'dark';
} catch (error) {
  console.warn('The saved color preference could not be read.', error);
}
const themeParam = new URLSearchParams(location.search).get('clawpilotTheme');
explicitTheme ||= themeParam === 'light' || themeParam === 'dark';

function updateThemeLabel(): void {
  if (!themeButton) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
}

if (themeButton) {
  themeButton.hidden = false;
  updateThemeLabel();
  themeButton.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    explicitTheme = true;
    updateThemeLabel();
    const url = new URL(location.href);
    if (url.searchParams.has('clawpilotTheme')) {
      url.searchParams.set('clawpilotTheme', theme);
      history.replaceState(null, '', url);
    }
    try {
      localStorage.setItem('tsalles-theme', theme);
      if (themeStatus) themeStatus.textContent = `${theme === 'dark' ? 'Dark' : 'Light'} theme enabled.`;
    } catch (error) {
      console.warn('The color preference could not be saved.', error);
      if (themeStatus) themeStatus.textContent = 'Theme changed for this visit. Your browser did not allow saving the preference.';
    }
  });
}

systemTheme.addEventListener('change', (event) => {
  if (!explicitTheme) {
    document.documentElement.dataset.theme = event.matches ? 'dark' : 'light';
    updateThemeLabel();
  }
});

const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.getElementById('main-nav');
if (menuButton && menu) {
  menuButton.hidden = false;
  const setOpen = (open: boolean): void => {
    menu.dataset.open = String(open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', `${open ? 'Close' : 'Open'} navigation`);
  };
  menuButton.addEventListener('click', () => setOpen(menu.dataset.open !== 'true'));
  menu.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.dataset.open === 'true') {
      setOpen(false);
      menuButton.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (event.target instanceof Node && !menu.contains(event.target) && !menuButton.contains(event.target)) setOpen(false);
  });
  matchMedia('(min-width: 761px)').addEventListener('change', () => setOpen(false));
}

document.querySelectorAll<HTMLButtonElement>('[data-print]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => window.print());
});
