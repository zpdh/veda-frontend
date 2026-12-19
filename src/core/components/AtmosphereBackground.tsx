import bgMain640 from "../../assets/backgrounds/bg-main-640.webp";
import bgMain1024 from "../../assets/backgrounds/bg-main-1024.webp";
import bgMain1536 from "../../assets/backgrounds/bg-main-1536.webp";
import bgAlt640 from "../../assets/backgrounds/bg-alt-640.webp";
import bgAlt1024 from "../../assets/backgrounds/bg-alt-1024.webp";
import bgAlt1536 from "../../assets/backgrounds/bg-alt-1536.webp";

const SOURCES = {
  main: {
    src: bgMain1024,
    srcSet: `${bgMain640} 640w, ${bgMain1024} 1024w, ${bgMain1536} 1536w`,
  },
  alt: {
    src: bgAlt1024,
    srcSet: `${bgAlt640} 640w, ${bgAlt1024} 1024w, ${bgAlt1536} 1536w`,
  },
} as const;

export interface AtmosphereBackgroundProps {
  variant?: keyof typeof SOURCES;
  priority?: boolean;
  fullHeight?: boolean;
}

export function AtmosphereBackground({
  variant = "main",
  priority = false,
  fullHeight = false,
}: AtmosphereBackgroundProps) {
  const source = SOURCES[variant];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 z-0 overflow-hidden ${
        fullHeight ? "h-svh" : "h-[68vh] max-h-[720px] min-h-[420px]"
      }`}
    >
      <img
        src={source.src}
        srcSet={source.srcSet}
        sizes="100vw"
        alt=""
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className="atmosphere-image"
      />
      <div className="atmosphere-overlay" />
      <div className="atmosphere-overlay-side" />
    </div>
  );
}
