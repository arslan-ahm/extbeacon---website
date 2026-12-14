/**
 * One page-load moment: the preloader (or, on return visits, the page itself)
 * calls playIntro once, and everything waiting to enter (the hero title, the
 * pixels) starts together. Late subscribers run straight away.
 */
type Listener = () => void;

let played = false;
const listeners = new Set<Listener>();

export function onIntro(listener: Listener): () => void {
  if (played) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function playIntro() {
  if (played) return;
  played = true;
  for (const listener of listeners) listener();
  listeners.clear();
}

/** Called when the page that owns the intro unmounts, so it plays again next time. */
export function resetIntro() {
  played = false;
  listeners.clear();
}
