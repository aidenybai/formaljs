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
        The benefits go beyond correctness, to performance and security. Security is asymmetric: an
        attacker only has to succeed once, and a defender has to succeed every time. It&rsquo;s also
        getting cheaper to attack. In{" "}
        <Link href="https://www.cyberwarbench.com">CyberWarBench</Link>, an agent broke into several
        servers on a simulated company network for $0.23. Formalization makes it less asymmetric, by
        making it cheaper to defend.
      </Paragraph>
      <Paragraph>
        JavaScript should go first. It has honestly always been unreliable to write (for a{" "}
        <Link href="https://github.com/denysdovhan/wtfjs">long list of reasons</Link>), and it runs
        basically the entire web. If we can formalize JavaScript, we can formalize anything.
      </Paragraph>
      <Paragraph>
        We have decades of software to go back and get right. To help,{" "}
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
