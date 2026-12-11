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
      className={cn(
        'block rounded-md px-2 py-1.5 text-sm text-muted-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground',
        entry.isCurrent &&
          'bg-primary/10 font-semibold text-primary hover:bg-primary/15 hover:text-primary',
      )}
    >
      {entry.label}
    </a>
  );
}

/** A nested group: collapsible, children on an indented guide line. */
function Group({ entry }: { entry: Extract<TreeEntry, { type: 'group' }> }) {
  return (
    <Collapsible defaultOpen={hasCurrent(entry.entries) || !entry.collapsed}>
      <CollapsibleTrigger className='group/trigger flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm font-medium text-foreground hover:bg-accent'>
        {entry.label}
        <ChevronRightIcon className='size-4 text-muted-foreground transition-transform group-data-[state=open]/trigger:rotate-90' />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Entries
          entries={entry.entries}
          className='ml-3 border-l border-border pl-2'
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
            <h2 className='m-0 px-2 text-xs font-semibold tracking-wide text-foreground uppercase'>
              {e.label}
            </h2>
            <Entries entries={e.entries} />
          </section>
        ),
      )}
    </nav>
  );
}
