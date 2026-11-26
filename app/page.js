import HomePageClient from '@/components/sections/HomePageClient';
import { getLatestPosts } from '@/lib/posts';
import {
    getThemes,
    getCountries,
    getProducts,
    getProjects,
    getOutcomes,
} from '@/lib/portfolio';
import { sharedLayer, toolsByInitiative } from '@/lib/portfolio-stats.mjs';
import { countLabel, itemCount } from '@/components/detail/meta';
import { portfolioRoutes } from '@/lib/routes.mjs';
import { DEFAULT_METADATA, BLOG_WORLD_FISH } from '@/lib/constants';
import homepageData from '@/content/pages/homepage.json';
import relationshipsData from '@/content/data/relationships.json';

export const metadata = {
    ...DEFAULT_METADATA,
};

/** Most dashboards the showcase can hold before the row stops reading as one system. */
const SHOWCASE_LIMIT = 6;

export default async function Home() {
    const latestPosts = getLatestPosts(BLOG_WORLD_FISH.latestPostsCount);
    const themes = getThemes();
    const countries = getCountries();
    const products = getProducts();
    const projects = getProjects();
    const outcomes = getOutcomes();
    const relationships = relationshipsData.relationships;

    // The tabs carry only areas with work tagged to them — see AreaTabs.
    const withWork = themes.filter((t) => t.productSlugs.length > 0 || t.projectSlugs.length > 0);

    // Initiative blocks follow the impact-area bar above them rather than Airtable's record
    // order, so the list and the tabs read in the same sequence and the order is a decision
    // rather than an accident of when a record was created. An initiative in several areas
    // sorts by its earliest; one in none sorts last. Ties break on name, so the page does not
    // reshuffle between builds.
    const areaRank = new Map(themes.map((theme, index) => [theme.slug, index]));
    const byArea = (project) =>
        Math.min(
            ...(project.themeSlugs || []).map((slug) => areaRank.get(slug) ?? themes.length),
            themes.length
        );
    const orderedProjects = [...projects].sort(
        (a, b) => byArea(a) - byArea(b) || a.name.localeCompare(b.name)
    );

    // Deployments shown as screenshots. Derived, not listed: a country joins the row when
    // it has both a dashboard image and a Live tool, and leaves when it has neither, so
    // the section cannot drift from the claim above it ("the same shared pipeline, run
    // with a different national institution"). Busiest first.
    const deployments = countries
        .filter((country) => country.image && country.products.length > 0)
        .sort((a, b) => b.products.length - a.products.length)
        .slice(0, SHOWCASE_LIMIT)
        .map((country) => ({ slug: country.slug, name: country.name, image: country.image }));

    // A featured card points at wherever the story actually lives, which may be a record
    // that is not Live yet, or a page with nothing on it yet. Rather than let a card go
    // to a 404 or an empty page, it falls back — and goes back to its real target on its
    // own the moment that target has something to show.
    const live = new Set(portfolioRoutes({ products, projects, countries, themes }));
    const reachable = (href) => {
        if (href === '/impact') return outcomes.length > 0;
        if (/^\/(products|projects|countries|our-work)\/[^/]+$/.test(href)) return live.has(href);
        return true;
    };
    const featured = homepageData.featured.map(({ fallback, ...item }) =>
        reachable(item.href) ? item : { ...item, ...(fallback || {}) }
    );

    // Ways in for a reader who did not arrive wanting to browse by impact area: a specific
    // product, the programme behind it, a country, or what changed. The impact-area bar
    // immediately below covers that axis, so this row deliberately carries the others.
    //
    // Each entry is a count of Live records linking to the page that lists exactly those, so
    // the row states the size of the portfolio and opens it in the same breath. A route with
    // nothing behind it drops out rather than leading somewhere empty, and comes back on its
    // own once it has records — which is why /impact is absent today.
    const entryRoutes = [
        products.length > 0 && { href: '/products', label: itemCount(products.length) },
        projects.length > 0 && {
            href: '/projects',
            label: countLabel(projects.length, 'initiative'),
        },
        countries.length > 0 && {
            href: '/countries',
            label: countLabel(countries.length, 'country', 'countries'),
        },
        outcomes.length > 0 && { href: '/impact', label: countLabel(outcomes.length, 'outcome') },
    ].filter(Boolean);

    return (
        <HomePageClient
            latestPosts={latestPosts}
            homepage={{ ...homepageData, featured }}
            entryRoutes={entryRoutes}
            stripAreas={withWork.length > 0 ? withWork : themes}
            initiativeGroups={toolsByInitiative({ products, projects: orderedProjects })}
            countryName={new Map(countries.map((c) => [c.slug, c.name]))}
            deployments={deployments}
            sharedLayer={sharedLayer({ products, relationships })}
            crossCutting={themes.find((theme) => theme.crossCutting) || null}
            connectionCount={relationships.length}
            outcomes={outcomes}
        />
    );
}
