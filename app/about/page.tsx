import type { Metadata } from "next";
import { Brand } from "@/components/Brand";
import { SiteMenu } from "@/components/SiteMenu";

export const metadata: Metadata = {
  title: "О проекте — Артефакт",
  description: "О проекте «Артефакт»: архив восстановленных сайтов из веб-архива.",
  alternates: {
    canonical: "/about/",
  },
};

export default function AboutPage() {
  return (
    <>
      <header className="vbar vbar--home">
        <div className="vbar__main">
          <Brand />
          <SiteMenu />
        </div>
      </header>

      <main className="about-page" id="main" />
    </>
  );
}
