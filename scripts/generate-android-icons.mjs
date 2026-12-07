import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const output = "icons";
await mkdir(output, { recursive: true });

await sharp("icons/icon.svg")
  .resize(192, 192, { fit: "contain" })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile("icons/icon-192.png");

await sharp("icons/icon.svg")
  .resize(512, 512, { fit: "contain" })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile("icons/icon-512.png");

await sharp("icons/icon-maskable.svg")
  .resize(512, 512, { fit: "contain" })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile("icons/icon-maskable-512.png");

console.log("Android PNG icons generated from the approved SVG artwork.");
