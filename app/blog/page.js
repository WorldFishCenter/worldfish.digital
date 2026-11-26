import Layout from '@/components/layout/Layout';
import EntityLinkList from '@/components/detail/EntityLinkList';
import { getAllPosts } from '@/lib/posts';
import { BLOG_WORLD_FISH, WORLD_FISH_SITE } from '@/lib/constants';
import { postHref } from '@/lib/routes.mjs';

export const metadata = {
    title: `${BLOG_WORLD_FISH.title} | ${WORLD_FISH_SITE.name}`,
    description: BLOG_WORLD_FISH.description,
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
        },
    },
};

const longDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

/**
 * Posts grouped by year, newest first.
 *
 * A news archive has one axis a reader actually navigates by, and it is time. Grouping by
 * year gives the list the same shape as the portfolio indexes — a heading, a count, then
 * rows that each state a name, what it is and when.
 */
function byYear(posts) {
    const years = new Map();
    for (const post of posts) {
        const year = post.date ? String(new Date(post.date).getUTCFullYear()) : 'Undated';
        if (!years.has(year)) years.set(year, []);
        years.get(year).push({
            href: postHref(post.slug),
            name: post.title,
            sub: post.description || null,
            meta: post.date ? longDate(post.date) : null,
        });
    }
    return [...years].map(([title, items]) => ({ title, count: items.length, items }));
}

export default async function Blog() {
    const posts = getAllPosts();

    return (
        <Layout>
            <section className="section-box wfSectionDark wfPadHeroSm">
                <div className="container text-center">
                    <div className="row">
                        <div className="col-lg-10 mx-auto">
                            <h1 className="display-3 wfTitleHeroTight wfTitleHeroMb">{BLOG_WORLD_FISH.title}</h1>
                            <p className="wfLeadMdStatic">{BLOG_WORLD_FISH.description}</p>
                        </div>
                    </div>
                </div>
            </section>
            {/* The archive is a list, like every other index on this site. It used to be a
                card grid built from the old template's classes (`card-grid-style-4`,
                `tag-dot`), which is why it was the one page the design system did not
                reach. Covers still carry the posts on the homepage and on the post itself,
                where there is room for them to mean something. */}
            <section className="section-box wfSectionPaper wfPadSection">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-9">
                            {posts.length === 0 ? (
                                <p className="wfMutedLg">
                                    No posts yet. Add a markdown file to{' '}
                                    <code className="wf-code-inline">posts/</code> to publish one.
                                </p>
                            ) : (
                                <EntityLinkList groups={byYear(posts)} />
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
