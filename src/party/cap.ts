// TECH-101: trần phòng là MỘT số 3..6 (PD-887) cho sảnh, làng, ván, thẻ phòng.
import { MAX_PARTY, MAX_VILLAGE_PARTY } from '@/sim/party';

/** Mặc định 3 = mọi tin như trước. Mở 4–6 = sửa đúng dòng này (sau khi Đạt AC-101-5-2, 7-1..7-3); thử tay: `?party=5`. */
export const PARTY_CAP: number = 3;
/** TECH-101 T5 (PD-888): bé rời hẳn thì ván nhẹ đi (quái sinh sau, đặt lại). Tắt = như trước; bật ở thẻ S2. */
export const PARTY_EASE: boolean = false;
/** `?party=N` kẹp 3..6; vắng / không phải số = `PARTY_CAP`. */
export const partyCapFromQuery = (search: string): number => {
  const n = Number(new URLSearchParams(search).get('party') ?? PARTY_CAP);
  return Number.isInteger(n) && n > 0 ? Math.min(MAX_VILLAGE_PARTY, Math.max(MAX_PARTY, n)) : PARTY_CAP;
};
