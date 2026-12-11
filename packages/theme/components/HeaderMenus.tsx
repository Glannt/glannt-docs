import { CheckIcon, ChevronDownIcon } from 'lucide-react';
import { Button } from '@glannt/theme/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@glannt/theme/components/ui/dropdown-menu';

export interface MenuOption {
  label: string;
  href: string;
  hint?: string;
  selected: boolean;
}

interface LinkMenuProps {
  /** Shown above the options, also the trigger's accessible name. */
  title: string;
  /** Trigger text. */
  value: string;
  options: MenuOption[];
}

/** A header dropdown whose options are links: project picker, version picker. */
export function LinkMenu({ title, value, options }: LinkMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          aria-label={`${title}: ${value}`}
          className='h-8 gap-1 border px-2.5 font-semibold'
        >
          {value}
          <ChevronDownIcon className='size-3.5 opacity-60' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='start'
        className='min-w-52'
      >
        <DropdownMenuLabel className='text-xs font-normal text-muted-foreground'>
          {title}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {options.map((o) => (
          <DropdownMenuItem
            key={o.href}
            asChild
          >
            <a
              href={o.href}
              aria-current={o.selected ? 'page' : undefined}
              className='flex cursor-pointer items-center gap-2'
            >
              <CheckIcon
                className={o.selected ? 'size-4' : 'size-4 opacity-0'}
              />
              <span className='flex-1'>{o.label}</span>
              {o.hint && (
                <span className='text-xs text-muted-foreground'>{o.hint}</span>
              )}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
