import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { CATEGORIES, SHOWREEL_FOLDER, VIDEO_EXTENSIONS, VIDEOS_ROOT } from "../src/config.js";

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(stderr || `${command} exited with ${code}`));
    });
  });
}

async function walk(dir, files = []) {
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, files);
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  try {
    await run("ffprobe", ["-version"]);
    await run("ffmpeg", ["-version"]);
  } catch {
    console.error("FFmpeg and FFprobe are required for this optional utility.");
    process.exit(1);
  }

  const folders = [...CATEGORIES.map((category) => category.folder), SHOWREEL_FOLDER];
  let processed = 0;

  for (const folder of folders) {
    const files = await walk(path.join(VIDEOS_ROOT, folder));
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (!VIDEO_EXTENSIONS.has(ext)) continue;
      if (/\.preview\.(mp4|webm)$/i.test(file)) continue;

      const basename = file.slice(0, -ext.length);
      const posterPath = `${basename}.poster.webp`;
      const jsonPath = `${basename}.json`;

      const probe = await run("ffprobe", [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height:format=duration",
        "-of",
        "json",
        file,
      ]);
      const parsed = JSON.parse(probe.stdout);
      const duration = Number(parsed.format?.duration);
      const width = Number(parsed.streams?.[0]?.width);
      const height = Number(parsed.streams?.[0]?.height);

      if (!(await exists(posterPath))) {
        await run("ffmpeg", [
          "-y",
          "-ss",
          "0.4",
          "-i",
          file,
          "-frames:v",
          "1",
          "-vf",
          "scale=1280:-2",
          posterPath,
        ]);
        console.log(`Poster created: ${path.relative(VIDEOS_ROOT, posterPath)}`);
      }

      let metadata = {};
      if (await exists(jsonPath)) {
        try {
          metadata = JSON.parse(await fs.readFile(jsonPath, "utf8"));
        } catch {
          metadata = {};
        }
      }

      const next = {
        ...metadata,
        duration: Number.isFinite(duration) ? Number(duration.toFixed(2)) : metadata.duration,
        width: Number.isFinite(width) ? width : metadata.width,
        height: Number.isFinite(height) ? height : metadata.height,
      };

      if (!(await exists(jsonPath))) {
        await fs.writeFile(jsonPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
        console.log(`Metadata written: ${path.relative(VIDEOS_ROOT, jsonPath)}`);
      } else if (!metadata.duration || !metadata.width || !metadata.height) {
        await fs.writeFile(jsonPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
        console.log(`Metadata updated: ${path.relative(VIDEOS_ROOT, jsonPath)}`);
      }

      processed += 1;
    }
  }

  console.log(`Processed ${processed} video${processed === 1 ? "" : "s"}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
