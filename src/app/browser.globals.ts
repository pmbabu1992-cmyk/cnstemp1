// src/app/core/browser-globals.ts

export const safeWindow: Window & typeof globalThis = 
  typeof window !== 'undefined' ? window : ({} as any);

export const safeDocument: Document = 
  typeof document !== 'undefined' ? document : ({} as any);

export const safeLocalStorage: Storage = 
  typeof localStorage !== 'undefined'
    ? localStorage
    : {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
        clear: () => {},
        key: () => null,
        length: 0,
      } as Storage;

export const safeRequestAnimationFrame: typeof requestAnimationFrame =
  typeof requestAnimationFrame !== 'undefined'
    ? requestAnimationFrame
    : (cb: FrameRequestCallback) => {
        // No-op on server, return fake ID
        return setTimeout(cb, 0) as unknown as number;
      };
