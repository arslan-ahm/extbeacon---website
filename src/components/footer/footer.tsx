import { Link } from '~/components/link';
import { Text } from '~/components/text';
import { config } from '~/config';
import { classes } from '~/utils/style';
import styles from './footer.module.css';

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={classes(styles.footer, className)}>
      <Text size="s" align="center">
        <span
          className={styles.date}
        >{`© ${new Date().getFullYear()} ${config.name}.`}</span>
        <Link secondary className={styles.link} href={`mailto:${config.email}`}>
          {config.email}
        </Link>
      </Text>
    </footer>
  );
}
