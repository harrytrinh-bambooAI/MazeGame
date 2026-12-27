import base from '../../../../vite.config';
const b = base as unknown as { test: Record<string, unknown> };
export default { ...b, test: { ...b.test, include: ['Docs/qa/class-kit-run/specs/**/*.test.ts'] } };
