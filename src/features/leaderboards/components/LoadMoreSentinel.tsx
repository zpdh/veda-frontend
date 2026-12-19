import { useEffect, useRef } from "react";
import { LEADERBOARD_LOAD_MORE_MARGIN_PX } from "../../../core/lib/constants";

export interface LoadMoreSentinelProps {
  root: HTMLElement | null;
  onVisible: () => void;
  disabled?: boolean;
}

export function LoadMoreSentinel({
  root,
  onVisible,
  disabled = false,
}: LoadMoreSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onVisibleRef = useRef(onVisible);

  useEffect(() => {
    onVisibleRef.current = onVisible;
  }, [onVisible]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (
      !node ||
      disabled ||
      !root ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onVisibleRef.current();
        }
      },
      {
        root,
        rootMargin: `0px 0px ${LEADERBOARD_LOAD_MORE_MARGIN_PX}px 0px`,
      },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [root, disabled]);

  return <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />;
}
