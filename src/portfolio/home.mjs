import { mediaImage } from '../platform/identity.mjs';

export function productHome(
  main,
  sections,
  { el, link, lang, ui, media, intro }
) {
  const translate = (de, en) => (lang === 'en' ? en : de);

  for (const [index, sectionData] of sections.entries()) {
    const isPlant = sectionData.preview === 'plant';
    const isRoute = sectionData.preview === 'route';

    const sectionClass = isPlant
      ? 'lab-hero'
      : isRoute
        ? 'product-route story'
        : 'concept story closing';

    const section = el('section', null, sectionClass);
    const copy = el('div', null, 'product-copy');

    section.id = sectionData.id;

    if (index === 0) {
      copy.append(el('p', intro, 'portfolio-intro'));
    }

    copy.append(
      el(index === 0 ? 'h1' : 'h2', sectionData.title),
      el('p', sectionData.text)
    );

    if (sectionData.action) {
      copy.append(
        link(
          sectionData.action,
          sectionData.href,
          isPlant ? 'cta' : 'action'
        )
      );
    }

    section.append(copy);
    main.append(section);

    if (!isPlant && !isRoute) {
      continue;
    }

    const record = isPlant
      ? media.plantPreview
      : media.mobilityPreview;

    const figure = el('figure', null, 'product-figure');
    const stage = el('div', null, 'product-stage');
    const captionText = record?.caption?.[lang] ?? '';
    const caption = isRoute
      ? el('figcaption', captionText)
      : null;

    const status = el('p', ui.loading, 'product-status');
    status.setAttribute('role', 'status');

    figure.append(stage);

    if (caption) {
      figure.append(caption);
    }

    stage.append(status);
    section.append(figure);

    if (isPlant) {
      initializePlantPreview({
        section,
        figure,
        stage,
        status,
        record,
        lang,
        ui,
        media,
        el
      });

      continue;
    }

    if (record?.path) {
      stage.replaceChildren(mediaImage(record, lang));
      continue;
    }

    const drawRoute = async () => {
      try {
        const { routePreview } = await import('./route-preview.mjs');

        await routePreview(
          stage,
          caption,
          captionText,
          translate
        );
      } catch {
        status.hidden = false;
        status.textContent = ui.mapError;
      }
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            observer.disconnect();
            void drawRoute();
          }
        },
        { rootMargin: '80px' }
      );

      observer.observe(stage);
    } else {
      void drawRoute();
    }
  }
}

function initializePlantPreview({
  section,
  figure,
  stage,
  status,
  record,
  lang,
  ui,
  media,
  el
}) {
  const background = media.homeHero;
  const hero = el('div', null, 'lab-background');
  const controls = el('div', null, 'lab-controls');
  const exploreButton = el('button', ui.preview);

  let scene = null;
  let disposed = false;
  let revision = 0;

  section.prepend(hero);
  figure.append(controls);
  controls.append(exploreButton);

  const makeStill = async host => {
    const canvas = el('canvas');

    canvas.setAttribute('role', 'img');
    canvas.setAttribute(
      'aria-label',
      background?.alt?.[lang] ?? ''
    );

    host.replaceChildren(canvas);

    const { still } = await import('./twin.mjs');

    if (!disposed && canvas.isConnected) {
      await still(canvas);
    }
  };

  const showPoster = () => {
    if (background?.path) {
      hero.replaceChildren(mediaImage(background, lang));
      return Promise.resolve();
    }

    return makeStill(hero);
  };

  const restorePreview = host => {
    host.replaceChildren();

    if (host === hero) {
      void showPoster().catch(() => {});
    } else if (record?.path) {
      host.append(mediaImage(record, lang));
    }
  };

  if (record?.path) {
    stage.prepend(mediaImage(record, lang));
  }

  const initialRevision = revision;

  void showPoster()
    .then(() => {
      if (initialRevision === revision) {
        status.hidden = true;
      }
    })
    .catch(() => {
      if (initialRevision === revision) {
        status.textContent = ui.failed;
      }
    });

  exploreButton.addEventListener('click', async () => {
    if (scene) {
      scene.focus([], 'full');
      return;
    }

    const currentRevision = ++revision;
    const host = background?.path || record?.path
      ? stage
      : hero;

    const canvas = el('canvas');

    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', ui.controls);

    host.replaceChildren(canvas);
    exploreButton.disabled = true;

    const handleFailure = () => {
      if (disposed || currentRevision !== revision) {
        return;
      }

      revision += 1;
      scene?.dispose();
      scene = null;

      restorePreview(host);

      exploreButton.disabled = false;
      exploreButton.className = '';
      exploreButton.textContent = ui.preview;

      figure.append(status);
      status.hidden = false;
      status.textContent = ui.failed;
    };

    try {
      const { preview } = await import('./twin.mjs');

      if (disposed) {
        return;
      }

      const nextScene = await preview(canvas, handleFailure);

      if (disposed || currentRevision !== revision) {
        nextScene.dispose();
        return;
      }

      scene = nextScene;
      status.hidden = true;

      exploreButton.disabled = false;
      exploreButton.className = 'fit-lab';
      exploreButton.textContent = ui.fit;

      canvas.focus({ preventScroll: true });
    } catch {
      handleFailure();
    }
  });

  window.addEventListener(
    'pagehide',
    event => {
      if (!event.persisted) {
        disposed = true;
        revision += 1;
        scene?.dispose();
      }
    },
    { once: true }
  );
}
