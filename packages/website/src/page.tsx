import { BugMap } from "./components/bug-map";
import { Link } from "./components/link";
import { Paragraph } from "./components/paragraph";

export const Page = () => (
  <div className="mx-auto max-w-[644px] px-6 py-16 text-prose sm:py-28">
    <main className="flex flex-col gap-6 text-pretty">
      <h1 className="mb-6 flex items-center gap-2.5 font-serif text-[22px]/8 text-foreground">
        <svg aria-hidden viewBox="0 0 24 24" className="size-6">
          <path fill="#f7df1e" d="M0 0h24v24H0z" />
          <path
            fill="none"
            stroke="#000"
            strokeWidth="2.4"
            strokeMiterlimit="1.5"
            d="M8.2 7.2L14.5 20.32L20.8 7.2M10.6 11.79H18.4"
          />
        </svg>
        Formal JavaScript
      </h1>
      <Paragraph>The holy grail is formal verification for all code.</Paragraph>
      <Paragraph>
        Currently code has tests (a lossy proxy for the behavior of the code). You can&rsquo;t test
        every single possible state of a program, you can only verify a few, and even that
        isn&rsquo;t always possible (tests can be flaky, underspecified, not thorough enough, or
        just wrong). And agents can now write code faster than anyone can check it.
      </Paragraph>
      <Paragraph>
        In reality, code should be more like math. In order for code to flourish, we need ways to
        formally verify any program.
      </Paragraph>
      <Paragraph>
        JavaScript has honestly always been unreliable to write (for a{" "}
        <Link href="https://github.com/denysdovhan/wtfjs">long list of reasons</Link>). TypeScript
        solved some of those problems, but what if you took it to the max?
      </Paragraph>
      <Paragraph>
        <Link href="https://www.tla-ts.com">TLA-ts</Link> has found{" "}
        <Link href="https://www.tla-ts.com/bugs">1,097 bugs in 500 projects</Link>, including Zod,
        Lodash, and TypeScript.
      </Paragraph>
      <BugMap />
      <Paragraph>
        Formalizing software could do for code what formalization did for math. JavaScript runs
        everywhere (servers, mobile devices, desktop apps, basically the entire web), so we should
        probably make more of it correct.
      </Paragraph>
      <Paragraph>
        If you want to help,{" "}
        <Link href="https://github.com/aidenybai/formaljs#contribute">send a PR</Link> that
        formalizes a package, or{" "}
        <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link>{" "}
        for one you want formalized.
      </Paragraph>
      <Paragraph className="text-foreground">
        It&rsquo;s time to formalize all JavaScript!!
      </Paragraph>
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
