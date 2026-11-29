import os from "node:os";
import path from "node:path";

export const APP_DIR_NAME = "gigcraft-for-fiverr";
export const DATA_DIR_ENV_VAR = "GIGCRAFT_DATA_DIR";

/**
 * Resolves the global user-profile data directory for gigcraft-for-fiverr.
 * Precedence:
 *   1. GIGCRAFT_DATA_DIR environment variable (explicit override)
 *   2. Windows: %APPDATA%\gigcraft-for-fiverr (fallback ~/AppData/Roaming/gigcraft-for-fiverr)
 *   3. macOS:   ~/Library/Application Support/gigcraft-for-fiverr
 *   4. Linux/Other: $XDG_CONFIG_HOME/gigcraft-for-fiverr (fallback ~/.config/gigcraft-for-fiverr)
 */
export function resolveDataDir(
  env: NodeJS.ProcessEnv = process.env,
  platform: NodeJS.Platform = process.platform,
  homeDir: string = os.homedir(),
): string {
  const override = env[DATA_DIR_ENV_VAR]?.trim();
  if (override) {
    return path.resolve(override);
  }

  if (platform === "win32") {
    const appData = env.APPDATA?.trim() || path.join(homeDir, "AppData", "Roaming");
    return path.join(appData, APP_DIR_NAME);
  }

  if (platform === "darwin") {
    return path.join(homeDir, "Library", "Application Support", APP_DIR_NAME);
  }

  const xdgConfig = env.XDG_CONFIG_HOME?.trim() || path.join(homeDir, ".config");
  return path.join(xdgConfig, APP_DIR_NAME);
}

export function resolveStoreFilePath(dataDir: string = resolveDataDir()): string {
  return path.join(dataDir, "store.json");
}
