/**
 * Pre-commit hook to format changed non-JS/TS files
 * JS/TS files ignored since ESLint provides formatting feedback for those
 */

/* eslint-disable @typescript-eslint/no-require-imports */
const spawn = require('cross-spawn')
/* eslint-enable @typescript-eslint/no-require-imports */

/**
 * Run a command. If it fails, report it and set the exit code so the commit
 * is aborted without a stack trace.
 * @param {string} command
 * @param {string[]} args
 * @returns {boolean} whether the command succeeded
 */
function run(command, args) {
  const { error, status } = spawn.sync(command, args, { stdio: 'inherit' })
  if (error || status !== 0) {
    console.error(
      `pre-commit: \`${[command, ...args].join(' ')}\` failed${error ? `: ${error.message}` : ''}`,
    )
    process.exitCode = status === null || status === 0 ? 1 : status
    return false
  }
  return true
}

function main() {
  // Get names of files that were changed
  const changedFiles = spawn
    .sync('git', ['diff', '--cached', '--name-status'])
    .stdout.toString()
    .trim()
    .split(/[\n\r]+/)
    // Ignore deleted files
    .map((line) => (line.startsWith('D\t') ? undefined : line.split('\t')[1]))
    .filter((fileName) => fileName !== undefined)

  if (
    changedFiles.some(
      (fileName) =>
        fileName.includes('apollo-cli') && !fileName.includes('test'),
    )
  ) {
    // Stop at the first failure so docs aren't generated from a stale build
    // and nothing half-generated gets staged
    const ok =
      run('yarn', ['workspace', '@apollo-annotation/cli', 'build']) &&
      run('yarn', ['workspace', '@apollo-annotation/cli', 'docs:website']) &&
      run('yarn', ['workspace', '@apollo-annotation/cli', 'oclif', 'readme'])
    if (!ok) {
      return
    }
    run('git', [
      'add',
      'packages/apollo-cli/README.md',
      'packages/website/docs/03-multi-user/03-guides/04-cli/*.md',
    ])
  }
}

main()
