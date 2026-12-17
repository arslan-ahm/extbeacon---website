'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  degradeTier,
  pickQualityTier,
  type QualityTier,
  readDeviceSignals,
} from './quality';

interface QualityValue {
  /** 'static' until the browser has been measured, so SSR and first paint show stills */
  tier: QualityTier;
  degrade: () => void;
  /** True once the canvas has drawn its first frame; fallbacks stay until then */
  ready: boolean;
  setReady: (ready: boolean) => void;
  /** Stop using WebGL for this visit and show the still images (the last resort) */
  giveUp: () => void;
  /** True once the device has been measured and `tier` is final for this visit */
  measured: boolean;
}

const QualityContext = createContext<QualityValue>({
  tier: 'static',
  degrade: () => {},
  ready: false,
  setReady: () => {},
  giveUp: () => {},
  measured: false,
});

export function QualityProvider({ children }: { children: ReactNode }) {
  const [tier, setTier] = useState<QualityTier>('static');
  const [ready, setReady] = useState(false);
  const [measured, setMeasured] = useState(false);

  // ?quality=high|low|static pins the tier and stops automatic downgrades, for QA
  // and screenshots on machines that would otherwise fall back mid-check
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get('quality');
    const valid = forced === 'high' || forced === 'low' || forced === 'static';
    const signals = readDeviceSignals();
    const usable = valid && (forced === 'static' || signals.webgl2);
    setTier(usable ? forced : pickQualityTier(signals));
    setPinned(usable);
    setMeasured(true);
    // Turning on reduced motion mid-visit drops to stills straight away
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      if (query.matches) setTier('static');
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // CSS reads the tier: static pages drop the tall scroll chapters built for 3D
  useEffect(() => {
    if (measured) document.documentElement.dataset.tier = tier;
  }, [tier, measured]);

  const degrade = useCallback(() => {
    if (!pinned) setTier(current => degradeTier(current));
  }, [pinned]);
  const giveUp = useCallback(() => setTier('static'), []);
  const value = useMemo(
    () => ({
      tier,
      degrade,
      ready: ready && tier !== 'static',
      setReady,
      giveUp,
      measured,
    }),
    [tier, degrade, giveUp, ready, measured]
  );

  return <QualityContext value={value}>{children}</QualityContext>;
}

export function useQuality(): QualityValue {
  return useContext(QualityContext);
}
