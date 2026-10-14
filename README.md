# Maze Hero

Game nhập vai hành động 2D cho trẻ em, chạy trên trình duyệt (máy tính và tablet).

**Công nghệ:** [Phaser 3](https://phaser.io) + TypeScript + Vite

## Chạy game

```bash
npm install
npm run dev      # mở http://localhost:5173 (cùng mạng LAN thì tablet mở được qua IP máy)
npm run build    # build ra thư mục dist/ để deploy (static hosting bất kỳ)
```

## Điều khiển

| | Bàn phím | Cảm ứng |
|---|---|---|
| Di chuyển | Mũi tên / WASD | Kéo ở nửa trái màn hình |
| Đánh | Space / J | Nút kiếm góc phải dưới |
| Tắt/bật tiếng | M | |

## Cấu trúc

```
src/
  main.ts              cấu hình Phaser, danh sách scene
  config.ts            thông số cân bằng game (máu, tốc độ, sát thương…)
  levels/level1.ts     bản đồ dạng chữ (W tường, P người chơi, S slime, C xu)
  scenes/
    BootScene.ts       tải/tạo hình ảnh
    MenuScene.ts       màn hình bắt đầu
    GameScene.ts       gameplay chính
    UIScene.ts         HUD (tim, xu, số slime) chạy song song
    GameOverScene.ts   thắng / thua
  entities/            Player, Slime
  systems/             Controls (bàn phím + cảm ứng), Sfx (âm thanh WebAudio)
  ui/Button.ts         nút bấm dùng chung
public/assets/         bỏ ảnh/âm thanh thật vào đây
```

## Thêm nội dung

- **Màn mới:** tạo file trong `src/levels/` theo mẫu `level1.ts`.
- **Ảnh thật thay cho hình vẽ tạm:** bỏ file vào `public/assets/`, gọi `this.load.image('player', 'assets/player.png')`
  trong `BootScene.preload()` và xoá dòng `makeTexture('player', …)` tương ứng.
- **Debug:** khi chạy `npm run dev`, gõ `game` trong console trình duyệt; đặt `arcade.debug: true` trong `main.ts` để xem hitbox.
