// POST /api/accounts (đăng ký), OPTIONS. Vercel Functions, runtime Node. Xem Docs/platform/ACCOUNT-API.md.
import { makeHandler } from '../_lib/accounts-handler.mjs';

export default makeHandler(false);
