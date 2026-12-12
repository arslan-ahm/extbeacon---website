import type { ComponentPropsWithRef } from 'react';
import { classes, cssProps, numToMs } from '~/utils/style';
import styles from './divider.module.css';

export interface DividerProps extends ComponentPropsWithRef<'div'> {
  lineWidth?: string;
  lineHeight?: string;
  notchWidth?: string;
  notchHeight?: string;
  collapseDelay?: number;
  collapsed?: boolean;
}

export function Divider({
  lineWidth = '100%',
  lineHeight = '2px',
  notchWidth = '90px',
  notchHeight = '10px',
  collapseDelay = 0,
  collapsed = false,
  className,
  style,
  ...rest
}: DividerProps) {
  return (
    <div
      className={classes(styles.divider, className)}
      style={cssProps(
        {
          lineWidth,
          lineHeight,
          notchWidth,
          notchHeight,
          collapseDelay: numToMs(collapseDelay),
        },
        style
      )}
      {...rest}
    >
      <div className={styles.line} data-collapsed={collapsed} />
      <div
        className={styles.notch}
        data-collapsed={collapsed}
        style={cssProps({ collapseDelay: numToMs(collapseDelay + 160) })}
      />
    </div>
  );
}
