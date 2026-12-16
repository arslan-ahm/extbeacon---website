import styles from './section-index.module.css';

export interface SectionIndexItem {
  id: string;
  label: string;
}

/** Jump links to the sections of a long page, e.g. the services on the Services page. */
export function SectionIndex({
  label,
  items,
}: {
  label: string;
  items: SectionIndexItem[];
}) {
  return (
    <nav aria-label={label} className={styles.nav}>
      <ul className={styles.list}>
        {items.map(item => (
          <li key={item.id}>
            <a className={styles.link} href={`#${item.id}`}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
