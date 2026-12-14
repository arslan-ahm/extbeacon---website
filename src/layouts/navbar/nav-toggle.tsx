'use client';

import { Button } from '~/components/button';
import { Icon } from '~/components/icon';
import styles from './nav-toggle.module.css';

interface NavToggleProps {
  menuOpen: boolean;
  controls: string;
  onClick: () => void;
}

export function NavToggle({ menuOpen, controls, onClick }: NavToggleProps) {
  return (
    <Button
      iconOnly
      className={styles.toggle}
      aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={menuOpen}
      aria-controls={controls}
      onClick={onClick}
    >
      <Icon icon={menuOpen ? 'close' : 'menu'} size={22} />
    </Button>
  );
}
