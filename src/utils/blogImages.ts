import { webpImageUrl } from "./asset";

// Keep original uploads in the CMS; request appropriately sized delivery copies.
// GIFs retain animation and SVGs remain vectors. Other hosts are left untouched.
export function blogImageProps(url: string, hero = false) {
  let cloudinary = false;
  try {
    const parsed = new URL(url);
    cloudinary = parsed.hostname === "res.cloudinary.com" && parsed.pathname.includes("/image/upload/");
  } catch { /* Local URLs and invalid media are not transformed. */ }
  if (!cloudinary || /\.(?:gif|svg)(?:[?#]|$)/i.test(url)) return { src: url };

  const widths = hero ? [640, 960, 1280, 1920, 2400] : [480, 800, 1200, 1600];
  return {
    src: webpImageUrl(url, hero ? 1920 : 800),
    srcSet: widths.map(width => `${webpImageUrl(url, width)} ${width}w`).join(", "),
    sizes: hero ? "100vw" : "(max-width: 640px) calc(100vw - 2rem), 45vw",
  };
}
