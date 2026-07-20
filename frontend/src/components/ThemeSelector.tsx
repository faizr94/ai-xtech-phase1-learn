import { useEffect, useState } from 'react';

const themes = [
  { id: 'apple', name: 'Apple' },
  { id: 'skyglass', name: 'Skyglass' },
  { id: 'midnight-radar', name: 'Midnight Radar' },
  { id: 'sunlit-paper', name: 'Sunlit Paper' },
  { id: 'aurora-pulse', name: 'Aurora Pulse' },
  { id: 'coastal-calm', name: 'Coastal Calm' },
  { id: 'storm-signal', name: 'Storm Signal' },
  { id: 'alpine-ledger', name: 'Alpine Ledger' },
  { id: 'citrus-forecast', name: 'Citrus Forecast' },
  { id: 'monochrome-climate', name: 'Monochrome Climate' },
  { id: 'desert-horizon', name: 'Desert Horizon' },
  { id: 'neo-metro', name: 'Neo Metro' },
] as const;

type ThemeId = (typeof themes)[number]['id'];

const storageKey = 'weather-starter-theme';

function getInitialTheme(): ThemeId {
  const savedTheme = window.localStorage.getItem(storageKey);
  return themes.some((theme) => theme.id === savedTheme) ? (savedTheme as ThemeId) : 'apple';
}

export function ThemeSelector() {
  const [theme, setTheme] = useState<ThemeId>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(storageKey, theme);
  }, [theme]);

  return (
    <label className="theme-selector">
      <span className="theme-selector__label">Theme</span>
      <select
        className="theme-selector__select"
        value={theme}
        onChange={(event) => setTheme(event.target.value as ThemeId)}
        aria-label="Choose visual theme"
      >
        {themes.map((option) => (
          <option
            key={option.id}
            value={option.id}
          >
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}
