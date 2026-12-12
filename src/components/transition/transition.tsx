'use client';

import { AnimatePresence, usePresence } from 'motion/react';
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';

export type TransitionStatus = 'entering' | 'entered' | 'exiting' | 'exited';
export type TransitionTimeout = number | { enter: number; exit: number };

export interface TransitionRenderProps {
  visible: boolean;
  status: TransitionStatus;
  // biome-ignore lint/suspicious/noExplicitAny: the node can be any element type the caller attaches it to
  nodeRef: RefObject<any>;
}

export interface TransitionProps {
  children: (props: TransitionRenderProps) => ReactNode;
  in?: unknown;
  unmount?: boolean;
  initial?: boolean;
  timeout?: TransitionTimeout;
  onEnter?: () => void;
  onEntered?: () => void;
  onExit?: () => void;
  onExited?: () => void;
  // biome-ignore lint/suspicious/noExplicitAny: see TransitionRenderProps.nodeRef
  nodeRef?: RefObject<any>;
}

/**
 * A lightweight Motion `AnimatePresence` implementation of
 * `react-transition-group` to be used for simple vanilla css transitions
 */
export function Transition({
  children,
  in: inProp,
  unmount,
  initial = true,
  ...props
}: TransitionProps) {
  const show = !!inProp;
  const enterTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const exitTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (show) {
      clearTimeout(exitTimeout.current);
    } else {
      clearTimeout(enterTimeout.current);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {(show || !unmount) && (
        <TransitionContent
          enterTimeout={enterTimeout}
          exitTimeout={exitTimeout}
          in={show}
          initial={initial}
          {...props}
        >
          {children}
        </TransitionContent>
      )}
    </AnimatePresence>
  );
}

interface TransitionContentProps extends Omit<TransitionProps, 'in' | 'unmount'> {
  in: boolean;
  initial: boolean;
  enterTimeout: RefObject<ReturnType<typeof setTimeout> | undefined>;
  exitTimeout: RefObject<ReturnType<typeof setTimeout> | undefined>;
}

function TransitionContent({
  children,
  timeout = 0,
  enterTimeout,
  exitTimeout,
  onEnter,
  onEntered,
  onExit,
  onExited,
  initial,
  nodeRef: defaultNodeRef,
  in: show,
}: TransitionContentProps) {
  const [status, setStatus] = useState<TransitionStatus>(initial ? 'exited' : 'entered');
  const [isPresent, safeToRemove] = usePresence();
  const [hasEntered, setHasEntered] = useState(!initial);
  const internalNodeRef = useRef<HTMLElement>(null);
  const nodeRef = defaultNodeRef ?? internalNodeRef;
  const visible = hasEntered && show ? isPresent : false;

  // biome-ignore lint/correctness/useExhaustiveDependencies: mirrors react-transition-group semantics; refs are stable
  useEffect(() => {
    if (hasEntered || !show) return;

    const actualTimeout = typeof timeout === 'object' ? timeout.enter : timeout;

    clearTimeout(enterTimeout.current);
    clearTimeout(exitTimeout.current);

    setHasEntered(true);
    setStatus('entering');
    onEnter?.();

    // Force reflow
    void nodeRef.current?.offsetHeight;

    enterTimeout.current = setTimeout(() => {
      setStatus('entered');
      onEntered?.();
    }, actualTimeout);
  }, [onEnter, onEntered, timeout, status, show]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: mirrors react-transition-group semantics; refs are stable
  useEffect(() => {
    if (isPresent && show) return;

    const actualTimeout = typeof timeout === 'object' ? timeout.exit : timeout;

    clearTimeout(enterTimeout.current);
    clearTimeout(exitTimeout.current);

    setStatus('exiting');
    onExit?.();

    // Force reflow
    void nodeRef.current?.offsetHeight;

    exitTimeout.current = setTimeout(() => {
      setStatus('exited');
      safeToRemove?.();
      onExited?.();
    }, actualTimeout);
  }, [isPresent, onExit, safeToRemove, timeout, onExited, show]);

  return children({ visible, status, nodeRef });
}
