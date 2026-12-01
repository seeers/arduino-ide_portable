import { isAbsolute, relative, resolve, sep } from 'node:path';

// Store paths inside the portable directory relative to it, so they can be
// reopened when Windows assigns a different drive letter.
export function toPortablePath(file: string): string {
  const root = process.env.ARDUINO_IDE_PORTABLE_DIR;
  if (!root) {
    return file;
  }
  const location = relative(root, file);
  if (
    !location ||
    isAbsolute(location) ||
    location === '..' ||
    location.startsWith(`..${sep}`)
  ) {
    return file;
  }
  return location;
}

export function resolvePortablePath(file: string): string {
  const root = process.env.ARDUINO_IDE_PORTABLE_DIR;
  return root && !isAbsolute(file) ? resolve(root, file) : file;
}
