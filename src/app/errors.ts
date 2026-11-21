// Nhật ký lỗi dùng chung của ứng dụng (một bản duy nhất); main.ts gắn ngữ cảnh (màn hình, id nhân vật) sau khi có App.
import { ErrorLog } from './errorLog';
import { APP_VERSION } from './version';

let ctx: () => { screen: string; charId: string | null } = () => ({ screen: '?', charId: null });
export const setErrorContext = (f: typeof ctx) => void (ctx = f);
export const errorLog = new ErrorLog(APP_VERSION, undefined, () => ctx());
