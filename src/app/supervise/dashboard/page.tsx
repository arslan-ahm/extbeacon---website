import Link from 'next/link';
import styles from '~/components/admin/admin.module.css';
import { Notice } from '~/components/admin/notice';
import { requireAdmin } from '~/lib/admin/guard.server';
import { getOverview, SAMPLE_PREFIX } from '~/lib/admin/overview.server';
import { formatDate } from '~/utils/date';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  await requireAdmin();
  const overview = await getOverview();
  const connected = overview.database.connected;

  return (
    <>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.subtitle}>
        {connected
          ? 'Live from the database. Changes here appear on the site after a moment.'
          : 'Showing the content built into the site. Connect the database to add and edit content here.'}
      </p>

      {!connected && (
        <Notice tone="info">
          Database not connected. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to save
          changes.
        </Notice>
      )}

      <section className={styles.section} aria-labelledby="kpi-title">
        <h2 id="kpi-title" className={styles.sectionTitle}>
          Content
        </h2>
        <div className={styles.kpis}>
          <Kpi
            label="Blog articles"
            value={overview.articles.published}
            sub={`${overview.articles.total} in total`}
          />
          <Kpi
            label="Work projects"
            value={overview.projects.published}
            sub={`${overview.projects.total} in total`}
          />
          <Kpi
            label="Research topics"
            value={overview.research.published}
            sub={`${overview.research.total} in total`}
          />
          <Kpi
            label="Sample items"
            value={overview.sampleRows}
            sub={`Slugs starting "${SAMPLE_PREFIX}". Delete before launch.`}
          />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="analytics-title">
        <h2 id="analytics-title" className={styles.sectionTitle}>
          Visitors
        </h2>
        <div className={styles.card}>
          <span className={styles.status}>
            <span className={`${styles.dot}`} aria-hidden="true" />
            Analytics not connected
          </span>
          <p className={styles.muted} style={{ margin: '8px 0 0' }}>
            The site does not record visitor numbers yet. Once Vercel Web Analytics is
            switched on for the project, its numbers can be shown here.
          </p>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="connections-title">
        <h2 id="connections-title" className={styles.sectionTitle}>
          Connections
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">Status</th>
                <th scope="col">Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Database (Supabase)</td>
                <td>
                  <Status
                    live={connected}
                    label={connected ? 'Connected' : 'Not connected'}
                  />
                </td>
                <td className={styles.muted}>
                  {connected
                    ? 'Content is read from and saved to the database.'
                    : 'Built-in content in use.'}
                </td>
              </tr>
              <tr>
                <td>Admin login</td>
                <td>
                  <Status
                    live={overview.login.configured}
                    label={overview.login.configured ? 'Ready' : 'Not set up'}
                  />
                </td>
                <td className={styles.muted}>
                  {overview.login.source === 'environment'
                    ? 'Set from environment variables.'
                    : overview.login.source === 'development-default'
                      ? 'Development login in use. Set environment variables before launch.'
                      : 'Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET.'}
                </td>
              </tr>
              <tr>
                <td>Site address</td>
                <td>
                  <Status live label="Set" />
                </td>
                <td className={styles.muted}>{overview.siteUrl}</td>
              </tr>
              <tr>
                <td>Google Search Console</td>
                <td>
                  <Status
                    live={overview.searchConsole}
                    label={overview.searchConsole ? 'Verified' : 'Not set'}
                  />
                </td>
                <td className={styles.muted}>
                  {overview.searchConsole
                    ? 'Verification token is set.'
                    : 'Set GOOGLE_SITE_VERIFICATION to the token from Search Console.'}
                </td>
              </tr>
              <tr>
                <td>Visitor analytics</td>
                <td>
                  <Status live={false} label="Not connected" />
                </td>
                <td className={styles.muted}>Not wired into the site yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="pages-title">
        <h2 id="pages-title" className={styles.sectionTitle}>
          Pages
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Page</th>
                <th scope="col">Address</th>
                <th scope="col">Status</th>
                <th scope="col">Content</th>
              </tr>
            </thead>
            <tbody>
              {overview.pages.map(page => (
                <tr key={page.path}>
                  <td>{page.label}</td>
                  <td>
                    <a
                      className={styles.link}
                      href={page.path}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {page.path}
                    </a>
                  </td>
                  <td>
                    <Status
                      live={page.live}
                      label={page.live ? 'Live' : 'Hidden until it has content'}
                    />
                  </td>
                  <td className={styles.muted}>{page.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="recent-title">
        <h2 id="recent-title" className={styles.sectionTitle}>
          Recent changes
        </h2>
        {overview.recent.length === 0 ? (
          <p className={styles.muted}>Nothing has been changed here yet.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Type</th>
                  <th scope="col">Title</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                </tr>
              </thead>
              <tbody>
                {overview.recent.map(item => (
                  <tr key={`${item.kind}-${item.slug}`}>
                    <td>{item.kind}</td>
                    <td>
                      {item.editHref ? (
                        <Link className={styles.link} href={item.editHref}>
                          {item.title}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </td>
                    <td>{item.published ? 'Published' : 'Draft'}</td>
                    <td className={styles.muted}>{formatDate(item.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Kpi({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className={styles.card}>
      <div className={styles.kpiValue}>{value}</div>
      <div className={styles.kpiLabel}>{label}</div>
      <div className={styles.kpiSub}>{sub}</div>
    </div>
  );
}

function Status({ live, label }: { live: boolean; label: string }) {
  return (
    <span className={styles.status}>
      <span
        className={`${styles.dot} ${live ? styles.dotLive : styles.dotWarn}`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
