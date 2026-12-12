import type { ElementHandle } from "../core/index.js";

export interface TransitionOptions {
  duration?: number;
  easing?: string;
}

export interface TransitionHandle {
  readonly disposed: boolean;
  play(forward: boolean): Promise<boolean>;
  dispose(): void;
}

interface Playback {
  forward: boolean;
  promise: Promise<boolean>;
  resolve: (completed: boolean) => void;
}

export function createTransition(
  handle: ElementHandle,
  frames: readonly [Keyframe, Keyframe],
  options: TransitionOptions = {}
): TransitionHandle {
  if (handle.disposed) throw new Error("Element has been disposed");

  const duration = options.duration ?? 180;

  if (!Number.isFinite(duration) || duration < 0) {
    throw new RangeError("Transition duration must be finite and non-negative");
  }

  if (typeof handle.element.animate !== "function") throw new Error("Transitions require the Web Animations API");

  const animation = handle.element.animate([...frames], {
    duration: Math.max(1, duration),
    easing: options.easing ?? "cubic-bezier(0.2, 0.7, 0.2, 1)",
    fill: "both"
  });

  animation.pause();
  animation.currentTime = 0;

  let disposed = false;
  let pending: Playback | null = null;

  function settle(completed: boolean): void {
    const current = pending;
    pending = null;
    current?.resolve(completed);
  }

  const release = handle.addCleanup(() => {
    disposed = true;
    settle(false);
    animation.cancel();
  });

  function play(forward: boolean): Promise<boolean> {
    if (disposed) return Promise.resolve(false);

    const end = Math.max(1, duration);
    const target = forward ? end : 0;
    const current = Number(animation.currentTime ?? 0);
    const reduced = handle.element.ownerDocument.defaultView
      ?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    if (reduced || duration === 0 || current === target) {
      settle(pending?.forward === forward);
      animation.pause();
      animation.currentTime = target;
      return Promise.resolve(true);
    }

    if (pending?.forward === forward) return pending.promise;

    settle(false);

    let resolve!: (completed: boolean) => void;
    const promise = new Promise<boolean>(complete => { resolve = complete; });
    const playback = { forward, promise, resolve };
    pending = playback;

    try {
      animation.playbackRate = forward ? 1 : -1;
      animation.currentTime = current;
      animation.play();

      void animation.finished.then(
        () => {
          if (pending !== playback) return;
          animation.pause();
          animation.currentTime = target;
          settle(true);
        },
        () => {
          if (pending === playback) settle(false);
        }
      );
    } catch {
      settle(false);
    }

    return promise;
  }

  return {
    get disposed() { return disposed; },
    play,
    dispose: release
  };
}
