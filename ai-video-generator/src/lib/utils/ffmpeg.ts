/**
 * Server-side FFmpeg helpers using the SYSTEM ffmpeg binary.
 * Requires ffmpeg installed on the machine (brew install ffmpeg).
 */

import ffmpeg from "fluent-ffmpeg";
import { writeFile, mkdir, readFile, unlink } from "fs/promises";
import { existsSync } from "fs";
import { execSync } from "child_process";
import path from "path";
import os from "os";
import crypto from "crypto";

function findFfmpegBinary(): string {
  const commonPaths = [
    "/opt/homebrew/bin/ffmpeg",
    "/usr/local/bin/ffmpeg",
    "/usr/bin/ffmpeg",
  ];

  for (const p of commonPaths) {
    if (existsSync(p)) return p;
  }

  try {
    const result = execSync("which ffmpeg", { encoding: "utf8" }).trim();
    if (result) return result;
  } catch {
    // ignore
  }

  throw new Error("FFmpeg binary not found. Install with: brew install ffmpeg");
}

try {
  const binaryPath = findFfmpegBinary();
  ffmpeg.setFfmpegPath(binaryPath);
  console.log("✅ FFmpeg found at:", binaryPath);
} catch (err) {
  console.error("⚠️ FFmpeg setup failed:", err);
}

async function downloadToTemp(url: string, ext: string): Promise<string> {
  const tempDir = path.join(os.tmpdir(), "ai-video-gen");
  if (!existsSync(tempDir)) {
    await mkdir(tempDir, { recursive: true });
  }
  const filename = crypto.randomBytes(8).toString("hex") + "." + ext;
  const filepath = path.join(tempDir, filename);

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to download " + url);
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(filepath, buffer);

  return filepath;
}

function getDuration(filepath: string): Promise<number> {
  return new Promise(function (resolve, reject) {
    ffmpeg.ffprobe(filepath, function (err, metadata) {
      if (err) return reject(err);
      const dur = metadata.format.duration;
      resolve(typeof dur === "number" ? dur : 0);
    });
  });
}

export async function combineVideoAndAudio(
  videoUrl: string,
  audioUrl: string
): Promise<string> {
  console.log("🎬 Downloading video and audio for assembly...");

  const [videoPath, audioPath] = await Promise.all([
    downloadToTemp(videoUrl, "mp4"),
    downloadToTemp(audioUrl, "mp3"),
  ]);

  console.log("📏 Measuring durations...");
  const audioDuration = await getDuration(audioPath);
  console.log("Audio duration: " + audioDuration.toFixed(1) + "s");

  const outputDir = path.join(os.tmpdir(), "ai-video-gen");
  const outputFilename = crypto.randomBytes(8).toString("hex") + "-final.mp4";
  const outputPath = path.join(outputDir, outputFilename);

  return new Promise(function (resolve, reject) {
    console.log("🔨 Combining video (looped) + audio with FFmpeg...");

    ffmpeg()
      .input(videoPath)
      .inputOptions(["-stream_loop -1"])
      .input(audioPath)
      .outputOptions([
        "-c:v libx264",
        "-preset ultrafast",
        "-crf 23",
        "-c:a aac",
        "-b:a 192k",
        "-map 0:v:0",
        "-map 1:a:0",
        "-shortest",
        "-pix_fmt yuv420p",
      ])
      .on("start", function () {
        console.log("FFmpeg started");
      })
      .on("progress", function (progress) {
        if (progress.percent) {
          console.log("Processing: " + progress.percent.toFixed(0) + "%");
        }
      })
      .on("end", function () {
        console.log("✅ Music video assembled: " + outputPath);
        unlink(videoPath).catch(function () {});
        unlink(audioPath).catch(function () {});
        resolve(outputPath);
      })
      .on("error", function (err) {
        console.error("FFmpeg error:", err.message);
        unlink(videoPath).catch(function () {});
        unlink(audioPath).catch(function () {});
        reject(err);
      })
      .save(outputPath);
  });
}

export async function combineImageAndAudio(
  imageUrl: string,
  audioUrl: string
): Promise<string> {
  console.log("🎬 Downloading image and audio for assembly...");

  const [imagePath, audioPath] = await Promise.all([
    downloadToTemp(imageUrl, "webp"),
    downloadToTemp(audioUrl, "mp3"),
  ]);

  const outputDir = path.join(os.tmpdir(), "ai-video-gen");
  const outputFilename = crypto.randomBytes(8).toString("hex") + "-final.mp4";
  const outputPath = path.join(outputDir, outputFilename);

  return new Promise(function (resolve, reject) {
    console.log("🔨 Combining still image + audio with FFmpeg...");

    ffmpeg()
      .input(imagePath)
      .inputOptions(["-loop 1"])
      .input(audioPath)
      .outputOptions([
        "-c:v libx264",
        "-preset ultrafast",
        "-tune stillimage",
        "-c:a aac",
        "-b:a 192k",
        "-pix_fmt yuv420p",
        "-shortest",
        "-vf scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
      ])
      .on("end", function () {
        console.log("✅ Image+audio video assembled: " + outputPath);
        unlink(imagePath).catch(function () {});
        unlink(audioPath).catch(function () {});
        resolve(outputPath);
      })
      .on("error", function (err) {
        console.error("FFmpeg error:", err.message);
        unlink(imagePath).catch(function () {});
        unlink(audioPath).catch(function () {});
        reject(err);
      })
      .save(outputPath);
  });
}

export async function readFileBytes(filepath: string): Promise<Buffer> {
  return readFile(filepath);
}
