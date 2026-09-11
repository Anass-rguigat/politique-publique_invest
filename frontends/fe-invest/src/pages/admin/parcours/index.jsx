import ParcoursListPage from "./ParcoursListPage";
import { ParcoursDetailPage, ParcoursEditPage, ParcoursNewPage } from "./ParcoursFormPages";
import { PARCOURS_CONFIGS, PARCOURS_SLUGS } from "./configs";

function bind(Page, config) {
  return function BoundPage() {
    return <Page {...config} />;
  };
}

export { PARCOURS_CONFIGS, PARCOURS_SLUGS };

export function makeParcoursPages(slug) {
  const config = PARCOURS_CONFIGS[slug];
  if (!config) throw new Error(`Unknown parcours slug: ${slug}`);
  return {
    List: bind(ParcoursListPage, config),
    New: bind(ParcoursNewPage, config),
    Edit: bind(ParcoursEditPage, config),
    Detail: bind(ParcoursDetailPage, config),
  };
}

export const ParcoursPages = Object.fromEntries(
  PARCOURS_SLUGS.map((slug) => [slug, makeParcoursPages(slug)])
);
