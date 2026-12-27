import { AppShell } from "@astryxdesign/core/AppShell";
import { LinkProvider } from "@astryxdesign/core/Link";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { TopNav, TopNavHeading, TopNavItem } from "@astryxdesign/core/TopNav";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { useEffect, useState } from "react";
import { docTitle, NPM_URL, REPO_URL } from "./docs";
import { strings } from "./i18n";
import { DocPage, NotFound } from "./pages/DocPage";
import { HomePage } from "./pages/HomePage";
import { ThemeBuilderPage } from "./pages/ThemeBuilderPage";
import { BASE, href, type Route, RouterLink, useRoute } from "./router";

type Mode = "system" | "light" | "dark";
const SITE_URL = "https://blueheartsworkshop.github.io/elastic-timetable/";

const homeMetadata = {
  en: {
    title: "Elastic Timetable — Multi-View Calendar & Resource Scheduler for React, Vue, Svelte & Web Components",
    description:
      "Multi-view calendar for React, Vue 3, Svelte 5, and Web Components. Timetable, agenda, board, and month views, elastic rows for concurrent bookings, WCAG AA accessibility, and a core with zero runtime dependencies.",
  },
  ko: {
    title: "Elastic Timetable — 멀티뷰 캘린더 및 리소스 스케줄러",
    description:
      "React, Vue 3, Svelte 5, Web Components용 캘린더입니다. 시간표·아젠다·보드·월간 보기, 동시간대 예약에 맞춰 늘어나는 행, WCAG AA 접근성, 런타임 의존성 없는 코어를 제공합니다.",
  },
};

const themeDescriptions = {
  en: "Customize Elastic Timetable CSS variables, preview light and dark themes, and copy the CSS.",
  ko: "Elastic Timetable의 CSS 변수를 조정하고 라이트·다크 테마를 미리 본 뒤 CSS를 복사하세요.",
};

function routePath(route: Route): string {
  if (route.page === "theme-builder") return "theme-builder";
  return route.page === "doc" ? `docs/${route.slug}` : "";
}

export function App() {
  const route = useRoute();
  const t = strings(route.lang);
  const [mode, setMode] = useState<Mode>(() => (localStorage.getItem("et-site-mode") as Mode | null) ?? "system");

  useEffect(() => {
    localStorage.setItem("et-site-mode", mode);
  }, [mode]);
  useEffect(() => {
    document.documentElement.lang = route.lang;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const docDescription = route.page === "doc" ? t.docs.desc[route.slug] : undefined;

    if (route.page === "not-found" || (route.page === "doc" && docDescription === undefined)) {
      document.title = `${t.docs.notFound} | Elastic Timetable`;
      if (description) description.content = t.docs.notFound;
      canonical?.removeAttribute("href");
      return;
    }

    const path = routePath(route);
    const relativeUrl = `${route.lang === "ko" ? "ko/" : ""}${path ? `${path}/` : ""}`;
    const url = new URL(relativeUrl, SITE_URL).href;
    if (canonical?.href === url) return;

    const home = homeMetadata[route.lang];
    const title = route.page === "doc" ? docTitle(route.slug, route.lang) : t.nav.themeBuilder;
    document.title = route.page === "home" ? home.title : `${title} | Elastic Timetable`;
    if (description) {
      description.content =
        route.page === "theme-builder" ? themeDescriptions[route.lang] : (docDescription ?? home.description);
    }
    if (canonical) canonical.href = url;
  }, [route, t]);

  const topNav = (
    <TopNav
      heading={<TopNavHeading heading="elastic-timetable" headingHref={href(route.lang)} />}
      startContent={
        <>
          <TopNavItem label={t.nav.docs} href={href(route.lang, "docs/api")} isSelected={route.page === "doc"} />
          <TopNavItem
            label={t.nav.themeBuilder}
            href={href(route.lang, "theme-builder")}
            isSelected={route.page === "theme-builder"}
          />
          <TopNavItem label={t.nav.storybook} href={`${BASE}storybook/`} />
          <TopNavItem label={t.nav.github} href={REPO_URL} />
          <TopNavItem label={t.nav.npm} href={NPM_URL} />
        </>
      }
      endContent={
        <>
          <SegmentedControl size="sm" label={t.scheme.label} value={mode} onChange={(v) => setMode(v as Mode)}>
            <SegmentedControlItem value="light" label={t.scheme.light} />
            <SegmentedControlItem value="system" label={t.scheme.system} />
            <SegmentedControlItem value="dark" label={t.scheme.dark} />
          </SegmentedControl>
          <TopNavItem label={t.nav.other} href={href(t.nav.otherLang, routePath(route))}>
            <span lang={t.nav.otherLang}>{t.nav.other}</span>
          </TopNavItem>
        </>
      }
    />
  );

  return (
    <Theme theme={neutralTheme} mode={mode}>
      <LinkProvider component={RouterLink}>
        <AppShell topNav={topNav} height="auto" variant="surface">
          {route.page === "home" && <HomePage lang={route.lang} />}
          {route.page === "theme-builder" && <ThemeBuilderPage lang={route.lang} mode={mode} />}
          {route.page === "doc" && <DocPage lang={route.lang} slug={route.slug} mode={mode} />}
          {route.page === "not-found" && <NotFound lang={route.lang} />}
        </AppShell>
      </LinkProvider>
    </Theme>
  );
}
