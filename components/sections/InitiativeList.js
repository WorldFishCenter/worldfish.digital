import Link from 'next/link';
import AreaTags from '../detail/AreaTags';
import { groupProductsByType, itemCount } from '../detail/meta';
import { productHref, projectHref } from '@/lib/routes.mjs';

/**
 * Initiatives with their tools — the list itself, with no section chrome.
 *
 * Presentational only: the caller decides what is in `groups` and what frames them, so the
 * same list renders the whole portfolio or one impact area's slice of it without knowing
 * which. See PortfolioBrowser.
 *
 * Tools appear as names grouped by type rather than full rows: the block has to stay compact
 * enough that the next initiative is visible, and a tool's description belongs on its own
 * page and in the filterable catalogue at /products.
 *
 * **The acronym is the kicker and the plain sentence is the heading.** A reader arriving here
 * does not know what FASA or IkanAdapt is, and a block headed by an acronym tells them
 * nothing until they open it. The initiative's own summary already says what the work is, so
 * it carries the weight and the short name sits above it as a label. The full record stays
 * one link away.
 */

/**
 * How many tools a block names before it defers to the initiative's own page.
 *
 * Without a cap the longest-running programme renders a list several times the length of
 * everything else, and the page reads as that programme's site rather than the portfolio's.
 * The count on the meta line is still the true total, and the link says where the rest are.
 */
const SHOWN = 4;

function ToolGroups({ tools }) {
    return (
        <div className="wfInitTools">
            {groupProductsByType(tools).map((group) => (
                <div key={group.title} className="wfInitToolGroup">
                    <p className="wfInitToolType">{group.title}</p>
                    <ul className="wfInitToolList">
                        {group.items.map((tool) => (
                            <li key={tool.slug}>
                                <Link href={productHref(tool.slug)} className="wfInitToolLink">
                                    {tool.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

export default function InitiativeList({ groups, countryName, standalone }) {
    const places = (slugs) =>
        (slugs || [])
            .map((slug) => countryName?.get(slug))
            .filter(Boolean)
            .join(' · ');

    return (
        <div className="wfInitList">
            {groups.map(({ initiative, tools }) => {
                const shown = tools.slice(0, SHOWN);
                const hidden = tools.length - shown.length;
                // Falls back to the short name when an initiative has no summary yet, so a
                // thin record still reads as a heading rather than as a blank line.
                const heading = initiative
                    ? initiative.summary || initiative.name
                    : standalone.lead;

                return (
                    <article
                        key={initiative ? initiative.slug : 'standalone'}
                        className="wfInitBlock"
                    >
                        <div className="wfInitHead">
                            <p className="wfInitKicker">
                                {initiative ? initiative.name : standalone.title}
                            </p>
                            <h3 className="wfInitName">
                                {initiative ? (
                                    <Link
                                        href={projectHref(initiative.slug)}
                                        className="wfInitNameLink"
                                    >
                                        {heading}
                                    </Link>
                                ) : (
                                    heading
                                )}
                            </h3>
                            <p className="wfInitMeta">
                                {[
                                    itemCount(tools.length),
                                    initiative && places(initiative.countrySlugs),
                                    initiative && (initiative.funders || []).join(', '),
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                            {initiative && (
                                <AreaTags areas={initiative.themes} className="wfAreaTagsSpaced" />
                            )}
                            {/* One link out, labelled by what it does: the rest of the list
                                when the block is truncated, the record itself when it is not. */}
                            {initiative && (
                                <Link href={projectHref(initiative.slug)} className="wfInitMore">
                                    {hidden > 0
                                        ? `All ${itemCount(tools.length)}`
                                        : `About ${initiative.name}`}{' '}
                                    <span aria-hidden="true">→</span>
                                </Link>
                            )}
                        </div>

                        <ToolGroups tools={shown} />
                    </article>
                );
            })}
        </div>
    );
}
