// p5's modular entry points ship without types: each is a function that registers its methods on the p5 class.
declare module 'p5/core' {
  import p5 from 'p5';
  const core: typeof p5;
  export default core;
}
declare module 'p5/color' { const addon: (p5: unknown) => void; export default addon; }
declare module 'p5/math' { const addon: (p5: unknown) => void; export default addon; }
declare module 'p5/shape' { const addon: (p5: unknown) => void; export default addon; }
declare module 'p5/utilities' { const addon: (p5: unknown) => void; export default addon; }
declare module 'p5/type' { const addon: (p5: unknown) => void; export default addon; }
declare const __P5_VERSION__: string;
