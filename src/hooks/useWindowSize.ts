'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface WindowSize {
  width: number;
  height: number;
}

const defaultSize: WindowSize = { width: 1280, height: 800 };

export function useWindowSize(): WindowSize {
  const iosHeight = useRef(defaultSize.height);

  // Get the actual viewport height on iOS Safari
  const getHeight = useCallback(() => {
    const isIOS = /iphone|ipod|ipad/i.test(navigator.userAgent);
    if (!isIOS) return window.innerHeight;

    const ruler = document.createElement('div');
    ruler.style.position = 'fixed';
    ruler.style.height = '100vh';
    ruler.style.width = '0';
    ruler.style.top = '0';
    document.documentElement.appendChild(ruler);
    iosHeight.current = ruler.offsetHeight;
    document.documentElement.removeChild(ruler);
    return iosHeight.current;
  }, []);

  const [windowSize, setWindowSize] = useState<WindowSize>(defaultSize);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: getHeight() });
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [getHeight]);

  return windowSize;
}
