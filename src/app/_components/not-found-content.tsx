import { pageTitleType } from "@/components/page-title-type";
import { appearance } from "@/app/_components/not-found.styles";
import { ButtonLink } from "@/components/button-link";

export function NotFoundContent({ title, href, home }: { title: string; href: string; home: string }) {
  return (
    <main className={appearance["not-found"]} id="main-content" tabIndex={-1}>
      <span>404</span>
      <h1 className={pageTitleType}>{title}</h1>
      <ButtonLink href={href}>{home}</ButtonLink>
    </main>
  );
}
