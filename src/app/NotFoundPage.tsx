import { Link } from "react-router-dom";
import { buttonClassName } from "../core/lib/buttonStyles";
import { EmptyState } from "../core/components/EmptyState";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col justify-center py-16">
      <EmptyState
        title="Page not found"
        titleAs="h1"
        description="The page you were looking for does not exist or has moved."
        action={
          <Link to="/" className={buttonClassName("primary", "md")}>
            Back to home
          </Link>
        }
      />
    </div>
  );
}
