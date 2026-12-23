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
      <p>
        I&rsquo;ve always been obsessed with the dream of formalizing all software. I mean&hellip;
        who isn&rsquo;t?
      </p>
      <p>
        Currently code has tests (a lossy proxy for the behavior of the code). You can&rsquo;t test
        every single possible state of a program, you can only verify a few, and even that
        isn&rsquo;t always possible (tests can be flaky, underspecified, not thorough enough, or
        just wrong). And agents can now write code faster than anyone can check it.
      </p>
      <p>
        In reality, code should be more like math. In order for code to flourish, we need ways to
        formally verify any program.
      </p>
      <p>
        I&rsquo;m a JavaScript nerd at heart, and JavaScript has honestly always been unreliable to
        write (for a <Link href="https://github.com/denysdovhan/wtfjs">long list of reasons</Link>).
        TypeScript solved some of those problems, but what if you took it to the max?
      </p>
      <p>
        I tried <Link href="https://www.tla-ts.com">TLA-ts</Link> to find bugs in popular JavaScript
        packages. It&rsquo;s at{" "}
        <Link href="https://www.tla-ts.com/bugs">1,097 bugs in 500 projects</Link>. Most of these
        are edge cases that nobody thought to write a test for, like a tab being counted as one
        column or a multiplier overflowing.
      </p>
      <BugMap />
      <p>
        Formalizing software could do for code what formalization did for math. JavaScript runs
        everywhere (servers, mobile devices, desktop apps, basically the entire web), so we should
        probably make more of it correct.
      </p>
      <p>
        If you want to help,{" "}
        <Link href="https://github.com/aidenybai/formaljs#contribute">send a PR</Link> that
        formalizes a package, or{" "}
        <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link>{" "}
        for one you want formalized.
      </p>
      <p className="text-foreground">It&rsquo;s time to formalize all JavaScript!!</p>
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
