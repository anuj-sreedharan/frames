#!/usr/bin/env node

/**
 * Cloudinary Upload Script
 *
 * Usage:
 *   1. Install dependencies: npm install cloudinary glob
 *   2. Set environment variables (see below)
 *   3. Run: npx ts-node scripts/upload-to-cloudinary.ts ./path/to/images
 *
 * Environment variables (add to .env.local):
 *   CLOUDINARY_CLOUD_NAME=your-cloud-name
 *   CLOUDINARY_API_KEY=your-api-key
 *   CLOUDINARY_API_SECRET=your-api-secret
 */

import { v2 as cloudinary } from "cloudinary";
import { glob } from "glob";
import * as path from "node:path";
import * as fs from "node:fs";

// Configuration
const FOLDER = "portfolio"; // Cloudinary folder
const SUPPORTED_FORMATS = [".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov"];

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface UploadResult {
  filename: string;
  publicId: string;
  url: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

async function uploadFile(filePath: string): Promise<UploadResult> {
  const filename = path.basename(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const isVideo = [".mp4", ".mov"].includes(ext);

  console.log(`Uploading: ${filename}...`);

  const result = await cloudinary.uploader.upload(filePath, {
    folder: FOLDER,
    resource_type: isVideo ? "video" : "image",
    public_id: path.basename(filename, ext), // Use filename without extension
    overwrite: false, // Don't overwrite existing
    // Image optimizations
    ...(isVideo
      ? {}
      : {
          transformation: [
            { quality: "auto:best" },
            { fetch_format: "auto" },
          ],
        }),
  });

  return {
    filename,
    publicId: result.public_id,
    url: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

async function main() {
  const inputPath = process.argv[2];

  if (!inputPath) {
    console.error("Usage: npx ts-node scripts/upload-to-cloudinary.ts <path>");
    console.error("Example: npx ts-node scripts/upload-to-cloudinary.ts ./my-photos");
    process.exit(1);
  }

  // Validate Cloudinary config
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    console.error("Error: CLOUDINARY_CLOUD_NAME not set");
    console.error("Add to .env.local:");
    console.error("  CLOUDINARY_CLOUD_NAME=your-cloud-name");
    console.error("  CLOUDINARY_API_KEY=your-api-key");
    console.error("  CLOUDINARY_API_SECRET=your-api-secret");
    process.exit(1);
  }

  // Find all images
  const pattern = `${inputPath}/**/*{${SUPPORTED_FORMATS.join(",")}}`;
  const files = await glob(pattern, { nocase: true });

  if (files.length === 0) {
    console.error(`No images found in: ${inputPath}`);
    console.error(`Supported formats: ${SUPPORTED_FORMATS.join(", ")}`);
    process.exit(1);
  }

  console.log(`Found ${files.length} files to upload\n`);

  const results: UploadResult[] = [];
  const errors: { file: string; error: string }[] = [];

  for (const file of files) {
    try {
      const result = await uploadFile(file);
      results.push(result);
      console.log(`  ✓ ${result.filename} (${formatBytes(result.bytes)})`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      errors.push({ file, error: message });
      console.error(`  ✗ ${path.basename(file)}: ${message}`);
    }
  }

  // Summary
  console.log("\n" + "=".repeat(50));
  console.log(`Uploaded: ${results.length}/${files.length} files`);

  if (errors.length > 0) {
    console.log(`Errors: ${errors.length}`);
  }

  // Generate portfolio data
  if (results.length > 0) {
    console.log("\n📋 Add these to your portfolio-data.ts:\n");

    const portfolioEntries = results.map((r) => {
      const isVideo = ["mp4", "mov", "webm"].includes(r.format);
      return `  {
    filename: "${r.filename}",
    title: "${formatTitle(r.filename)}",
    category: "Uncategorized", // TODO: Set category
    ${isVideo ? 'type: "video",' : ""}
  },`;
    });

    console.log(portfolioEntries.join("\n"));
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTitle(filename: string): string {
  return path
    .basename(filename, path.extname(filename))
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

main().catch(console.error);
