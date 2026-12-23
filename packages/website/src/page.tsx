import { BugMap } from "./components/bug-map";
import { Link } from "./components/link";
import { Logo } from "./components/logo";
import { Paragraph } from "./components/paragraph";

export const Page = () => (
  <div className="mx-auto max-w-[644px] px-6 py-16 text-prose sm:py-28">
    <main className="flex flex-col gap-6 text-pretty">
      <header className="mb-6 flex items-center gap-2.5">
        <Logo />
        <h1 className="font-serif text-[22px]/8 text-foreground">Formal JavaScript</h1>
      </header>
      <Paragraph className="text-foreground">
        We&rsquo;ve gotten away with writing sloppy software for a very long time.
      </Paragraph>
      <Paragraph>
        Today we check code with tests, a lossy proxy for its behavior. You can&rsquo;t test every
        single possible state of a program, you can only verify a few. And agents can now write code
        faster than anyone can check it.
      </Paragraph>
      <Paragraph>
        Formal verification checks every state. You write down what must always be true about a
        program, and a computer either confirms it holds in all of them or gives you the exact steps
        that break it.
      </Paragraph>
      <Paragraph>
        Code should be more like math. The holy grail is formal verification for all code.
      </Paragraph>
      <Paragraph>
        JavaScript has honestly always been unreliable to write (for a{" "}
        <Link href="https://github.com/denysdovhan/wtfjs">long list of reasons</Link>). TypeScript
        solved some of those problems, but what if you took it to the max?
      </Paragraph>
      <Paragraph>
        The benefits extend beyond correctness. You can check that code stays fast and that it stays
        secure the same way you check that it&rsquo;s right.
      </Paragraph>
      <Paragraph>
        Security is the big one, because right now the economics favor the attacker. A defender has
        to find and fix every single vulnerability. An attacker only needs to find one, and{" "}
        <Link href="https://www.tla-ts.com/blog/cyber">models are making that cheaper</Link>.
        Formalization makes it cheaper to defend.
      </Paragraph>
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
      <p className="mt-4">
        <Link href="https://x.com/aidenybai">Aiden Bai</Link>
        <span className="text-muted-foreground">, TLA-ts</span>
      </p>
      <BugMap />
    </main>
    <footer className="mt-24 border-t pt-6 text-sm pointer-coarse:[&_a]:py-3.5">
      <Link href="https://github.com/aidenybai/formaljs">GitHub</Link>
    </footer>
  </div>
);
