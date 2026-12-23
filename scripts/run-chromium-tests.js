const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');
const allureResults = path.join(projectRoot, 'allure-results');
const allureReport = path.join(projectRoot, 'allure-report');
const playwrightCli = path.join(projectRoot, 'node_modules', '@playwright', 'test', 'cli.js');
const allureCli = path.join(projectRoot, 'node_modules', 'allure-commandline', 'bin', 'allure');
const environment = {
  ...process.env,
  PATH: `${path.dirname(process.execPath)}${path.delimiter}${process.env.PATH ?? ''}`,
};

fs.rmSync(allureResults, { recursive: true, force: true });

function run(cliPath, args) {
  const result = spawnSync(process.execPath, [cliPath, ...args], {
    cwd: projectRoot,
    env: environment,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`Failed to run ${path.basename(cliPath)}: ${result.error.message}`);
    return 1;
  }

  return result.status ?? 1;
}

const testExitCode = run(playwrightCli, [
  'test',
  'tests/saucedemo-checkout',
  '--project=chromium',
]);
const reportExitCode = run(allureCli, [
  'generate',
  allureResults,
  '--clean',
  '-o',
  allureReport,
]);

if (reportExitCode !== 0) {
  console.error(`Allure report generation failed with exit code ${reportExitCode}.`);
  process.exitCode = reportExitCode;
} else {
  console.log('Allure HTML report generated at allure-report/index.html');
  process.exitCode = testExitCode;
}
