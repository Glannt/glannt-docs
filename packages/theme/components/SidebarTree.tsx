import { ChevronRightIcon } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@glannt/theme/components/ui/collapsible';
import { cn } from '@glannt/theme/lib/utils';

export type TreeEntry =
  | { type: 'link'; label: string; href: string; isCurrent: boolean }
  | { type: 'group'; label: string; collapsed: boolean; entries: TreeEntry[] };

function hasCurrent(entries: TreeEntry[]): boolean {
  return entries.some((e) =>
    e.type === 'link' ? e.isCurrent : hasCurrent(e.entries),
  );
}

function Link({ entry }: { entry: Extract<TreeEntry, { type: 'link' }> }) {
  return (
    <a
      href={entry.href}
      aria-current={entry.isCurrent ? 'page' : undefined}
      className={cn('nav-item', entry.isCurrent && 'nav-item-active')}
    >
      {entry.label}
    </a>
  );
}

/** A nested group: collapsible, children on an indented guide line. */
function Group({ entry }: { entry: Extract<TreeEntry, { type: 'group' }> }) {
  return (
    <Collapsible defaultOpen={hasCurrent(entry.entries) || !entry.collapsed}>
      <CollapsibleTrigger className='nav-item group/trigger flex w-full items-center justify-between text-left font-medium text-foreground'>
        {entry.label}
        <ChevronRightIcon className='size-4 text-muted-foreground transition-transform group-data-[state=open]/trigger:rotate-90' />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Entries
          entries={entry.entries}
          className='nav-indent'
        />
      </CollapsibleContent>
    </Collapsible>
  );
}

function Entries({
  entries,
  className,
}: {
  entries: TreeEntry[];
  className?: string;
}) {
  return (
    <ul className={cn('m-0 flex list-none flex-col gap-0.5 p-0', className)}>
      {entries.map((e) => (
        <li
          key={e.type === 'link' ? e.href : e.label}
          className='m-0'
        >
          {e.type === 'link' ? <Link entry={e} /> : <Group entry={e} />}
        </li>
      ))}
    </ul>
  );
}

/**
 * The docs sidebar. Top-level groups are section headings (always open);
 * deeper groups collapse, with their pages on an indented line.
 */
export function SidebarTree({ entries }: { entries: TreeEntry[] }) {
  return (
    <nav
      aria-label='Mục lục tài liệu'
      className='flex flex-col gap-6'
    >
      {entries.map((e) =>
        e.type === 'link' ? (
          <Link
            key={e.href}
            entry={e}
          />
        ) : (
          <section
            key={e.label}
            className='flex flex-col gap-1'
          >
            <h2 className='nav-heading'>{e.label}</h2>
            <Entries entries={e.entries} />
          </section>
        ),
      )}
    </nav>
  );
}
