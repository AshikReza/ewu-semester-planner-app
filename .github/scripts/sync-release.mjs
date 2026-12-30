import fs from "node:fs";

const repo = process.env.GITHUB_REPOSITORY || "AshikReza/ewu-semester-planner-app";
const token = process.env.GITHUB_TOKEN || "";

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "semplan-readme-sync",
};
if (token) {
  headers.Authorization = `Bearer ${token}`;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) return "";
  return res.text();
}

function replaceOrKeep(content, regex, replacement) {
  return regex.test(content) ? content.replace(regex, replacement) : content;
}

async function main() {
  const release = await fetchJson(`https://api.github.com/repos/${repo}/releases/latest`);
  const tag = String(release.tag_name || "").trim();
  if (!/^v?\d+\.\d+\.\d+/.test(tag)) {
    throw new Error(`Unexpected release tag: ${tag}`);
  }

  const version = tag.startsWith("v") ? tag : `v${tag}`;
  const releaseDate = String(release.published_at || new Date().toISOString()).slice(0, 10);
  const assets = Array.isArray(release.assets) ? release.assets : [];

  const apk =
    assets.find((a) => typeof a?.name === "string" && /arm64.*\.apk$/i.test(a.name)) ||
    assets.find((a) => typeof a?.name === "string" && /\.apk$/i.test(a.name));

  if (!apk?.name || !apk?.browser_download_url) {
    throw new Error(`No APK asset found on release ${version}`);
  }

  const shaAsset =
    assets.find((a) => typeof a?.name === "string" && a.name.toLowerCase() === `${apk.name.toLowerCase()}.sha256`) ||
    assets.find((a) => typeof a?.name === "string" && a.name.toLowerCase().endsWith(".sha256"));

  let sha256 = "";
  if (shaAsset?.browser_download_url) {
    const raw = await fetchText(shaAsset.browser_download_url);
    const match = raw.match(/\b([0-9a-fA-F]{64})\b/);
    if (match) sha256 = match[1].toUpperCase();
  }
  if (!sha256 && typeof release.body === "string") {
    const match = release.body.match(/\b([0-9a-fA-F]{64})\b/);
    if (match) sha256 = match[1].toUpperCase();
  }

  const sizeBytes = Number(apk.size) || 0;
  const sizeExact = sizeBytes > 0 ? `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB` : null;
  const sizeShort = sizeBytes > 0 ? `${Math.round(sizeBytes / (1024 * 1024))} MB` : null;

  // 1. Update README.md
  let readme = fs.readFileSync("README.md", "utf8");

  // Update APK & SHA-256 download URLs
  readme = replaceOrKeep(
    readme,
    /https:\/\/github\.com\/AshikReza\/ewu-semester-planner-app\/releases\/download\/v\d+\.\d+\.\d+\/[^)\s"]+\.apk(?:\.sha256)?/g,
    (url) => {
      if (url.endsWith(".sha256") && shaAsset?.browser_download_url) {
        return shaAsset.browser_download_url;
      }
      return apk.browser_download_url;
    }
  );

  // Update APK & SHA-256 filenames
  readme = replaceOrKeep(
    readme,
    /EWU-Semester-Planner-v\d+\.\d+\.\d+-[A-Za-z0-9._-]+\.apk\.sha256/g,
    shaAsset?.name || `${apk.name}.sha256`
  );
  readme = replaceOrKeep(
    readme,
    /EWU-Semester-Planner-v\d+\.\d+\.\d+-[A-Za-z0-9._-]+\.apk/g,
    apk.name
  );

  // Update version strings (`v1.x.x`)
  readme = replaceOrKeep(readme, /\bv\d+\.\d+\.\d+\b/g, version);

  // Update APK exact size (`XX.XX MB`)
  if (sizeExact) {
    readme = replaceOrKeep(readme, /\b\d+\.\d{2}\s+MB\b/g, sizeExact);
  }

  // Update release date next to Version
  readme = replaceOrKeep(
    readme,
    /(- \*\*Version:\*\* `v\d+\.\d+\.\d+` \()\d{4}-\d{2}-\d{2}(\))/,
    `$1${releaseDate}$2`
  );

  // Update 64-char SHA-256 checksum line
  if (sha256) {
    readme = replaceOrKeep(readme, /\b[0-9A-F]{64}\b/, sha256);
  }

  fs.writeFileSync("README.md", readme, "utf8");

  // 2. Update animated SVGs with version & short size
  const heroPath = "docs/assets/svg/hero-banner.svg";
  if (fs.existsSync(heroPath)) {
    let hero = fs.readFileSync(heroPath, "utf8");
    hero = replaceOrKeep(hero, /\bv\d+\.\d+\.\d+\b/g, version);
    if (sizeShort) {
      hero = replaceOrKeep(hero, /arm64 · \d+\s*MB/g, `arm64 · ${sizeShort}`);
    }
    fs.writeFileSync(heroPath, hero, "utf8");
  }

  const statsPath = "docs/assets/svg/stats-banner.svg";
  if (fs.existsSync(statsPath) && sizeExact) {
    let stats = fs.readFileSync(statsPath, "utf8");
    stats = replaceOrKeep(stats, /\b\d+\.\d{2}\s+MB\b/g, sizeExact);
    fs.writeFileSync(statsPath, stats, "utf8");
  }

  const footerPath = "docs/assets/svg/footer-wave.svg";
  if (fs.existsSync(footerPath)) {
    let footer = fs.readFileSync(footerPath, "utf8");
    footer = replaceOrKeep(footer, /\bv\d+\.\d+\.\d+\b/g, version);
    fs.writeFileSync(footerPath, footer, "utf8");
  }

  console.log(`Synced README & SVGs to ${version} (${sizeExact || "unknown size"}, ${releaseDate})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
