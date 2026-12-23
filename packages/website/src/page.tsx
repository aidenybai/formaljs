import { AgentPrompt } from "./components/agent-prompt";
import { BugMap } from "./components/bug-map";
import { Link } from "./components/link";
import { Logo } from "./components/logo";
import { CopyPrompt } from "./components/copy-prompt";
import { ProjectLinks } from "./components/project-links";
import { ScrollFade } from "./components/scroll-fade";

const GOALS = [
  "Formalize every popular npm package.",
  "Patch the bugs we find, and send the fixes to each project.",
  "Prove that packages are secure and fast, as well as correct.",
  "Keep every model and proof open, so anyone can check them.",
  "Get new packages to ship with proofs from the start.",
];

export const Page = () => (
  <main className="text-prose lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:gap-10 lg:pl-10 xl:pl-16">
    <ScrollFade />
    <article className="mx-auto flex w-full max-w-[644px] flex-col gap-6 px-6 pt-16 text-pretty sm:pt-28 lg:mx-0 lg:px-0 lg:py-20">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <Logo />
          <h1 className="font-serif text-[22px]/8 text-foreground">Formal JavaScript</h1>
        </div>
        <p>An open index of formally verified JavaScript.</p>
      </header>
      <div className="mb-10">
        <AgentPrompt />
      </div>
      <p className="text-foreground">
        We&rsquo;ve gotten away with writing sloppy software for a very long time.
      </p>
      <p>
        Formal verification proves that code does what it&rsquo;s supposed to in every possible
        case, like proving a theorem in math.
      </p>
      <p>
        Math itself is experiencing a renaissance because of it. For code, it always took too much
        specialized human labor, which is exactly the kind of problem agents are getting really good
        at solving. For the first time, formal verification for all code is within reach.
      </p>
      <p>
        The benefits go beyond correctness, to performance and security. The fact is, security is
        asymmetric: an attacker only has to succeed once, and a defender has to succeed every time.
        It&rsquo;s also{" "}
        <Link href="https://www.tla-ts.com/blog/cyber">getting cheaper to attack</Link>.
        Formalization makes it less asymmetric, by making it cheaper to defend.
      </p>
      <p>
        JavaScript should go first. It has honestly always been unreliable to write (for a{" "}
        <Link href="https://github.com/denysdovhan/wtfjs">long list of reasons</Link>), and it runs
        basically the entire web. If we can formalize JavaScript, we can formalize anything.
      </p>
      <div className="flex flex-col gap-3">
        <p>We have decades of software to go back and get right. These are the goals:</p>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-muted-foreground">
          {GOALS.map((goal) => (
            <li key={goal}>{goal}</li>
          ))}
        </ul>
      </div>
      <p className="relative">
        To help, <CopyPrompt>copy the prompt above</CopyPrompt>, or{" "}
        <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link>{" "}
        for a package you want formalized. Models can use TLA-ts, TLA+ or Lean.
      </p>
      <p className="text-foreground">It&rsquo;s time to formalize all JavaScript!!</p>
      <p className="mt-4">
        <Link href="https://x.com/aidenybai">Aiden Bai</Link>
        <span className="text-muted-foreground">, TLA-ts</span>
      </p>
      <footer className="mt-4">
        <ProjectLinks />
      </footer>
    </article>
    <BugMap />
  </main>
);
