import type { ReactNode } from "react";

interface PartProps {
  children: ReactNode;
}

const TableRoot = (props: PartProps) => (
  <div className="overflow-hidden rounded-[0.875rem] border">
    <table className="w-full border-collapse text-left text-sm text-foreground">
      {props.children}
    </table>
  </div>
);

const TableHead = (props: PartProps) => (
  <thead className="bg-muted">
    <tr className="border-b max-sm:sr-only">{props.children}</tr>
  </thead>
);

const TableHeadCell = (props: PartProps) => (
  <th className="h-9 px-4 font-normal whitespace-nowrap not-last:border-e">{props.children}</th>
);

const TableRow = (props: PartProps) => (
  <tr className="border-b last:border-b-0 hover:bg-muted/50 max-sm:flex max-sm:flex-wrap max-sm:justify-between">
    {props.children}
  </tr>
);

const TableCell = (props: PartProps) => (
  <td className="px-4 py-2.5 tabular-nums max-sm:pb-0 max-sm:first:font-medium sm:border-e">
    {props.children}
  </td>
);

interface LinkCellProps extends PartProps {
  href: string;
}

// The link fills the cell, so that it is large enough to tap.
const TableLinkCell = (props: LinkCellProps) => (
  <td className="p-0 max-sm:basis-full">
    <a
      href={props.href}
      className="flex min-h-10 items-center px-4 py-2.5 wrap-anywhere underline decoration-input decoration-dotted decoration-[1.5px] underline-offset-[3px] hover:decoration-faint focus-visible:-outline-offset-2 pointer-coarse:min-h-11"
    >
      {props.children}
    </a>
  </td>
);

export const Table = {
  Root: TableRoot,
  Head: TableHead,
  HeadCell: TableHeadCell,
  Row: TableRow,
  Cell: TableCell,
  LinkCell: TableLinkCell,
};
