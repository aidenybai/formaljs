import { Link } from "./components/link";
import { Section } from "./components/section";
import { Table } from "./components/table";
import { BUG_COUNT, BUGS_URL, COUNTED_ON, PACKAGES, PROJECT_COUNT } from "./packages";

export const Page = () => (
  <div className="mx-auto max-w-[644px] px-6 py-16 text-prose sm:py-28">
    <main>
      <header className="flex flex-col gap-4">
        <h1 className="flex items-center gap-2 font-serif text-[22px]/8 text-foreground">
          <svg
            aria-hidden
            viewBox="0 0 9 9"
            fill="currentColor"
            shapeRendering="crispEdges"
            className="size-[18px]"
          >
            <path d="M0 0h1v2h-1zM8 0h1v2h-1zM1 2h1v1h-1zM7 2h1v1h-1zM1 3h7v1h-7zM2 4h1v2h-1zM6 4h1v2h-1zM3 6h1v2h-1zM5 6h1v2h-1zM4 8h1v1h-1z" />
          </svg>
          Formal JS
        </h1>
        <p className="text-pretty">
          An effort to formally verify the JavaScript everyone depends on.
        </p>
      </header>
      <div className="mt-16 flex flex-col gap-16">
        <Section title="Why JavaScript needs this">
          <p className="text-pretty">
            JavaScript runs on servers, phones, desktops, and basically the entire web. We check it
            with types and tests. Types don&rsquo;t say what a function should do, and a test only
            covers the case somebody thought to write.
          </p>
          <p className="text-pretty">
            Agents now write code faster than anyone can review it, so the bottleneck is verifying
            the code. Formal verification helps because it checks every state a model can reach, and
            shows the exact steps to any state that breaks a rule.
          </p>
          <p className="text-pretty">
            Formalization is changing math. I think it can do the same for software, and JavaScript
            is where I want to start.
          </p>
        </Section>
        <Section title="Packages checked so far">
          <p className="text-pretty">
            <Link href="https://www.tla-ts.com">TLA-ts</Link> has found{" "}
            {BUG_COUNT.toLocaleString("en-US")} bugs in {PROJECT_COUNT} JavaScript and TypeScript
            projects, as of {COUNTED_ON}. Here are {PACKAGES.length} of those projects:
          </p>
          <Table.Root>
            <Table.Head>
              <Table.HeadCell>Package</Table.HeadCell>
              <Table.HeadCell>Bugs</Table.HeadCell>
              <Table.HeadCell>One of them</Table.HeadCell>
            </Table.Head>
            <tbody>
              {PACKAGES.map((entry) => (
                <Table.Row key={entry.name}>
                  <Table.Cell>{entry.name}</Table.Cell>
                  <Table.Cell>
                    {entry.bugs}
                    <span className="text-faint sm:hidden">
                      {entry.bugs === 1 ? " bug" : " bugs"}
                    </span>
                  </Table.Cell>
                  <Table.LinkCell href={`${BUGS_URL}/${entry.slug}`}>
                    {entry.finding}
                  </Table.LinkCell>
                </Table.Row>
              ))}
            </tbody>
          </Table.Root>
          <p className="text-pretty">
            Each model covers one behavior, not the whole package, so there is a lot left to do. You
            can <Link href={BUGS_URL}>read every bug</Link> with its model and proposed fix.
          </p>
        </Section>
        <Section title="How to help">
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-pretty marker:text-faint">
            <li>Pick a package you depend on.</li>
            <li>
              Write down what must always be true, then{" "}
              <Link href="https://www.tla-ts.com/docs/quickstart">check it with TLA-ts</Link>.
            </li>
            <li>Send the fix to the maintainers, and keep the check in the repository.</li>
          </ol>
        </Section>
        <section aria-label="Signature" className="flex flex-col gap-2">
          <p className="text-pretty text-foreground">
            It&rsquo;s time to formalize all JavaScript.
          </p>
          <p className="font-hand text-[2.75rem]/[1.3] text-foreground">Aiden Bai</p>
          <p className="text-sm text-muted-foreground">December 22, 2026</p>
        </section>
      </div>
    </main>
    <footer className="mt-24 flex flex-wrap justify-between gap-x-6 border-t pt-6 text-sm pointer-coarse:[&_a]:py-3.5">
      <Link href="https://aidenybai.com">aidenybai.com</Link>
      <Link href="https://github.com/aidenybai/formaljs">GitHub</Link>
    </footer>
  </div>
);
