// src/host/index.js
import { fileURLToPath } from "node:url";

// src/host/bundle.js
import { createHash } from "node:crypto";
import { accessSync, constants, lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";
var PINNED_VERSION = "0.69.0";
function platformKey(platform, arch) {
  if (platform === "linux" && arch === "x64") return "linux-x64";
  if (platform === "linux" && arch === "arm64") return "linux-arm64";
  return void 0;
}
function readManifest(packageRoot) {
  const path = join(packageRoot, "bin", "lazygit", "manifest.json");
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  if (manifest?.schemaVersion !== 1 || manifest.name !== "lazygit") {
    throw new Error("unexpected lazygit manifest");
  }
  if (typeof manifest.version !== "string" || manifest.version !== PINNED_VERSION) {
    throw new Error("unexpected lazygit manifest version");
  }
  if (manifest.assets === null || typeof manifest.assets !== "object") {
    throw new Error("lazygit manifest has no assets");
  }
  return manifest;
}
function resolveBundledBinary({
  packageRoot,
  platform = process.platform,
  arch = process.arch
}) {
  let manifest;
  try {
    manifest = readManifest(packageRoot);
  } catch (error) {
    return {
      available: false,
      platform,
      arch,
      version: null,
      reason: error?.code === "ENOENT" ? "manifest-missing" : "manifest-invalid"
    };
  }
  const version = manifest.version;
  const key = platformKey(platform, arch);
  if (key === void 0) {
    return { available: false, platform, arch, version, reason: "unsupported-platform" };
  }
  const asset = manifest.assets[key];
  if (asset === void 0 || typeof asset.sha256 !== "string" || !/^[0-9a-f]{64}$/iu.test(asset.sha256)) {
    return { available: false, platform, arch, version, reason: "not-bundled" };
  }
  const path = join(packageRoot, "bin", "lazygit", version, key, "lazygit");
  try {
    const stat = lstatSync(path);
    if (!stat.isFile() || stat.isSymbolicLink()) {
      return { available: false, platform, arch, version, reason: "not-a-file" };
    }
    accessSync(path, constants.X_OK);
  } catch {
    return { available: false, platform, arch, version, reason: "not-executable" };
  }
  let actual;
  try {
    actual = createHash("sha256").update(readFileSync(path)).digest("hex");
  } catch {
    return { available: false, platform, arch, version, reason: "unreadable" };
  }
  if (actual.toLowerCase() !== asset.sha256.toLowerCase()) {
    return { available: false, platform, arch, version, reason: "checksum-mismatch" };
  }
  return { available: true, platform, arch, version, path };
}

// src/host/fence.js
function isLoopbackHostname(value) {
  if (value === void 0) return false;
  let hostname = value.trim().toLowerCase();
  if (hostname.startsWith("[")) {
    const end = hostname.indexOf("]");
    if (end < 0) return false;
    hostname = hostname.slice(1, end);
  } else {
    hostname = hostname.split(":")[0];
  }
  return hostname === "localhost" || hostname === "::1" || hostname === "0:0:0:0:0:0:0:1" || hostname.startsWith("127.");
}
function isLoopbackAddress(value) {
  if (value === void 0) return false;
  const clean = value.replace(/^::ffff:/u, "").toLowerCase();
  return clean === "::1" || clean === "0:0:0:0:0:0:0:1" || clean.startsWith("127.");
}
function rejectionStatus(rejection) {
  if (rejection === void 0) return void 0;
  return rejection === 401 ? 401 : 403;
}
function getRequestRejection(req, { peer, connection } = {}) {
  if (peer !== void 0) return void 0;
  if (connection !== void 0 && typeof connection.requestRejection === "function") {
    try {
      return rejectionStatus(connection.requestRejection(req));
    } catch {
      return 403;
    }
  }
  if (connection !== void 0 && typeof connection.admit === "function") {
    try {
      const admission = connection.admit(req);
      if (admission !== null && typeof admission === "object" && "peer" in admission) return void 0;
      return rejectionStatus(admission?.rejection) ?? 403;
    } catch {
      return 403;
    }
  }
  const headers = req?.headers ?? {};
  if (headers["sec-fetch-site"] === "cross-site") return 403;
  if (!isLoopbackHostname(headers.host)) return 403;
  for (const value of [headers.origin, headers.referer]) {
    if (value === void 0) continue;
    try {
      if (!isLoopbackHostname(new URL(value).hostname)) return 403;
    } catch {
      return 403;
    }
  }
  if (req?.socket !== void 0 && !isLoopbackAddress(req.socket.remoteAddress)) return 403;
  return void 0;
}

// src/host/install-hint.js
import { readFileSync as readFileSync2 } from "node:fs";
function parseOsRelease(text) {
  const values = /* @__PURE__ */ new Map();
  for (const line of text.split(/\r?\n/u)) {
    const match = /^([A-Z_]+)=(.*)$/u.exec(line);
    if (match === null) continue;
    values.set(match[1], match[2].replace(/^"|"$/gu, ""));
  }
  return {
    id: (values.get("ID") ?? "").toLowerCase(),
    idLike: (values.get("ID_LIKE") ?? "").toLowerCase()
  };
}
function installHint({ platform = process.platform, osRelease } = {}) {
  if (platform !== "linux") return null;
  let release = osRelease;
  if (release === void 0) {
    try {
      release = readFileSync2("/etc/os-release", "utf8");
    } catch {
      release = null;
    }
  }
  const { id, idLike } = release === null ? { id: "", idLike: "" } : parseOsRelease(release);
  const ids = new Set([id, ...idLike.split(/\s+/u)].filter(Boolean));
  if (ids.has("arch") || ids.has("manjaro")) return "sudo pacman -S lazygit";
  if (ids.has("debian") || ids.has("ubuntu")) return "sudo apt-get install lazygit";
  if (ids.has("fedora") || ids.has("rhel") || ids.has("centos")) return "sudo dnf install lazygit";
  if (ids.has("opensuse") || ids.has("suse")) return "sudo zypper install lazygit";
  if (ids.has("alpine")) return "sudo apk add lazygit";
  return null;
}

// src/host/index.js
var INFO_PATH = "/dsh-lazygit/info";
var PACKAGE_ROOT = fileURLToPath(new URL("../", import.meta.url));
function createStatusResolver({
  packageRoot = PACKAGE_ROOT,
  platform = process.platform,
  arch = process.arch,
  hint,
  resolve = resolveBundledBinary
} = {}) {
  let cached;
  return () => {
    if (cached !== void 0) return cached;
    let binary;
    try {
      binary = resolve({ packageRoot, platform, arch });
    } catch {
      binary = { available: false, platform, arch, version: null, reason: "resolution-failed" };
    }
    cached = {
      v: 1,
      plugin: "dsh-lazygit",
      platform: binary.platform,
      arch: binary.arch,
      version: binary.version,
      bundled: binary.available,
      ...binary.available ? { path: binary.path } : {},
      ...binary.reason === void 0 ? {} : { reason: binary.reason },
      installHint: hint ?? installHint({ platform })
    };
    return cached;
  };
}
function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body));
}
function apply(ctx, options = {}) {
  const status = options.status ?? createStatusResolver();
  const register = (scope) => {
    const connection = () => {
      try {
        return typeof scope.get === "function" ? scope.get("connection") : void 0;
      } catch {
        return void 0;
      }
    };
    scope.effect(() => scope.webServer.register({
      kind: "exact",
      path: INFO_PATH,
      auth: "required",
      handler: (req, res, peer) => {
        const rejection = getRequestRejection(req, { peer, connection: connection() });
        if (rejection !== void 0) {
          sendJson(res, rejection, { error: "unauthorized" });
          return;
        }
        if (req.method !== "GET") {
          res.setHeader("allow", "GET");
          sendJson(res, 405, { error: "method-not-allowed" });
          return;
        }
        let body;
        try {
          body = status();
        } catch {
          sendJson(res, 500, { error: "status-unavailable" });
          return;
        }
        sendJson(res, 200, body);
      }
    }), "dsh-lazygit: info route");
  };
  if (typeof ctx.inject === "function") {
    ctx.inject(["webServer"], register);
  } else if (ctx.webServer !== void 0) {
    register(ctx);
  }
}
export {
  INFO_PATH,
  PACKAGE_ROOT,
  apply,
  createStatusResolver
};
