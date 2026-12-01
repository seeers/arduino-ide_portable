// @ts-check
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const config = require('./package.json').theia.frontend.config;
// The backend inherits these paths from the launcher. Always derive them
// before Electron takes its single-instance lock or loads the backend.
delete process.env.ARDUINO_IDE_PORTABLE_DIR;
if (config.buildDate && process.platform === 'win32') {
  const portableDir = path.join(path.dirname(process.execPath), 'portable');
  const { app, dialog } = require('electron');
  try {
    if (fs.statSync(portableDir, { throwIfNoEntry: false })?.isDirectory()) {
      const userData = path.join(portableDir, 'app-data');
      const configDir = path.join(portableDir, '.arduinoIDE');
      const temp = path.join(portableDir, 'tmp');
      const data = path.join(portableDir, 'Arduino15');
      const sketchbook = path.join(portableDir, 'sketchbook');
      const downloads = path.join(data, 'staging');
      const buildCache = path.join(portableDir, 'cache');
      for (const dir of [
        userData,
        configDir,
        temp,
        data,
        sketchbook,
        downloads,
        buildCache,
      ]) {
        fs.mkdirSync(dir, { recursive: true });
        fs.accessSync(dir, fs.constants.W_OK);
      }
      app.setPath('userData', userData);
      app.setPath('sessionData', userData);
      app.setAppLogsPath(path.join(portableDir, 'logs'));
      app.setPath('temp', temp);
      process.env.TMP = temp;
      process.env.TEMP = temp;
      process.env.ARDUINO_IDE_PORTABLE_DIR = portableDir;
      process.env.THEIA_CONFIG_DIR = configDir;
      process.env.ARDUINO_CONFIG_FILE = path.join(
        configDir,
        'arduino-cli.yaml'
      );
      process.env.ARDUINO_DIRECTORIES_DATA = data;
      process.env.ARDUINO_DIRECTORIES_USER = sketchbook;
      process.env.ARDUINO_DIRECTORIES_DOWNLOADS = downloads;
      process.env.ARDUINO_BUILD_CACHE_PATH = buildCache;
      // The CLI applies these legacy aliases after the current variables.
      delete process.env.ARDUINO_DATA_DIR;
      delete process.env.ARDUINO_SKETCHBOOK_DIR;
      delete process.env.ARDUINO_DOWNLOADS_DIR;
    }
  } catch (error) {
    dialog.showErrorBox(
      'Arduino IDE Portable',
      `Could not initialize the portable directory "${portableDir}".
${error}`
    );
    app.exit(1);
    return;
  }
}

// `buildDate` is only available in the bundled application.
if (config.buildDate) {
  // `plugins` folder inside IDE2. IDE2 is shipped with these VS Code extensions. Such as cortex-debug, vscode-cpp, and translations.
  process.env.THEIA_DEFAULT_PLUGINS = `local-dir:${path.resolve(
    __dirname,
    'plugins'
  )}`;
  // Load manually installed extensions from the active configuration folder.
  const portable = process.env.ARDUINO_IDE_PORTABLE_DIR;
  const configDir = portable
    ? path.join(portable, '.arduinoIDE')
    : path.join(os.homedir(), '.arduinoIDE');
  process.env.THEIA_PLUGINS = [
    portable ? undefined : process.env.THEIA_PLUGINS,
    `local-dir:${path.join(configDir, 'plugins')}`,
  ]
    .filter(Boolean)
    .join(',');
}

require('./lib/backend/electron-main');
