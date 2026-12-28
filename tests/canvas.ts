// 画面の無いテストで、模様を描く相手になる空の canvas
const pen = (): object => new Proxy({} as Record<string | symbol, unknown>, {
  get: (own, key) => (key in own ? own[key]
    : key === 'createImageData' || key === 'getImageData' ? (...size: number[]) => ({ data: new Uint8ClampedArray(size.at(-2)! * size.at(-1)! * 4) })
    : key === 'measureText' ? () => ({ width: 10 })
    : /^create.*Gradient$/.test(String(key)) ? () => ({ addColorStop() {} }) : () => {}),
});
(globalThis as { document?: unknown }).document ??= { createElement: () => { const context = pen(); return { width: 0, height: 0, getContext: () => context }; } };
export {};
