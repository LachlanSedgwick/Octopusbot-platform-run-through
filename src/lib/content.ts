import { getCollection, type CollectionEntry } from "astro:content";
import type { ImageMetadata } from "astro";

export type Video = CollectionEntry<"videos">;
export type Product = CollectionEntry<"products">;

export const productSlug = (p: Product) => p.id; // file name = URL, e.g. farm-report
export const productUrl = (id: string) => `/${id}/`;
export const videoUrl = (v: Video) => `/${v.data.product}/${v.data.slug}/`;
export const videoKey = (v: Video) => `${v.data.product}/${v.data.slug}`;

export async function products() {
  return (await getCollection("products")).sort((a, b) => a.data.order - b.data.order);
}

export async function videos(product?: string) {
  const all = await getCollection("videos", (v) => !product || v.data.product === product);
  return all.sort((a, b) =>
    a.data.product === b.data.product ? a.data.order - b.data.order : a.data.product.localeCompare(b.data.product),
  );
}

export async function glossaryTerms() {
  return (await getCollection("glossary"))
    .map((g) => ({ id: g.id, ...g.data }))
    .sort((a, b) => a.term.localeCompare(b.term, "en-AU", { sensitivity: "base" }));
}

/* Poster images live in src/assets/posters so Astro can make AVIF/WebP copies. */
const posterFiles = import.meta.glob<{ default: ImageMetadata }>("/src/assets/posters/*.{jpg,jpeg,png}", { eager: true });
export function poster(name: string): ImageMetadata {
  const hit = posterFiles[`/src/assets/posters/${name}`];
  if (!hit) throw new Error(`Poster not found: src/assets/posters/${name}`);
  return hit.default;
}

/* Total running time of a list of videos, as "12 min". */
export function totalMinutes(list: Video[]) {
  const s = list.reduce((sum, v) => {
    const [m, sec] = v.data.duration.split(":").map(Number);
    return sum + m * 60 + sec;
  }, 0);
  return `${Math.max(1, Math.round(s / 60))} min`;
}
