import assets from "./projectCaseAssets.json";
import { assetPath } from "../utils/asset";

// Shared preview imagery for All Projects and the homepage recent work.
export const portfolioHoverImages = Object.fromEntries(
  Object.entries(assets).map(([slug, project]) => {
    const image = slug === "faux" ? assets.faux["4"] : project["2"];
    return [slug, {
      src: assetPath(image.variants[0].src),
      srcSet: image.variants.filter(variant => variant.width <= 1600).map(variant => `${assetPath(variant.src)} ${variant.width}w`).join(", "),
      width: image.width,
      height: image.height,
    }];
  }),
);
