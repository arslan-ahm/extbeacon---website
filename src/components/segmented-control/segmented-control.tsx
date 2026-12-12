'use client';

import {
  type ComponentPropsWithRef,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { VisuallyHidden } from '~/components/visually-hidden';
import { cssProps } from '~/utils/style';
import styles from './segmented-control.module.css';

type OptionRef = RefObject<HTMLButtonElement | null>;

interface SegmentedControlContextValue {
  optionRefs: RefObject<OptionRef[]>;
  currentIndex: number;
  onChange: (index: number) => void;
  registerOption: (ref: OptionRef) => void;
  unRegisterOption: (ref: OptionRef) => void;
}

const SegmentedControlContext = createContext<SegmentedControlContextValue | null>(null);

export interface SegmentedControlProps
  extends Omit<ComponentPropsWithRef<'div'>, 'onChange'> {
  currentIndex: number;
  onChange: (index: number) => void;
  label: string;
  children?: ReactNode;
}

export function SegmentedControl({
  children,
  currentIndex,
  onChange,
  label,
  ...props
}: SegmentedControlProps) {
  const id = useId();
  const labelId = `${id}segmented-control-label`;
  const optionRefs = useRef<OptionRef[]>([]);
  const [indicator, setIndicator] = useState<{ width?: number; left?: number }>();

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { length } = optionRefs.current;
    const prevIndex = (currentIndex - 1 + length) % length;
    const nextIndex = (currentIndex + 1) % length;

    if (['ArrowLeft', 'ArrowUp'].includes(event.key)) {
      onChange(prevIndex);
      optionRefs.current[prevIndex]?.current?.focus();
    } else if (['ArrowRight', 'ArrowDown'].includes(event.key)) {
      onChange(nextIndex);
      optionRefs.current[nextIndex]?.current?.focus();
    }
  };

  const registerOption = useCallback((optionRef: OptionRef) => {
    optionRefs.current = [...optionRefs.current, optionRef];
  }, []);

  const unRegisterOption = useCallback((optionRef: OptionRef) => {
    optionRefs.current = optionRefs.current.filter(ref => ref !== optionRef);
  }, []);

  useEffect(() => {
    const currentOption = optionRefs.current[currentIndex]?.current;
    if (!currentOption) return;

    const resizeObserver = new ResizeObserver(() => {
      const rect = currentOption.getBoundingClientRect();
      setIndicator({ width: rect.width, left: currentOption.offsetLeft });
    });

    resizeObserver.observe(currentOption);

    return () => {
      resizeObserver.disconnect();
    };
  }, [currentIndex]);

  return (
    <SegmentedControlContext.Provider
      value={{ optionRefs, currentIndex, onChange, registerOption, unRegisterOption }}
    >
      <div
        className={styles.container}
        role="radiogroup"
        tabIndex={0}
        aria-labelledby={labelId}
        onKeyDown={handleKeyDown}
        {...props}
      >
        <VisuallyHidden as="label" id={labelId}>
          {label}
        </VisuallyHidden>
        <div className={styles.options}>
          {!!indicator && (
            <div
              className={styles.indicator}
              data-last={currentIndex === optionRefs.current.length - 1}
              style={cssProps(indicator)}
            />
          )}
          {children}
        </div>
      </div>
    </SegmentedControlContext.Provider>
  );
}

export function SegmentedControlOption({
  children,
  ...props
}: ComponentPropsWithRef<'button'>) {
  const context = useContext(SegmentedControlContext);
  if (!context) throw new Error('SegmentedControlOption must be inside SegmentedControl');
  const { optionRefs, currentIndex, onChange, registerOption, unRegisterOption } =
    context;
  const optionRef = useRef<HTMLButtonElement>(null);
  const index = optionRefs.current.indexOf(optionRef);
  const isSelected = currentIndex === index;

  useEffect(() => {
    registerOption(optionRef);

    return () => {
      unRegisterOption(optionRef);
    };
  }, [registerOption, unRegisterOption]);

  return (
    // biome-ignore lint/a11y/useSemanticElements: ARIA radiogroup pattern with roving tabindex; a native radio input cannot be styled as this toggle
    <button
      type="button"
      className={styles.button}
      tabIndex={isSelected ? 0 : -1}
      role="radio"
      aria-checked={isSelected}
      onClick={() => onChange(index)}
      ref={optionRef}
      {...props}
    >
      {children}
    </button>
  );
}
