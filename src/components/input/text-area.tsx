'use client';

import {
  type ChangeEvent,
  type ComponentPropsWithRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import { classes, cssProps } from '~/utils/style';
import styles from './text-area.module.css';

export interface TextAreaProps extends ComponentPropsWithRef<'textarea'> {
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
  minRows?: number;
  maxRows?: number;
}

export function TextArea({
  className,
  resize = 'none',
  value,
  onChange,
  minRows = 1,
  maxRows,
  ...rest
}: TextAreaProps) {
  const [rows, setRows] = useState(minRows);
  const [dimensions, setDimensions] = useState<{
    lineHeight: number;
    paddingHeight: number;
  }>();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!textareaRef.current) return;
    const style = getComputedStyle(textareaRef.current);
    const lineHeight = Number.parseInt(style.lineHeight, 10);
    const paddingHeight =
      Number.parseInt(style.paddingTop, 10) + Number.parseInt(style.paddingBottom, 10);
    setDimensions({ lineHeight, paddingHeight });
  }, []);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(event);
    if (!dimensions) return;

    const { lineHeight, paddingHeight } = dimensions;
    const previousRows = event.target.rows;
    event.target.rows = minRows;

    const currentRows = Math.trunc(
      (event.target.scrollHeight - paddingHeight) / lineHeight
    );

    if (currentRows === previousRows) {
      event.target.rows = currentRows;
    }

    if (maxRows && currentRows >= maxRows) {
      event.target.rows = maxRows;
      event.target.scrollTop = event.target.scrollHeight;
    }

    setRows(maxRows && currentRows > maxRows ? maxRows : currentRows);
  };

  return (
    <textarea
      className={classes(styles.textarea, className)}
      ref={textareaRef}
      onChange={handleChange}
      style={cssProps({ resize })}
      rows={rows}
      value={value}
      {...rest}
    />
  );
}
