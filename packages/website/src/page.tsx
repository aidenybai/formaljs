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
        I&rsquo;ve always been obsessed with the dream of formalizing all software. I want to start
        with JavaScript.
      </p>
      <p>
        JavaScript runs everywhere (servers, mobile devices, desktop apps, basically the entire
        web), and it has honestly always been unreliable to write. TypeScript solved some of that.
        Tests catch more, but only for the cases you think of.
      </p>
      <p>
        Take semver, which gets over a billion downloads a week. Ask it for the lowest version that
        matches{" "}
        <code className="font-mono text-[0.875em] text-foreground">{">1.0.0 <1.0.1 || 2.0.0"}</code>{" "}
        and it says there isn&rsquo;t one. The answer is 2.0.0. It tries 1.0.1 first, sees that it
        doesn&rsquo;t match, and gives up before it gets to 2.0.0.
      </p>
      <p>
        I&rsquo;d never think to write a test for that.{" "}
        <Link href="https://www.tla-ts.com">TLA-ts</Link> finds bugs like it by turning TypeScript
        into a TLA+ model and checking every state the model can get into. I&rsquo;ve been running
        it on popular packages with my agent, and so far it has found{" "}
        <Link href="https://www.tla-ts.com/bugs">1,097 bugs in 500 projects</Link>:
      </p>
      <BugMap />
      <p>
        A passing check only means the stuff you told it to check held up. Somebody still has to say
        what &ldquo;correct&rdquo; means for each package, and I can&rsquo;t do that for all of npm
        by myself.
      </p>
      <p>
        So I&rsquo;m collecting the checks{" "}
        <Link href="https://github.com/aidenybai/formaljs">on GitHub</Link>. Each package gets a
        model of what should always be true, and a patch if the package breaks it. semver is the
        only one in there right now. If there&rsquo;s a package you want checked,{" "}
        <Link href="https://github.com/aidenybai/formaljs/issues/new/choose">open an issue</Link>.
        If you want to write the model yourself,{" "}
        <Link href="https://github.com/aidenybai/formaljs#contribute">send a PR</Link> and CI will
        run it.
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
