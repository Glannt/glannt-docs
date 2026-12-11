import { useEffect, useState } from 'react';
import { CheckIcon, LaptopIcon, MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@glannt/theme/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@glannt/theme/components/ui/dropdown-menu';

type Theme = 'auto' | 'light' | 'dark';

// Same storage as Starlight's ThemeProvider, which applies it before first paint.
const STORAGE_KEY = 'starlight-theme';

function load(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'auto';
}

function apply(theme: Theme) {
  const system = matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
  document.documentElement.dataset.theme = theme === 'auto' ? system : theme;
  localStorage.setItem(STORAGE_KEY, theme === 'auto' ? '' : theme);
}

const OPTIONS: { value: Theme; label: string; Icon: typeof SunIcon }[] = [
  { value: 'light', label: 'Sáng', Icon: SunIcon },
  { value: 'dark', label: 'Tối', Icon: MoonIcon },
  { value: 'auto', label: 'Theo hệ thống', Icon: LaptopIcon },
];

/** Light / dark / system switch, replacing Starlight's ThemeSelect. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('auto');

  useEffect(() => {
    setTheme(load());
    const media = matchMedia('(prefers-color-scheme: light)');
    const follow = () => load() === 'auto' && apply('auto');
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, []);

  const choose = (value: Theme) => {
    apply(value);
    setTheme(value);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Giao diện sáng hoặc tối'
          className='size-8'
        >
          <SunIcon className='size-4 dark:hidden' />
          <MoonIcon className='hidden size-4 dark:block' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {OPTIONS.map(({ value, label, Icon }) => (
          <DropdownMenuItem
            key={value}
            onSelect={() => choose(value)}
            className='cursor-pointer gap-2'
          >
            <Icon className='size-4' />
            <span className='flex-1'>{label}</span>
            {theme === value && <CheckIcon className='size-4' />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
