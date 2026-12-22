import { copy, demoUrl, docs, localeHref, storybookUrl, uis } from "@/data";
import { type CSSProperties, useEffect, useRef, useSyncExternalStore } from "react";
import { getPreviewHeights, subscribePreviewHeights } from "@/preview-heights";
import type { HomeProps, PreviewProps } from "@/types";

function Preview({ story, title, height }: PreviewProps) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.src = `${storybookUrl}/iframe.html?id=${story}&viewMode=story`;
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [story]);

  return (
    <iframe
      ref={frame}
      title={title}
      className="ui-card__preview"
      style={{ "--preview-height": `${height}px` } as CSSProperties}
    />
  );
}

export function Home({ locale }: HomeProps) {
  const text = copy[locale];
  const heights = useSyncExternalStore(subscribePreviewHeights, getPreviewHeights);

  return (
    <main>
      <section className="hero">
        <div>
          <span className="stamp">my-ui / 04</span>
          <h1>my-ui</h1>
          <p className="hero__tagline">
            <span className="highlight">{text.tagline}</span>
            {text.taglineRest}
          </p>
          <p className="hero__description">{text.description}</p>
          <div className="hero__actions">
            <a className="button" data-variant="primary" href={`${storybookUrl}/`}>
              {text.openStorybook}
            </a>
            <a
              className="button"
              data-variant="secondary"
              href={localeHref(locale, "/docs/architecture")}
            >
              {text.readArchitecture}
            </a>
          </div>
        </div>
        <div className="note spec">
          <span className="tape" />
          <p className="spec__label">{text.demos}</p>
          <ul>
            {uis.map((ui) => (
              <li key={ui.id}>
                <a href={demoUrl(ui)}>{ui.name[locale]}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="uis-heading">
        <header className="section__heading">
          <span className="stamp">{text.uisStamp}</span>
          <h2 id="uis-heading">{text.uisHeading}</h2>
        </header>
        <div className="ui-list">
          {uis.map((ui) => (
            <article key={ui.id} className="ui-card">
              <header className="ui-card__header">
                <h3>{ui.name[locale]}</h3>
                <p>{ui.style[locale]}</p>
              </header>
              <Preview
                story={`${ui.id}-showcase--default`}
                title={`${ui.name[locale]} components`}
                height={heights[`${ui.id}-showcase--default`]}
              />
              <nav className="ui-card__links" aria-label={`${ui.name[locale]} links`}>
                <a href={demoUrl(ui)}>{text.demo}</a>
                <a href={`${storybookUrl}/?path=/story/${ui.id}-showcase--default`}>Storybook</a>
                <a href={localeHref(locale, `/docs/ui/${ui.id}`)}>{text.designNotes}</a>
              </nav>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="docs-heading">
        <header className="section__heading">
          <span className="stamp">{text.docsStamp}</span>
          <h2 id="docs-heading">{text.docsHeading}</h2>
        </header>
        <ul className="doc-list">
          {docs[locale].map((doc) => (
            <li key={doc.slug}>
              <a href={localeHref(locale, `/docs/${doc.slug}`)}>
                <small>{text.groups[doc.group]}</small>
                {doc.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
