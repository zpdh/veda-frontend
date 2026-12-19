import { GithubIcon } from "../../core/components/icons";
import { MONUMENTA_API_URL, REPOSITORY_URL, SITE_NAME } from "../../core/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-subtle bg-surface-glass backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:px-6">
        <p>
          {SITE_NAME} · Data from the{" "}
          <a
            href={MONUMENTA_API_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-control text-secondary underline decoration-subtle underline-offset-2 transition-colors duration-150 ease-standard hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            Monumenta API
          </a>
        </p>
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-control text-secondary transition-colors duration-150 ease-standard hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <GithubIcon className="size-4" />
          Repository
        </a>
      </div>
    </footer>
  );
}
