export interface AssetSet {
  key: string;
  group: string;
  png: Record<string, { path: string; hash: string }>;
  json: Record<string, { path: string; hash: string }>;
  frames: Record<string, number>;
}
export interface AssetManifest {
  version: string;
  appVersion: string;
  sets: AssetSet[];
  files: Record<string, string>;
}
export const sha8: (buf: Buffer) => string;
export const isTracked: (f: string) => boolean;
export function buildAssetManifest(src: { paths: string[]; read: (p: string) => Buffer; appVersion: string }): AssetManifest;
