'use client';

import { Button } from '~/components/button';
import { Icon } from '~/components/icon';
import { useTheme } from '~/components/theme-provider';
import styles from './theme-toggle.module.css';

/** Shows the theme you'd switch to. Both icons render so there is no hydration mismatch. */
export function ThemeToggle() {
  const { toggleTheme } = useTheme();

  return (
    <Button
      iconOnly
      className={styles.toggle}
      aria-label="Switch colour theme"
      onClick={() => toggleTheme?.()}
    >
      <Icon icon="sun" size={20} className={styles.sun} />
      <Icon icon="moon" size={20} className={styles.moon} />
    </Button>
  );
}
