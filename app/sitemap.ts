import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://metar.mateen.tech/", changeFrequency: "hourly", priority: 1 }];
}
