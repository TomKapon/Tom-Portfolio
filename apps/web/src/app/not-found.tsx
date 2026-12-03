import { TextLink } from "../components/editorial";

export default function NotFound() {
  return (
    <div className="shell page-intro error-page">
      <p className="eyebrow">404</p>
      <h1>Page not found.</h1>
      <p>The page may have moved.</p>
      <TextLink href="/projects">Explore projects</TextLink>
      <TextLink href="/">Return home</TextLink>
    </div>
  );
}
