// Kiểm tham chiếu chéo cho dữ liệu trang bị / loot / cửa hàng / chế tạo (Docs/PLAN E1, Input 15.3).
// Trả danh sách lỗi tiếng Việt; rỗng = hợp lệ.
import type {
  ClassDef,
  ClassId,
  ConsumableDef,
  EquipmentSetDef,
  ItemTemplate,
  Itemization,
  LootConfig,
  MaterialDef,
  Progression,
  QuestsConfig,
  RarityDef,
  RarityWeights,
  RecipeDef,
  RegionDef,
  ShopConfig,
  SlotDef,
  SlotId,
  WeaponType,
  WeaponTypeDef,
} from './schemas';

export interface EconomyInput {
  progression: Progression;
  classes: ReadonlyMap<ClassId, ClassDef>;
  weaponTypes: ReadonlyMap<WeaponType, WeaponTypeDef>;
  slots: readonly SlotDef[];
  rarities: readonly RarityDef[];
  regions: readonly RegionDef[];
  regionById: ReadonlyMap<string, RegionDef>;
  itemTemplateList: readonly ItemTemplate[];
  itemization: Itemization;
  sets: ReadonlyMap<string, EquipmentSetDef>;
  materials: ReadonlyMap<string, MaterialDef>;
  consumables: ReadonlyMap<string, ConsumableDef>;
  loot: LootConfig;
  shop: ShopConfig;
  recipes: ReadonlyMap<string, RecipeDef>;
  quests: QuestsConfig;
}

/** Nghề dùng được mẫu đồ: vũ khí theo danh sách vũ khí của nghề, đồ khác dùng chung. */
export function templateClasses(t: ItemTemplate, classes: ReadonlyMap<ClassId, ClassDef>): ClassId[] {
  const all = [...classes.keys()];
  return t.weaponType ? all.filter((c) => classes.get(c)!.weapons.includes(t.weaponType!)) : all;
}

const sumWeights = (w: Partial<RarityWeights>) => Object.values(w).reduce((a, b) => a + (b ?? 0), 0);

export function validateEconomy(c: EconomyInput): string[] {
  const errors: string[] = [];
  const it = c.itemization;
  const maxAffixes = Math.max(...c.rarities.map((r) => r.affixCount));
  const equipSlots = c.slots.map((s) => s.id).filter((s) => s !== 'pet') as SlotId[];

  // ── Ngân sách theo slot / vũ khí / affix
  for (const slot of equipSlots) {
    if (slot !== 'weapon' && !it.slotStats[slot]) errors.push(`itemization: thiếu chỉ số cơ bản cho ô ${slot}`);
    if (!it.slotAffixPool[slot]) errors.push(`itemization: thiếu nhóm thuộc tính phụ cho ô ${slot}`);
    if (!it.price.slotFactor[slot]) errors.push(`itemization: thiếu hệ số giá cho ô ${slot}`);
    for (const [cls] of c.classes) {
      const pool = (it.slotAffixPool[slot] ?? []).filter((s) => it.classStats[cls].includes(s));
      if (pool.length < maxAffixes)
        errors.push(`itemization: ô ${slot} × nghề ${cls} chỉ có ${pool.length} thuộc tính phụ hữu ích (< ${maxAffixes})`);
    }
  }
  for (const [w] of c.weaponTypes) if (!it.weaponStats[w]) errors.push(`itemization: thiếu chỉ số vũ khí ${w}`);
  for (const [cls, variant] of Object.entries(it.defaultVariant)) if (!it.craftVariants[variant]) errors.push(`biến thể mặc định ${cls} lạ`);

  // ── Mẫu đồ
  const maxLevel = c.progression.maxLevel;
  for (const t of c.itemTemplateList) {
    const where = `Mẫu đồ ${t.id}`;
    if (t.slot === 'pet') errors.push(`${where}: pet không phải trang bị rơi/bán (Input 12.1)`);
    if ((t.slot === 'weapon') !== (t.weaponType !== null)) errors.push(`${where}: chỉ vũ khí mới có loại vũ khí`);
    if (t.minLevel > t.maxLevel || t.maxLevel > maxLevel) errors.push(`${where}: dải cấp sai`);
    if (t.setId) {
      const set = c.sets.get(t.setId);
      if (!set) errors.push(`${where}: bộ ${t.setId} không tồn tại`);
      else if (!set.slots.includes(t.slot)) errors.push(`${where}: ô ${t.slot} không thuộc bộ ${t.setId}`);
    }
    if (templateClasses(t, c.classes).length === 0) errors.push(`${where}: không nghề nào dùng được`);
  }

  // Mỗi độ hiếm có mẫu đồ ở mọi dải cấp hợp lệ (Input 15.3): mọi độ hiếm sinh được từ mọi mẫu,
  // nên kiểm từng cấp × từng ô × từng nghề (vũ khí) có ít nhất một mẫu rơi/bán được.
  const droppable = c.itemTemplateList.filter((t) => !t.craftOnly && !t.questOnly);
  for (let lv = 1; lv <= maxLevel; lv++) {
    for (const slot of equipSlots) {
      if (slot === 'ring2') continue; // Nhẫn 2 dùng lại mẫu Nhẫn (SET-TIER-COLOR §1.4)
      const covers = droppable.filter((t) => t.slot === slot && t.minLevel <= lv && lv <= t.maxLevel);
      if (covers.length === 0) {
        for (const r of c.rarities) errors.push(`Không có mẫu ${slot} cấp ${lv} cho độ hiếm ${r.id}`);
        continue;
      }
      if (slot === 'weapon') {
        for (const [cls] of c.classes) {
          if (!covers.some((t) => templateClasses(t, c.classes).includes(cls)))
            errors.push(`Không có vũ khí cấp ${lv} cho nghề ${cls}`);
        }
      }
    }
  }

  // ── Bộ trang bị
  for (const s of c.sets.values()) {
    let prev = 0;
    for (const b of s.bonuses) {
      if (b.pieces <= prev) errors.push(`Bộ ${s.id}: mốc phải tăng dần`);
      prev = b.pieces;
    }
    for (const slot of s.slots) {
      const def = c.slots.find((x) => x.id === slot);
      if (!def || (!def.inSet && slot !== 'shield' && slot !== 'weapon' && slot !== 'ring2')) errors.push(`Bộ ${s.id}: ô ${slot} không thuộc bộ giáp (DECISIONS)`);
      // Quà mốc / rương "món bộ" / boss bộ vùng tìm mẫu theo tên `set_<bộ>_<ô>`.
      // SET-TIER-COLOR §1.4: Nhẫn 2 dùng lại mẫu Nhẫn; ô tay (vũ khí/khiên) chỉ cần mẫu khi bộ đã có (chưa bắt buộc).
      if (slot === 'ring2' || slot === 'weapon' || slot === 'shield') continue;
      const t = c.itemTemplateList.find((x) => x.id === `set_${s.id}_${slot}`);
      if (!t || t.setId !== s.id || t.slot !== slot) errors.push(`Bộ ${s.id}: thiếu mẫu set_${s.id}_${slot}`);
    }
    // SLOT-01 (A4): bộ chính gồm cả giày và dây chuyền.
    for (const slot of c.slots.filter((x) => x.inSet)) if (!s.slots.includes(slot.id)) errors.push(`Bộ ${s.id}: thiếu ô ${slot.id}`);
    if (!s.classAffinity && !s.regionId) errors.push(`Bộ ${s.id}: cần classAffinity (bộ nghề) hoặc regionId (bộ vùng)`);
    if (s.regionId && !c.regionById.has(s.regionId)) errors.push(`Bộ ${s.id}: vùng ${s.regionId} lạ`);
  }

  // ── Bảng tỉ lệ: mỗi hàng cộng 100%
  for (const [kind, src] of Object.entries(c.loot.sources)) {
    if (Math.abs(sumWeights(src.rarityWeights) - 100) > 1e-6) errors.push(`loot ${kind}: tỉ lệ độ hiếm không cộng 100%`);
  }
  const live = c.loot.live;
  if (live) {
    for (const [grp, byDiff] of Object.entries({ elite: live.elite, bossFirst: live.bossFirst, bossRepeat: live.bossRepeat })) {
      for (const [d, t] of Object.entries(byDiff)) {
        if (Math.abs(sumWeights(t.w) - 100) > 1e-6) errors.push(`loot live ${grp}.${d}: tỉ lệ độ hiếm không cộng 100%`);
        if (t.first && Math.abs(sumWeights(t.first) - 100) > 1e-6) errors.push(`loot live ${grp}.${d}: bảng món 1 không cộng 100%`);
      }
    }
  }
  if (Math.abs(sumWeights(c.shop.rarityWeights) - 100) > 1e-6) errors.push('shop: tỉ lệ độ hiếm không cộng 100%');
  for (const d of c.loot.consumableDrops) if (!c.consumables.has(d.id)) errors.push(`loot: vật phẩm dùng ${d.id} lạ`);
  for (const d of c.shop.counter) if (!c.consumables.has(d.consumableId)) errors.push(`shop: vật phẩm quầy ${d.consumableId} lạ`);
  if (c.shop.minUsable > c.shop.offerCount) errors.push('shop: minUsable > offerCount');
  if (c.loot.boss.shards[0] > c.loot.boss.shards[1]) errors.push('loot boss: khoảng mảnh ngược');

  // ── Nguyên liệu
  for (const m of c.materials.values()) if (!c.regionById.has(m.regionId)) errors.push(`Nguyên liệu ${m.id}: vùng lạ`);

  // ── Công thức
  const templates = new Map(c.itemTemplateList.map((t) => [t.id, t]));
  for (const r of c.recipes.values()) {
    const where = `Công thức ${r.id}`;
    const outs: [ClassId | null, string][] =
      'templateId' in r.output ? [[null, r.output.templateId]] : Object.entries(r.output.byClass).map(([k, v]) => [k as ClassId, v]);
    for (const [cls, tid] of outs) {
      const t = templates.get(tid);
      if (!t) {
        errors.push(`${where}: mẫu đầu ra ${tid} không tồn tại`);
        continue;
      }
      if (cls && !templateClasses(t, c.classes).includes(cls)) errors.push(`${where}: ${tid} không dùng được cho ${cls}`);
      if (!r.tutorial && (r.level < t.minLevel || r.level > t.maxLevel)) errors.push(`${where}: cấp ${r.level} ngoài dải mẫu ${tid}`);
    }
    for (const m of Object.keys(r.materials)) if (!c.materials.has(m)) errors.push(`${where}: nguyên liệu ${m} lạ`);
    if (!r.tutorial && r.feeRate < it.price.sellRate) errors.push(`${where}: phí craft < giá bán lại → có vòng lặp tạo vàng (Input 17.2)`);
    if (r.unlockFlag && (!r.unlockFlag.startsWith('recipe:') || !c.recipes.has(r.unlockFlag.slice(7))))
      errors.push(`${where}: cờ mở ${r.unlockFlag} phải là "recipe:<công thức có thật>"`);
  }

  // B9: vùng 2–5 có công thức vũ khí + đủ món bộ vùng ở xưởng.
  const outIds = (r: RecipeDef) => ('templateId' in r.output ? [r.output.templateId] : Object.values(r.output.byClass));
  const crafted = new Set([...c.recipes.values()].flatMap(outIds));
  for (const s of c.sets.values()) {
    const reg = s.regionId ? c.regionById.get(s.regionId) : undefined;
    if (!reg || reg.index < 2) continue;
    for (const slot of s.slots.filter((x) => x !== 'ring2' && x !== 'weapon' && x !== 'shield')) if (!crafted.has(`set_${s.id}_${slot}`)) errors.push(`Bộ vùng ${s.id}: chưa có công thức cho ô ${slot}`);
    const weapons = [...c.recipes.values()].filter((r) => 'byClass' in r.output && Object.values(r.output.byClass).some((tid) => templates.get(tid)?.weaponType) && r.level === reg.levelRange?.[1]);
    if (weapons.length === 0) errors.push(`Vùng ${reg.id}: chưa có công thức vũ khí cấp ${reg.levelRange?.[1]}`);
  }

  // ── Nhiệm vụ xưởng
  const w = c.quests.workshop;
  if (!c.regions.some((r) => r.bossId === w.requiresBoss)) errors.push(`Nhiệm vụ ${w.id}: boss ${w.requiresBoss} lạ`);
  const tut = c.recipes.get(w.tutorialRecipe);
  if (!tut?.tutorial) errors.push(`Nhiệm vụ ${w.id}: công thức hướng dẫn ${w.tutorialRecipe} lạ`);
  for (const f of w.grantFlags) {
    if (f.startsWith('recipe:') && !c.recipes.has(f.slice(7))) errors.push(`Nhiệm vụ ${w.id}: cờ ${f} trỏ tới công thức lạ`);
  }
  return errors;
}
