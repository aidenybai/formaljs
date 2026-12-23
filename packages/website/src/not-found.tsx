import { Link } from "./components/link";

export const NotFound = () => (
  <main className="mx-auto flex min-h-svh w-full max-w-[644px] flex-col justify-center gap-6 px-6 py-16 text-prose">
    <svg aria-hidden viewBox="0 0 24 24" className="size-24">
      <path fill="#f7df1e" d="M0 0h24v24H0z" />
      <path
        fill="none"
        stroke="#000"
        strokeWidth="2.2"
        d="M11.5 8.4H19.7V20.7H11.5M12.4 14.5H19.7"
      />
      <path fill="none" stroke="#f7df1e" strokeWidth="4" d="M18.7 4.6L10.2 22.9" />
      <path fill="none" stroke="#000" strokeWidth="1.7" d="M18.7 4.6L10.2 22.9" />
    </svg>
    <h1 className="font-serif text-[22px]/8 text-foreground">This page doesn&rsquo;t exist</h1>
    <p>In logic, ∄ means &ldquo;there does not exist&rdquo;.</p>
    <p>
      <Link href="/">Go home</Link>
    </p>
  </main>
);
