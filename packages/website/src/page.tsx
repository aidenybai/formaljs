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
        Math is already experiencing a renaissance because of it. For code, it always took too much
        specialized human labor, which is exactly the kind of problem agents are getting really good
        at solving. For the first time, formal verification for all code is within reach.
      </Paragraph>
      <Paragraph>
        The benefits go beyond correctness, to performance and security. Today a defender has to
        find and fix every single vulnerability, and an attacker only needs to find one.{" "}
        <Link href="https://www.tla-ts.com/blog/cyber">Models are making attacks cheaper</Link>.
        Formalization makes it cheaper to defend.
      </Paragraph>
      <Paragraph>
        JavaScript should go first. It has honestly always been unreliable to write (for a{" "}
        <Link href="https://github.com/denysdovhan/wtfjs">long list of reasons</Link>), and it runs
        basically the entire web. If we can formalize JavaScript, we can formalize anything.
      </Paragraph>
      <Paragraph>
        We have decades of software to go back and get right. Nobody can do that alone, but anyone
        can start with one package.{" "}
        <Link href="https://github.com/aidenybai/formaljs#contribute">Send a PR</Link> that
        formalizes it, or{" "}
        <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link> to
        put it on the list.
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
