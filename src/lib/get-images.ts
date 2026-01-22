import fs from "node:fs";
import path from "node:path";

export type ImageFile = {
  id: string;
  src: string;
  filename: string;
  category: string;
  title: string;
  width: number;
  height: number;
  aspectRatio: number;
};

// Supported image extensions
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"];

/**
 * Read image dimensions from file header (fast, no full decode)
 * Supports JPEG, PNG, GIF, WebP
 */
function getImageDimensions(
  filePath: string,
): { width: number; height: number } | null {
  try {
    const buffer = Buffer.alloc(30);
    const fd = fs.openSync(filePath, "r");
    fs.readSync(fd, buffer, 0, 30, 0);
    fs.closeSync(fd);

    // PNG: starts with 89 50 4E 47
    if (buffer[0] === 0x89 && buffer[1] === 0x50) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }

    // GIF: starts with GIF87a or GIF89a
    if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
      return {
        width: buffer.readUInt16LE(6),
        height: buffer.readUInt16LE(8),
      };
    }

    // JPEG: starts with FF D8
    if (buffer[0] === 0xff && buffer[1] === 0xd8) {
      return getJpegDimensions(filePath);
    }

    // WebP: starts with RIFF....WEBP
    if (
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46
    ) {
      return getWebpDimensions(filePath);
    }

    // Default fallback
    return { width: 800, height: 600 };
  } catch {
    return { width: 800, height: 600 };
  }
}

/**
 * Parse JPEG dimensions from SOF markers
 */
function getJpegDimensions(
  filePath: string,
): { width: number; height: number } | null {
  try {
    const buffer = fs.readFileSync(filePath);
    let offset = 2;

    while (offset < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset++;
        continue;
      }

      const marker = buffer[offset + 1];

      // SOF markers (Start of Frame)
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc
      ) {
        return {
          height: buffer.readUInt16BE(offset + 5),
          width: buffer.readUInt16BE(offset + 7),
        };
      }

      // Skip to next marker
      const length = buffer.readUInt16BE(offset + 2);
      offset += 2 + length;
    }

    return { width: 800, height: 600 };
  } catch {
    return { width: 800, height: 600 };
  }
}

/**
 * Parse WebP dimensions
 */
function getWebpDimensions(
  filePath: string,
): { width: number; height: number } | null {
  try {
    const buffer = Buffer.alloc(30);
    const fd = fs.openSync(filePath, "r");
    fs.readSync(fd, buffer, 0, 30, 0);
    fs.closeSync(fd);

    // VP8 format
    if (buffer[12] === 0x56 && buffer[13] === 0x50 && buffer[14] === 0x38) {
      // VP8L (lossless)
      if (buffer[15] === 0x4c) {
        const bits = buffer.readUInt32LE(21);
        return {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1,
        };
      }
      // VP8 (lossy)
      if (buffer[15] === 0x20) {
        return {
          width: buffer.readUInt16LE(26) & 0x3fff,
          height: buffer.readUInt16LE(28) & 0x3fff,
        };
      }
    }

    return { width: 800, height: 600 };
  } catch {
    return { width: 800, height: 600 };
  }
}

/**
 * Scans the public/images directory and returns all images with dimensions
 * Supports nested folders for categories
 *
 * Structure:
 * public/images/
 *   landscape/
 *     mountain.jpg
 *     ocean.jpg
 *   portrait/
 *     person.jpg
 *   uncategorized.jpg
 */
export function getImagesFromFolder(imagesDir = "public/images"): ImageFile[] {
  const absolutePath = path.join(process.cwd(), imagesDir);

  // Check if directory exists
  if (!fs.existsSync(absolutePath)) {
    console.warn(`Images directory not found: ${absolutePath}`);
    return [];
  }

  const images: ImageFile[] = [];
  let idCounter = 1;

  function scanDirectory(dir: string, category = "Uncategorized") {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        // Use folder name as category
        const folderCategory = formatCategoryName(entry.name);
        scanDirectory(fullPath, folderCategory);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();

        if (IMAGE_EXTENSIONS.includes(ext)) {
          // Get image dimensions
          const dimensions = getImageDimensions(fullPath) || {
            width: 800,
            height: 600,
          };

          // Build the public URL path
          const relativePath = path.relative(
            path.join(process.cwd(), "public"),
            fullPath,
          );
          const src = `/${relativePath.replace(/\\/g, "/")}`;

          images.push({
            id: String(idCounter++),
            src,
            filename: entry.name,
            category,
            title: formatTitle(entry.name),
            width: dimensions.width,
            height: dimensions.height,
            aspectRatio: dimensions.width / dimensions.height,
          });
        }
      }
    }
  }

  scanDirectory(absolutePath);

  return images;
}

/**
 * Format folder name to category (kebab-case to Title Case)
 */
function formatCategoryName(folderName: string): string {
  return folderName
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Generate a random artistic title for images
 */
const TITLE_PREFIXES = [
  "Untitled",
  "Study",
  "Composition",
  "Moment",
  "Fragment",
  "Reflection",
  "Impression",
  "Vision",
  "Reverie",
  "Stillness",
  "Passage",
  "Interlude",
  "Whisper",
  "Echo",
  "Drift",
];

const TITLE_SUFFIXES = [
  "in Light",
  "in Shadow",
  "at Dusk",
  "at Dawn",
  "in Motion",
  "in Silence",
  "Observed",
  "Remembered",
  "Imagined",
  "Discovered",
];

// Simple seeded random for consistent titles per filename
function seededRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return () => {
    hash = (hash * 1103515245 + 12345) & 0x7fffffff;
    return hash / 0x7fffffff;
  };
}

function formatTitle(filename: string): string {
  const random = seededRandom(filename);
  const style = Math.floor(random() * 3);

  if (style === 0) {
    // "Untitled #47"
    const prefix = TITLE_PREFIXES[Math.floor(random() * TITLE_PREFIXES.length)];
    const number = Math.floor(random() * 99) + 1;
    return `${prefix} #${number}`;
  } else if (style === 1) {
    // "Study in Light"
    const prefix = TITLE_PREFIXES[Math.floor(random() * TITLE_PREFIXES.length)];
    const suffix = TITLE_SUFFIXES[Math.floor(random() * TITLE_SUFFIXES.length)];
    return `${prefix} ${suffix}`;
  } else {
    // "Composition XII"
    const prefix = TITLE_PREFIXES[Math.floor(random() * TITLE_PREFIXES.length)];
    const numerals = [
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
      "XI",
      "XII",
    ];
    const numeral = numerals[Math.floor(random() * numerals.length)];
    return `${prefix} ${numeral}`;
  }
}

/**
 * Get unique categories from images
 */
export function getCategories(images: ImageFile[]): string[] {
  const categories = new Set(images.map((img) => img.category));
  return Array.from(categories).sort();
}

/**
 * Filter images by category
 */
export function filterByCategory(
  images: ImageFile[],
  category: string | null,
): ImageFile[] {
  if (!category || category === "All") {
    return images;
  }
  return images.filter((img) => img.category === category);
}
