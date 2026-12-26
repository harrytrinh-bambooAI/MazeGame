/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL relay Internet (vd. wss://mca-relay.fly.dev/lan), đặt lúc build; vắng = chỉ còn LAN như 0.4.0. */
  readonly VITE_RELAY_URL?: string;
  readonly VITE_ACCOUNT_BASE?: string;
  /** LAN-HIDE-01: "1" = bật lại chơi LAN (chỉ bản test / dev; bản người chơi không đặt). */
  readonly VITE_LAN?: string;
}
