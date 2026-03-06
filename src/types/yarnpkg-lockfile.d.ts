declare module '@yarnpkg/lockfile' {
  interface ParseResult {
    type: 'success' | 'merge' | 'conflict';
    object: Record<string, { version: string; resolved?: string; integrity?: string }>;
  }
  function parse(content: string): ParseResult;
  const _default: { parse: typeof parse };
  export default _default;
  export { parse };
}
