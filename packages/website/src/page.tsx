import { BugMap } from "./components/bug-map";
import { Link } from "./components/link";

export const Page = () => (
  <div className="mx-auto max-w-[644px] px-6 py-16 text-prose sm:py-28">
    <main className="flex flex-col gap-6 text-pretty">
      <h1 className="mb-6 flex items-center gap-2 font-serif text-[22px]/8 text-foreground">
        <svg
          aria-hidden
          viewBox="0 0 9 9"
          fill="currentColor"
          shapeRendering="crispEdges"
          className="size-[18px]"
        >
          <path d="M0 0h1v2h-1zM8 0h1v2h-1zM1 2h1v1h-1zM7 2h1v1h-1zM1 3h7v1h-7zM2 4h1v2h-1zM6 4h1v2h-1zM3 6h1v2h-1zM5 6h1v2h-1zM4 8h1v1h-1z" />
        </svg>
        Formal JavaScript
      </h1>
      <p className="text-foreground">All JavaScript should be formally verified.</p>
      <p>
        JavaScript runs on servers, phones, desktops, and basically the entire web. We trust it with
        almost everything, and we check it with types and tests. Types don&rsquo;t say what a
        function should do. A test only covers the case somebody thought to write.
      </p>
      <p>
        That was fine when people wrote the code. Now agents write it faster than anyone can review
        it. The bottleneck is no longer writing software, it&rsquo;s knowing that the software is
        right.
      </p>
      <p>
        Formal verification checks every state a model can reach. When a rule breaks, you get the
        exact steps that broke it. Mathematicians already work this way with agents, and I think
        software is next.
      </p>
      <p>
        It already works on the packages you install.{" "}
        <Link href="https://www.tla-ts.com">TLA-ts</Link> has found{" "}
        <Link href="https://www.tla-ts.com/bugs">1,097 bugs in 500 projects</Link>, including Zod,
        Lodash, and date-fns. Most of them are edge cases that nobody thought to test.
      </p>
      <BugMap />
      <p>
        I believe the rules belong next to the code, in the same language, checked on every change.
        You shouldn&rsquo;t need a month of study or a separate spec that goes stale. You still have
        to say what correct means. Nobody can do that part for you.
      </p>
      <p>
        This is an open effort.{" "}
        <Link href="https://github.com/aidenybai/formaljs">The repository</Link> collects formal
        patches for packages. Each one is a model of what must always be true, and a patch that
        makes it true. To suggest a package,{" "}
        <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link>.
        To formalize one,{" "}
        <Link href="https://github.com/aidenybai/formaljs#contribute">send a pull request</Link>.
        Every pull request is checked before it merges.
      </p>
      <p className="text-foreground">It&rsquo;s time to formalize all JavaScript.</p>
      <div className="mt-4 flex flex-col gap-2">
        <p className="font-hand text-[2.75rem]/[1.3] text-foreground">Aiden Bai</p>
        <p className="text-sm text-muted-foreground">December 22, 2026</p>
      </div>
    </main>
    <footer className="mt-24 border-t pt-6 text-sm pointer-coarse:[&_a]:py-3.5">
      <Link href="https://github.com/aidenybai/formaljs">GitHub</Link>
    </footer>
  </div>
);
