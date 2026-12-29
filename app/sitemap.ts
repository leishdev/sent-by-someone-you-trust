import type { MetadataRoute } from "next";
import { SITE } from "@/components/Site";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/blueprint", "/states", "/app/a/a1", "/app/b/b1", "/app/c/c1", "/app/d/d0a"].map((p) => ({ url: SITE + p })); }
