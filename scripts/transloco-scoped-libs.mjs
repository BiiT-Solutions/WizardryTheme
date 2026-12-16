import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const config = require('../transloco.config.js');

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scopedLibs = Array.isArray(config.scopedLibs) ? config.scopedLibs : [];

function logInfo(message) {
  console.log(`[transloco-scoped-libs] ${message}`);
}

function logWarn(message) {
  console.warn(`[transloco-scoped-libs] ${message}`);
}

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function readPackageI18nConfig(packageJsonPath) {
  if (!(await fileExists(packageJsonPath))) {
    logWarn(`No se encontró ${path.relative(rootDir, packageJsonPath)}. Se usará la convención por defecto.`);
    return [];
  }

  const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
  return Array.isArray(packageJson.i18n) ? packageJson.i18n : [];
}

function normalizeLib(lib) {
  const libSource = typeof lib?.src === 'string' ? lib.src : '';
  const destinations = Array.isArray(lib?.dist) ? lib.dist : [];
  return { libSource, destinations };
}

function normalizeEntries(i18nEntries, libSource) {
  return i18nEntries.length > 0
    ? i18nEntries
    : [{ scope: path.basename(libSource), path: 'src/i18n' }];
}

function resolveEntryPaths(entry, libSource) {
  const scopeName = typeof entry?.scope === 'string' ? entry.scope : path.basename(libSource);
  const relativeSourcePath = typeof entry?.path === 'string' ? entry.path : 'src/i18n';
  return { scopeName, sourceDir: path.resolve(rootDir, libSource, relativeSourcePath) };
}

async function copyScopeToDestinations(sourceDir, scopeName, jsonFiles, destinations) {
  for (const destination of destinations) {
    const targetDir = path.resolve(rootDir, destination, scopeName);
    await fs.mkdir(targetDir, { recursive: true });

    await Promise.all(
      jsonFiles.map((fileName) =>
        fs.copyFile(path.join(sourceDir, fileName), path.join(targetDir, fileName)),
      ),
    );

    logInfo(`Scope ${scopeName}: ${jsonFiles.length} fichero(s) copiado(s) a ${path.relative(rootDir, targetDir)}`);
  }
  return jsonFiles.length * destinations.length;
}

async function copyScope(sourceDir, scopeName, destinations) {
  if (!(await fileExists(sourceDir))) {
    logWarn(`No existe el directorio ${path.relative(rootDir, sourceDir)} para el scope ${scopeName}`);
    return 0;
  }

  const files = await fs.readdir(sourceDir);
  const jsonFiles = files.filter((name) => name.endsWith('.json'));

  if (jsonFiles.length === 0) {
    logWarn(`No hay JSONs de traducción en ${path.relative(rootDir, sourceDir)} para el scope ${scopeName}`);
    return 0;
  }

  return copyScopeToDestinations(sourceDir, scopeName, jsonFiles, destinations);
}

async function copyScopedLibTranslations() {
  if (scopedLibs.length === 0) {
    logWarn('No hay librerías configuradas en transloco.config.js');
    return;
  }

  let copiedScopes = 0;
  let copiedFiles = 0;

  for (const lib of scopedLibs) {
    const { libSource, destinations } = normalizeLib(lib);
    if (!libSource || destinations.length === 0) {
      logWarn(`Configuración inválida de scopedLib: ${JSON.stringify(lib)}`);
      continue;
    }

    logInfo(`Procesando ${libSource}`);
    const packageJsonPath = path.resolve(rootDir, libSource, 'package.json');
    const i18nEntries = await readPackageI18nConfig(packageJsonPath);
    const entries = normalizeEntries(i18nEntries, libSource);

    for (const entry of entries) {
      const { scopeName, sourceDir } = resolveEntryPaths(entry, libSource);
      const filesCopied = await copyScope(sourceDir, scopeName, destinations);
      if (filesCopied > 0) {
        copiedScopes += 1;
        copiedFiles += filesCopied;
      }
    }
  }

  logInfo(`Extracción completada. Scopes copiados: ${copiedScopes}. Ficheros copiados: ${copiedFiles}.`);
}

try {
  await copyScopedLibTranslations();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
