# Bàn giao cho agent phiên sau (cập nhật 2026-11-15)

Mục lục tài liệu theo thư mục: `Docs/README.md`. Đọc file này trước, rồi `Docs/PROGRESS.md` (mục mới nhất ở cuối) là làm tiếp được. Chủ dự án nói tiếng Việt, trả lời bằng tiếng Việt, ngắn gọn.

## 1. Dự án là gì
**Mê Cung Ánh Sáng**: game hành động–phiêu lưu nhìn từ trên xuống cho trẻ 5–10 tuổi, chơi trên **điện thoại nằm ngang** (PWA cài được) với nút cảm ứng ảo; máy tính dùng bàn phím. Ba anh em **Bơ** (Xạ thủ, Lá), **Sữa** (Hộ vệ, Giọt nước), **Kem** (Pháp sư, Ngôi sao). Nghệ thuật tông "anh hùng ngầu" (siêu nhân/robot), không phải dễ thương kiểu em bé. 6 vùng: Làng, Rừng Đom Đóm, Mỏ Pha Lê, Đầm Lầy Sương, Thành Cổ Bánh Răng, Lâu Đài Nhật Nguyệt; mỗi vùng một boss. Mê cung sinh ngẫu nhiên. **Chưa có hệ thống sự kiện (event).**
Stack: Phaser 3.90 + Preact + @preact/signals + zod · Vite 8 · TypeScript · vitest · Playwright · mô phỏng tất định tự viết ở `src/sim`.

## 2. Lệnh và quy ước
- `npx tsc --noEmit` · `node tools/check-boundaries.mjs` (luật phân lớp: sim không import ui/game/net) · `npx vitest run` (≈ 26 phút, chỉ báo "qua" khi thấy chạy xong) · `npm run e2e` / `npx playwright test <spec> --workers=1` (dev server cổng **5199**; máy tải nặng thì test chập chờn, chạy lại riêng từng ca).
- `npm run build` → `dist/` · `npm run release:check` · `npm run lan` (máy chủ chuyển tiếp LAN + phục vụ `dist/`, cổng **4174**) · `npx vite preview --host 0.0.0.0 --port 4173` (bản thử cũ trên điện thoại) · `npm run guide|guide:preview|walkthrough|guide:shots` (các file PDF).
- Cổng đang bị dùng: 4173, 4174, 5199. Agent song song dùng cấu hình Playwright riêng: 5201–5204 (xóa file cấu hình tạm sau khi xong).
- **Không `git commit` trừ khi chủ dự án yêu cầu** (nhiều thay đổi chưa commit). Không đổi chỉ số/nội dung game ngoài phạm vi được giao.
- Dấu vân tay mô phỏng một người `src/sim/golden/*` **không được tạo lại**; n=1 phải giống từng bit.
- Tên nhân vật dùng Bơ/Sữa/Kem (bible cũ ghi An/Vy/Minh: bỏ). Thoại truyện giữ nguyên lời kịch bản.
- An toàn cho trẻ: không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không đếm ngược gây áp lực, không streak/điểm danh, không bảng xếp hạng toàn cầu. Mọi giao diện: icon trước, chữ ngắn, mục tiêu chạm ≥ 44 px, không cuộn dọc ở 667×375 và 932×430, tôn trọng vùng an toàn (`--sa-*`) và giảm chuyển động.
- Cách làm việc chủ dự án muốn: **agent chính giữ ngữ cảnh**; agent phụ nhận bản giao việc **ngắn, đúng phạm vi** (không fork cả ngữ cảnh), mỗi agent một nhóm file riêng và một cổng Playwright riêng; agent phụ hỏi lại agent chính qua `SendMessage` khi thiếu thông tin, không hỏi người dùng, không đoán âm thầm. Quy mô việc khớp với yêu cầu, đừng làm to hơn.

## 3. Bản đồ mã
`src/sim` mô phỏng (world, hero, enemy, boss/, mechanisms/, maze/, party.ts, netSnapshot.ts, golden/) · `src/content/data/*.json` nội dung + `schemas.ts` (zod) · `src/domain` luật nghiệp vụ và lệnh · `src/services` (`GameService`: bản local IndexedDB, bản cloud sau) · `src/app` (App.ts, settings, tutorials, coach, speech, fireflies, parentTime) · `src/game` Phaser (scenes: MazeScene/HudScene, input/TouchControls, audio, view) · `src/ui` DOM Preact (screens, base = balo/cửa hàng/xưởng/pet, settings, collection, album, lobby, coach, victory…; CSS: styles.css, tutorial.css, wave1b.css, lobby.css, album.css) · `src/net` lớp mạng LAN · `tools/` (lan-server, make-guide, make-walkthrough, guide-shots, release-check) · `tests/e2e`.
Tài liệu: `Docs/platform/MOBILE.md` (kế hoạch điện thoại), `Docs/platform/MULTIPLAYER.md` (kiến trúc chơi chung, §A cân bằng tổ đội, §B nút giúp), `Docs/balance/BALANCE.md`, `Docs/product/STORY-QUESTS.md`, `Docs/platform/RELEASE.md`, `Docs/balance/HANDOFF-BALANCE-PARTY.md`.

## 4. Đã xong (đã kiểm tra)
- **PWA điện thoại**: cảm ứng đa điểm, vùng an toàn iPhone/iPad/Android, cài app, giữ màn sáng, tự tạm dừng, SW offline; bản thử LAN hoạt động.
- **Giao diện điện thoại ngang**: balo/cửa hàng/xưởng/pet/sưu tập dạng cột chi tiết cố định; mọi màn DOM vừa khung (trừ danh sách dài); bộ kiểm tra tự động cấm cuộn dọc không nằm trong danh sách trắng (`tests/e2e/mobile_shell.spec.ts`).
- **Cho bé chưa biết đọc**: "Bé học chơi" (mũi tên chỉ vào nút thật), 27 thẻ hướng dẫn có tranh, **đọc to tiếng Việt** (`settings.readAloud`; cần giọng `vi` trên máy).
- **PDF**: giới thiệu (22 tr), bản xem thử có ảnh (25 tr), walkthrough đầy đủ (33 tr) trong `Docs/`.
- **Đợt 1B** (thẻ 3 đom đóm cuối chuyến, chọn thưởng boss 1/3 `boss.pick`, ảnh kỷ niệm, góc phụ huynh + nhắc nghỉ) và **Đợt 3A** (Sổ Quái dán tem, pet Tí Tách 3 nấc, rèn theo nhịp chỉ đổi ngoại hình).
- **Chơi chung LAN, giai đoạn 0**: máy chủ chuyển tiếp, mã phòng 4 số, danh sách phòng, 3 chỗ, giữ chỗ 150 s + token vào lại, không cho vào sau khi bắt đầu, chủ phòng rớt = dừng chờ rồi "đội nghỉ"; sảnh `src/ui/lobby.tsx` (nút 🤝 Chơi cùng ở danh sách nhân vật).
- **Mô phỏng N anh hùng (1.1)**: 1–3 anh hùng, bị hạ/cứu, aggro/taunt, tín dụng EXP/đồ theo từng bé, lệnh giúp đồng đội, `removeSeat/rejoinSeat`; n=1 giống từng bit.

## 5a. Cập nhật 2026-11-15 (sau khi chủ dự án dừng 2 agent)
- **Cân bằng tổ đội**: đã dừng giữa chừng, chưa làm tiếp; trạng thái chi tiết ở `Docs/balance/HANDOFF-BALANCE-PARTY.md` (mục "Cập nhật khi dừng agent").
- **Chơi chung qua LAN (giai đoạn 2)**: agent cũ dừng khi đã có `src/sim/netSnapshot.ts`, `src/party/{context,link,summary}.ts` + `link.test.ts`, `src/game/view/partyMarks.ts`, `tests/e2e/lan_party.spec.ts`, `playwright.stage2.config.ts` (cổng 5203), thẻ hướng dẫn `partyHelp`/`partyRevive`; đang làm phần thẻ hướng dẫn và tranh. Chủ dự án yêu cầu **làm tiếp** → một agent mới đã được giao (kiểm tra phần cũ rồi hoàn thiện host/client, HUD đội, nút giúp/cứu, tiến trình riêng, e2e 3 trình duyệt). Nếu phiên kết thúc trước khi xong: đọc mục PROGRESS "Chơi chung 3 người qua LAN (Giai đoạn 2)" nếu có; nếu chưa có thì tiếp tục từ danh sách ở trên.
- File thừa `src/game/view/ActorView.ts.bak` (bản sao lưu cũ) — xóa nếu không ai import.

## 5. Đang làm dở (agent nền có thể đã mất khi hết phiên → kiểm tra `git status`, `Docs/PROGRESS.md`, rồi quyết định làm lại hay làm tiếp)
1. **Giai đoạn 2 (chơi chung qua LAN) xong và đã kiểm bằng e2e 3 trình duyệt** (xem `Docs/platform/MULTIPLAYER.md` §11, `Docs/PROGRESS.md` mục cuối). Việc còn lại: thử trên 3 máy thật (iOS đóng băng tab nền của host, Wi-Fi giật, `http://IP:4174`), chuyển quyền chủ phòng (Phase 3), `worldLogger` theo chỗ, đom đóm theo từng bé, `npm run build` rồi thử `npm run lan`.
2. **Cân bằng tổ đội (`partyScale`)**: xem `Docs/balance/HANDOFF-BALANCE-PARTY.md` (bảng dữ liệu đã có, chiêu boss phụ đã có; còn áp dụng đủ ở bộ sinh, tinh chỉnh bằng bot, tài liệu, test đầy đủ).

## 6. Việc kế tiếp theo thứ tự đề xuất
1. Hoàn tất 5.1 và 5.2, gộp, chạy kiểm tra, build, thử trên iPhone Pro Max.
2. **Đợt 1A (đụng chiến đấu, làm sau khi sim ổn định)**: hiệu ứng đánh trúng (khựng hình, lóe sáng, mảnh vỡ, rung — tôn trọng giảm chuyển động), né hoàn hảo, vòng chuỗi sáng, Pin kỹ năng (dùng thử nút L/Space sớm; giữ nguyên mốc mở kỹ năng 20/40/50).
3. **Hợp đồng "Nhanh" 3 phút (D2)** và **Đường Đua Ánh Sáng + bóng ma (B1, B3, E1)**, xe mỏ tốc hành (B2) — cần kiểm bộ sinh mê cung có nhận hành lang thẳng / kích thước nhỏ.
4. Sơn giáp 2 màu (C2), sân tập trong làng (F1), hướng dẫn pictorial cho nút giúp/cứu, mặc đồ trong "Bé học chơi".
5. Triển khai Vercel (cần chủ dự án `! npx vercel login`; `public/vercel.json` đã có; gói Hobby chỉ phi thương mại). Walkthrough/PDF tái tạo khi nội dung đổi.
6. Phase 3 chơi chung: chuyển quyền chủ phòng, qua Internet (mã dài hơn, tài khoản phụ huynh).

## 7. Cần kiểm trên điện thoại thật (chưa ai kiểm được)
Giọng tiếng Việt iPhone/Android và luật "chạm trước khi phát tiếng" của iOS; iOS có đóng băng tab chủ phòng khi khóa màn hình; PWA/SW qua `http://IP`; cửa sổ ±320 ms của rèn theo nhịp; Web Share ảnh kỷ niệm; hiệu năng đuôi pet và sương 3 anh hùng trên máy yếu; số đo n=2/n=3 mới chỉ dựa trên bot.

## 8. Cái bẫy đã gặp
- Nhiều agent chạy chung cổng 5199 làm test hỏng lẫn nhau → dùng cổng/outputDir riêng.
- Máy tải cao làm test e2e chậm/chập chờn; ca hỏng nên chạy lại riêng trước khi kết luận.
- Địa chỉ IP LAN đổi theo Wi-Fi (`ipconfig getifaddr en0`); `npm run lan` in ra địa chỉ hiện tại.
- `playwright` và vài spec hard-code `http://localhost:5199`.
- Vài file `src/sim/*` trong cây làm việc đang sửa dở: đọc `git diff` trước khi giả định nó sạch.

## 9. Trạng thái của agent chính (lead) — để lead phiên sau làm tiếp ngay
**Vai trò**: giữ ngữ cảnh, giao việc ngắn cho agent phụ, trả lời câu hỏi của agent phụ, gộp và kiểm tra, build, báo chủ dự án. Chủ dự án đã nói: *"không cần hỏi tôi, bạn tự quyết định"* — tự chốt các câu hỏi thiết kế nhỏ bằng giả định tốt nhất, ghi lại quyết định; chỉ hỏi khi đổi hướng sản phẩm hoặc cần hành động của riêng họ (đăng nhập Vercel, thử máy thật).

**Quyết định đã chốt (đừng hỏi lại)**
- Hướng sản phẩm: web app điện thoại ngang; chơi chung LAN → sau đó Internet. Chơi chung: **3 người**, mỗi bé dùng nhân vật của mình, chủ phòng chạy mô phỏng, mã phòng **4 số ngẫu nhiên** + danh sách phòng đang mở trong sảnh, không vào giữa màn nhưng rớt mạng vào lại được (giữ chỗ 150 s), chủ phòng rớt = dừng chờ rồi "đội nghỉ", nút giúp đồng đội dùng bình HP (tầm 5 ô, phím F), cứu bạn bị hạ bằng giữ E.
- Mọi ý tưởng vui hơn của Fable được duyệt ("tất cả đều có thể"). Giả định: giữ mốc mở kỹ năng 20/40/50 (dùng Pin kỹ năng để thử sớm), thưởng chỉ ngoại hình hoặc rất nhỏ, máy yếu nhất ≈ Android 3 GB RAM, không streak/bảng xếp hạng/hộp quà. Các đợt: 1A (cảm giác chiến đấu: A1 A3 A2 A4) **chưa làm**; 1B xong; 2 (đua: B1 B2 B3 E1 + hợp đồng "Nhanh" D2) **chưa làm**; 3A xong; còn C2 sơn giáp, F1 sân tập.
- Thứ tự: sau chơi chung mới chỉnh độ khó (đã giao agent `partyScale`).
- Chưa commit theo yêu cầu ("chưa"). Chưa deploy Vercel: chủ dự án phải tự `! npx vercel login`, rồi `npm run deploy:vercel` (deploy từ GỐC repo để giữ `/api`; KHÔNG deploy thư mục `dist` nữa vì mất API tài khoản; gói Hobby chỉ phi thương mại).
- Walkthrough chưa có phần event vì game chưa có event.

**Việc lead phải làm khi các agent phụ xong** (theo thứ tự)
1. Đọc báo cáo cuối và các mục `Docs/PROGRESS.md` của họ; trả lời câu hỏi còn treo.
2. Gộp và kiểm tra: `npx tsc --noEmit`; `node tools/check-boundaries.mjs`; `npx vitest run` (đợi hết ≈ 26 phút); Playwright `--workers=1` cho `core`, `touch`, `mobile_shell -g "MOBILE ·"`, `lan_lobby`, `lan_party`, `kid_tutorial`, `wave1b`, `wave3a`; xác nhận golden n=1 không đổi. Ca hỏng thì chạy lại riêng trước khi kết luận (máy tải cao gây chập chờn).
3. `npm run build` → `npm run release:check`. Dừng và mở lại máy chủ thử: `lsof -ti tcp:4173 | xargs kill; lsof -ti tcp:4174 | xargs kill`, rồi `npx vite preview --host 0.0.0.0 --port 4173 --strictPort` và `npm run lan` (chạy nền). Báo IP hiện tại (`ipconfig getifaddr en0`; IP đổi theo Wi-Fi). Hai máy chủ hiện đang phục vụ một bản `dist` **cũ**, chưa có đợt 1B, 3A, chơi chung thật.
4. Báo chủ dự án ngắn gọn: cái gì mới để thử trên iPhone Pro Max, cái gì chưa kiểm được trên máy thật.
5. Cập nhật mục 4–6 của file này và `Docs/PROGRESS.md`.

**Việc nhỏ còn treo (nhặt khi tiện)**
- Tab Pet ở 667 px: nhãn "Đang đi cùng" đè lên tên thẻ Tí Tách.
- Bé đóng app **trước khi** xác nhận chọn thưởng boss thì mất lượt chọn (`boss.pick` chỉ mở khi nhận thưởng mới).
- Nút chọn rương nhiệm vụ cũ vẫn là chữ; đom đóm cần đếm theo từng bé khi chơi đội.
- Đo lại hiệu năng mô phỏng 3 anh hùng lúc máy rảnh: `BENCH=1 BENCH_N=1|3 BENCH_OUT=<file> npx vitest run src/sim/golden/bench`.
- Đo kích thước bundle sau khi gộp (lobby tải lười ≈ 20 KB).
- Taunt của Sữa chưa kéo được quái vòng qua góc tường (hạn chế đã biết).
- "Bé học chơi": chưa có bước mặc đồ trong balo; thẻ hướng dẫn cho nút giúp/cứu cần thêm khi chơi đội.

**Mô hình giao việc agent phụ (mẫu đã dùng, hiệu quả)**
Bản giao việc gồm: bối cảnh + file phải đọc trước; phạm vi chính xác; ranh giới file (không đụng src/sim, src/net, v.v. nếu agent khác đang sửa); cổng Playwright/outputDir riêng; không build, không dùng cổng 4173/4174; không commit; cách kiểm tra; khuôn báo cáo ngắn; và câu "thiếu thông tin thì `SendMessage` cho lead, nêu đã thử gì và đề xuất mặc định, rồi làm tiếp phần không bị chặn".

### 5b. Checkpoint 2026-11-16 (agent nền bị cắt bởi hạn mức API 5 giờ, reset 03:20 giờ Việt Nam)
- **LAN giai đoạn 2** (agent nối tiếp): đã kiểm tra lại phần cũ, thẻ hướng dẫn `partyHelp`/`partyRevive` và tranh OK; đang tìm lý do `tests/e2e/lan_party.spec.ts` hỏng khi bị cắt. Chưa ghi báo cáo. Agent chưa kịp dừng ở điểm an toàn → chạy `npx tsc --noEmit` + `node tools/check-boundaries.mjs` trước khi tin cây làm việc. Ngữ cảnh agent còn trong phiên này; có thể gửi tin "resume" sau khi hạn mức reset. Chủ dự án muốn **tạm dừng** (pause), không hủy.
- **Bản thử renderer 3D three.js (`?r3d=cel|voxel|painted`)**: agent Fable bị cắt khi "đang làm actor views (hero/enemy/boss/pet) với hoạt ảnh thủ tục". Kiểm `git status` (dự kiến `src/render3d/`, `tests/e2e/render3d.spec.ts`, cấu hình Playwright cổng 5205, `Docs/design-art/RENDER3D.md` có thể chưa có). Có thể resume bằng tin nhắn sau reset.
- **`Docs/viral-monetization/FEATURES-VIRAL.md`**: agent Fable bị cắt (hạn mức tuần model Fable trên tài khoản mới, reset 18/11) → lead tự viết xong bản 1 (12 đặc tả a–l, kiến trúc, lộ trình 6 sprint, go/no-go, rủi ro, 3 câu hỏi mở). Đọc §1 để biết các giả định đã chốt.

### 5c. Tái tổ chức thư mục tài liệu (2026-11-16)
`Docs/` chia theo chủ đề: `product/`, `balance/`, `platform/`, `design-art/`, `viral-monetization/`, `engineering/`, `guides/`; ở gốc còn `AGENT-HANDOFF.md`, `PROGRESS.md`, `MULTIPLAYER.md` (agent LAN đang ghi vào đó). **Việc còn lại sau khi agent LAN xong:** chuyển `MULTIPLAYER.md` vào `Docs/platform/` và thay `Docs/platform/MULTIPLAYER.md` → `Docs/platform/MULTIPLAYER.md` trong repo (chạy lại `Docs/../` script thay thế đường dẫn: tìm `grep -rIl "Docs/platform/MULTIPLAYER.md" .`). Đường dẫn trong mã/tools/test đã được cập nhật (các công cụ PDF ghi vào `Docs/guides/`).

### 5d. Trạng thái khi chủ dự án đổi phiên (2026-11-16)
- **Máy chủ thử** (`4173` vite preview, `4174` `npm run lan`) là tiến trình của phiên cũ → sẽ tắt khi phiên kết thúc. Mở lại: `npm run build && npx vite preview --host 0.0.0.0 --port 4173 --strictPort` và `npm run lan` (chạy nền); IP: `ipconfig getifaddr en0`. Bản build gần nhất có đủ renderer 3D (`/?r3d=cel|voxel|painted`) nhưng **chưa** có phần LAN giai đoạn 2 đang dở.
- **Bản thử renderer 3D**: XONG (`src/render3d/`, `Docs/design-art/RENDER3D.md`; khuyến nghị voxel; cần họa sĩ 3D để gần ảnh concept). Chủ dự án thấy "DEV UI" khác xa bản vẽ → đã nhận định ở `Docs/viral-monetization/FEATURES-VIRAL.md` §7 (so sánh engine; khuyến nghị lát cắt dọc 1 anh hùng + 1 boss trước khi chọn Unity hay Babylon/PlayCanvas). **Quyết định engine chưa chốt.**
- **LAN giai đoạn 2**: agent Sonnet đã được dặn ghi checkpoint chi tiết ở §5b rồi dừng; đọc §5b trước khi làm tiếp (chạy `npx tsc --noEmit`, `node tools/check-boundaries.mjs`, `src/party/link.test.ts`, `tests/e2e/lan_party.spec.ts` với `playwright.stage2.config.ts`).
- **partyScale** vẫn tạm dừng (`Docs/balance/HANDOFF-BALANCE-PARTY.md`).
- **Tài liệu**: đã chia thư mục (`Docs/README.md`); còn việc chuyển `MULTIPLAYER.md` vào `Docs/platform/` sau khi LAN xong (§5c).
- **Tài liệu viral**: `Docs/viral-monetization/{REVIEW-PLAN-VIRAL,FEATURES-VIRAL}.md`; câu hỏi mở chặn việc: giấy phép G1 trước khi lên kho ứng dụng, vị trí backend, ngân sách họa sĩ Giáp Vùng.
- **Chưa commit gì**; `package.json` có thêm `three`; `test-results-render3d/` chưa vào `.gitignore`.
- **Hạn mức**: model Fable bị giới hạn tuần (reset 18/11 0h giờ VN); phiên hiện chạy Sonnet 5.5.

### 5e. Cập nhật 2026-11-16 (cuối ngày): LAN và cân bằng tổ đội ĐÃ XONG
- **LAN giai đoạn 2**: chơi chung 3 người chạy được; e2e `lan_party.spec.ts` qua 3/3 lần liên tiếp (hook test `partyGather`), `lan_lobby.spec.ts` qua; kết quả và quyết định ở `Docs/platform/LAN-DECISIONS.md`. Chưa làm: chuyển quyền chủ phòng, `worldLogger` theo chỗ, đom đóm theo từng bé; cần máy thật (iOS đóng băng tab chủ phòng, Wi-Fi giật, PWA qua `http://IP`).
- **Cân bằng tổ đội (`partyScale`)**: hoàn tất bằng đo bot (`PARTY_BALANCE=1 PARTY_JSON=<file> npx vitest run src/sim/partyBalance.test.ts`; số đo ở `Docs/balance/party-measurements.json`; bảng cuối ở `Docs/platform/MULTIPLAYER.md` §A.2b và `Docs/balance/BALANCE.md` §11). Số đã chỉnh (n=2/n=3): quái ×1,3/×1,55; máu quái ×1,4/×1,8; mê cung ×1,12/×1,2; máu boss ×2,4/×3,8; sát thương boss ×1,1/×1,2; quái phụ boss 1/2; một chiêu phụ cho mỗi boss. Thời gian qua màn so với solo nằm trong khoảng −12%…+26%. Cần chơi thử với trẻ em (bot giỏi hơn trẻ khi né; số đo ±10%; hai ca bot kẹt không phải thua đội).
- **`Docs/MULTIPLAYER.md` đã chuyển** sang `Docs/platform/MULTIPLAYER.md` (mọi đường dẫn đã được thay).
- Việc kế tiếp theo ưu tiên: thử trên iPhone thật (mở lại server: §5d), quyết định engine (FEATURES-VIRAL §7), rồi Đợt 1A / hợp đồng "Nhanh" / sự kiện (FEATURES-VIRAL §3–4).
