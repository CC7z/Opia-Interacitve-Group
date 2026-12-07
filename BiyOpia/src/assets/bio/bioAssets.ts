/**
 * @file bioAssets.ts
 * @description src/assets/bio/ altındaki isteğe bağlı 2.5D WebP anatomik görselleri
 * Vite tek dosya IIFE bundle içine gömerek yükleyen katman (görsel yoksa null döner
 * ve yüksek kaliteli çok katmanlı 2.5D vektör illüstrasyonları devreye girer).
 */

const rawModules = import.meta.glob('./*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

export type BioAssetKey =
  | 'sheep-closed'
  | 'sheep-cutaway'
  | 'frog-closed'
  | 'frog-cutaway'
  | 'fish-closed'
  | 'fish-cutaway'
  | 'heart-closed'
  | 'heart-cutaway'
  | 'lung-closed'
  | 'lung-cutaway'
  | 'liver-closed'
  | 'liver-cutaway'
  | 'stomach-closed'
  | 'stomach-cutaway'
  | 'kidney-closed'
  | 'kidney-cutaway'
  | 'brain-closed'
  | 'brain-cutaway'
  | 'eye-closed'
  | 'eye-cutaway';

export function getBioAssetUrl(key: BioAssetKey): string | null {
  return rawModules[`./${key}.webp`] ?? null;
}
