
import { mediaImage } from '../platform/identity.mjs';

export function productHome(main, sections, { el, link, lang, ui, media, intro }) {
  const t = (de, en) => lang === 'en' ? en : de;

  for (const [i, s] of sections.entries()) {
    const plant = s.preview === 'plant';
    const map = s.preview === 'route';

    const sec = el(
      'section',
      null,
      plant ? 'lab-hero' : map ? 'product-route story' : 'concept story closing'
    );

    sec.id = s.id;

    const copy = el('div', null, 'product-copy');

    if (!i) {
      copy.append(el('p', intro, 'portfolio-intro'));
    }

    copy.append(
      el(i ? 'h2' : 'h1', s.title),
      el('p', s.text)
    );

    if (s.action) {
      copy.append(link(s.action, s.href, plant ? 'cta' : 'action'));
    }

    sec.append(copy);
    main.append(sec);

    if (!plant && !map) continue;

    const record = plant ? media.plantPreview : media.mobilityPreview;
    const fig = el('figure', null, 'product-figure');
    const stage = el('div', null, 'product-stage');

    // Nur die Mobility-Vorschau erhält eine Bildunterschrift.
    // Die PlantLife-Vorschau wird ohne figcaption dargestellt.
    const caption = map
      ? el('figcaption', record.caption?.[lang] || '')
      : null;

    const status = el('p', ui.loading, 'product-status');

    status.setAttribute('role', 'status');

    fig.append(stage);

    if (caption) {
      fig.append(caption);
    }

    stage.append(status);
    sec.append(fig);

    if (plant) {
      const back = media.homeHero;
      const hero = el('div', null, 'lab-background');
      const controls = el('div', null, 'lab-controls');
      const explore = el('button', ui.preview);

      sec.prepend(hero);
      fig.append(controls);
      controls.append(explore);

      let scene;
      let dead = false;
      let revision = 0;

      const makeStill = async (host) => {
        const canvas = el('canvas');

        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', back.alt[lang]);

        host.replaceChildren(canvas);

        const { still } = await import('./twin.mjs');

        if (!dead && canvas.isConnected) {
          await still(canvas);
        }
      };

      const poster = () => {
        if (back.path) {
          hero.replaceChildren(mediaImage(back, lang));
          return Promise.resolve();
        }

        return makeStill(hero);
      };

      if (record.path) {
        stage.prepend(mediaImage(record, lang));
      }

      const first = revision;

      poster()
        .then(() => {
          if (first === revision) {
            status.hidden = true;
          }
        })
        .catch(() => {
          if (first === revision) {
            status.textContent = ui.failed;
          }
        });

      explore.onclick = async () => {
        if (scene) {
          scene.focus([], 'full');
          return;
        }

        const gen = ++revision;
        const host = back.path || record.path ? stage : hero;
        const canvas = el('canvas');

        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label', ui.controls);

        host.replaceChildren(canvas);
        explore.disabled = true;

        const fail = () => {
          if (dead || gen !== revision) return;

          revision++;
          scene?.dispose();
          scene = null;

          host.replaceChildren();

          if (host === hero) {
            poster().catch(() => {});
          } else if (record.path) {
            host.append(mediaImage(record, lang));
          }

          explore.disabled = false;
          explore.textContent = ui.preview;

          fig.append(status);

          status.hidden = false;
          status.textContent = ui.failed;
        };

        try {
          const { preview } = await import('./twin.mjs');

          if (dead) return;

          const next = await preview(canvas, fail);

          if (dead || revision !== gen) {
            next.dispose();
            return;
          }

          scene = next;

          status.hidden = true;
          explore.disabled = false;
          explore.className = 'fit-lab';
          explore.textContent = ui.fit;

          canvas.focus({ preventScroll: true });
        } catch {
          fail();
        }
      };

      window.addEventListener('pagehide', (e) => {
        if (!e.persisted) {
          dead = true;
          revision++;
          scene?.dispose();
        }
      });

    } else if (record.path) {
      stage.replaceChildren(mediaImage(record, lang));

    } else {
      const draw = () => {
        import('./route-preview.mjs')
          .then((m) =>
            m.routePreview(
              stage,
              caption,
              record.caption?.[lang] || '',
              t
            )
          )
          .catch(() => {
            status.hidden = false;
            status.textContent = ui.mapError;
          });
      };

      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              obs.disconnect();
              draw();
            }
          },
          { rootMargin: '80px' }
        );

        obs.observe(stage);
      } else {
        draw();
      }
    }
  }
}
