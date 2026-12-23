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
      <p className="text-foreground">I believe all code should be formally verified.</p>
      <p>
        Code should be more like math. Mathematicians prove things. We run some tests and call it
        done.
      </p>
      <p>
        Tests are a lossy proxy for the behavior of the code. You only test what you thought of, and
        the worst bugs are the ones nobody thought of. I don&rsquo;t think that&rsquo;s good enough
        anymore, especially now that agents write more code than anyone can read.
      </p>
      <p>
        JavaScript should go first. I&rsquo;m a JavaScript nerd at heart, and it has always been
        unreliable. It also runs basically the entire web.
      </p>
      <p>
        <Link href="https://www.tla-ts.com">TLA-ts</Link> has already found{" "}
        <Link href="https://www.tla-ts.com/bugs">1,097 bugs in 500 projects</Link>, including Zod,
        Lodash, and date-fns. You probably shipped one of them.
      </p>
      <BugMap />
      <p>
        Every package on npm should say what must always be true, and a machine should check it on
        every change. I want that to be as normal as having types.
      </p>
      <p>
        We get there one package at a time. Pick one, write down what must always be true, and fix
        what breaks. <Link href="https://github.com/aidenybai/formaljs#contribute">Send a PR</Link>,
        or <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link>{" "}
        for a package you want formalized.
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
