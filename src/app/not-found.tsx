import Link from "next/link";
import { Eyebrow } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="wrap not-found">
      <Eyebrow>404 / Page not found</Eyebrow>
      <h1>
        This route
        <br />
        <span>ends here.</span>
      </h1>
      <p>The page may have moved, or the address may be incorrect.</p>
      <Link className="button primary" href="/">
        Back to overview <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}
