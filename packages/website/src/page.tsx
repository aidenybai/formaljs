import { AgentPrompt } from "./components/agent-prompt";
import { BugMap } from "./components/bug-map";
import { Link } from "./components/link";
import { Logo } from "./components/logo";
import { PackageIndex } from "./components/package-index";
import { Paragraph } from "./components/paragraph";

export const Page = () => (
  <div className="mx-auto max-w-[644px] px-6 py-16 text-prose sm:py-28">
    <main className="flex flex-col gap-6 text-pretty">
      <header className="flex flex-col gap-10">
        <div className="flex items-center gap-2.5">
          <Logo />
          <p className="font-serif text-lg text-foreground">Formal JavaScript</p>
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="font-serif text-[28px]/[1.25] text-balance text-foreground sm:text-[34px]/[1.2]">
            An open index of formally verified JavaScript.
          </h1>
          <p>Verify an npm package with your agent, patch what breaks, and add it to the index.</p>
        </div>
      </header>
      <AgentPrompt />
      <div className="mt-4 mb-10">
        <PackageIndex />
      </div>
      <Paragraph className="text-foreground">
        We&rsquo;ve gotten away with writing sloppy software for a very long time.
      </Paragraph>
      <Paragraph>
        Formal verification proves that code does what it&rsquo;s supposed to in every possible
        case, like proving a theorem in math.
      </Paragraph>
      <Paragraph>
        Math itself is experiencing a renaissance because of it. For code, it always took too much
        specialized human labor, which is exactly the kind of problem agents are getting really good
        at solving. For the first time, formal verification for all code is within reach.
      </Paragraph>
      <Paragraph>
        The benefits go beyond correctness, to performance and security. Security is asymmetric: an
        attacker only has to succeed once, and a defender has to succeed every time. It&rsquo;s also{" "}
        <Link href="https://www.tla-ts.com/blog/cyber">getting cheaper to attack</Link>.
        Formalization makes it less asymmetric, by making it cheaper to defend.
      </Paragraph>
      <Paragraph>
        JavaScript should go first. It has honestly always been unreliable to write (for a{" "}
        <Link href="https://github.com/denysdovhan/wtfjs">long list of reasons</Link>), and it runs
        basically the entire web. If we can formalize JavaScript, we can formalize anything.
      </Paragraph>
      <Paragraph>
        We have decades of software to go back and get right. To help, copy the prompt above, or{" "}
        <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link>{" "}
        for a package you want formalized.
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
