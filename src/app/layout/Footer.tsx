import { GithubIcon } from "../../core/components/icons";
import { REPOSITORY_URL } from "../../core/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-subtle bg-surface-base">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-5 font-mono text-label tracking-[0.1em] text-muted uppercase sm:px-6">
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-control text-secondary transition-colors duration-150 ease-standard hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <GithubIcon className="size-3.5" />
          Repository
        </a>
      </div>
    </footer>
  );
}
