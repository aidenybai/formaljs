import entries from "../../../formalized/index.json";
import { Link } from "./link";

const MODELS_URL = "https://github.com/aidenybai/formaljs/blob/main/packages/formalized";
const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export const PackageIndex = () => (
  <ul aria-label="Formalized packages" className="border-y">
    {entries.map((entry) => (
      <li key={entry.model} className="flex flex-col gap-1 border-t py-4 first:border-t-0">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <Link href={`${MODELS_URL}/${entry.model}`}>
            {entry.package}@{entry.version}
          </Link>
          <span className="text-sm text-muted-foreground">
            {entry.author},{" "}
            <time dateTime={entry.date}>{DATE_FORMAT.format(new Date(entry.date))}</time>
          </span>
        </p>
        <p className="text-sm text-pretty text-muted-foreground">{entry.rule}</p>
      </li>
    ))}
  </ul>
);
