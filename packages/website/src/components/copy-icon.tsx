import { IconCheck, IconCopy, IconX } from "@pierre/icons";

const ICONS = [
  {
    Icon: IconCopy,
    className: "group-data-result/copy:scale-50 group-data-result/copy:opacity-0",
  },
  {
    Icon: IconCheck,
    className:
      "scale-50 opacity-0 group-data-[result=copied]/copy:scale-100 group-data-[result=copied]/copy:opacity-100",
  },
  {
    Icon: IconX,
    className:
      "scale-50 opacity-0 group-data-[result=failed]/copy:scale-100 group-data-[result=failed]/copy:opacity-100",
  },
];

// Shows the result that src/agent-prompt.ts sets on the control around it.
export const CopyIcon = () => (
  <span aria-hidden className="grid size-4 place-items-center">
    {ICONS.map(({ Icon, className }) => (
      <span
        key={className}
        className={`col-start-1 row-start-1 flex transition-[opacity,scale] duration-200 ease-out motion-reduce:scale-100 ${className}`}
      >
        <Icon />
      </span>
    ))}
  </span>
);
