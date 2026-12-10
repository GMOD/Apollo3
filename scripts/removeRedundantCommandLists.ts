import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const docsDir = path.join(
  import.meta.dirname,
  '../packages/website/docs/03-multi-user/03-guides/04-cli',
)

// oclif repeats the topic title as the section heading for single-command
// topics. Docusaurus gives the second heading a suffix, so its one-item list
// points to a missing anchor. Match both oclif's raw and Prettier's output.
// The topic description may be empty or span several lines, but none of its
// lines may start a list item or a section.
const duplicateCommand =
  /^(?:# (.+)|([^\n]+)\n=+)\n(?:\n(?![-*] \[|## )[^\n]*)*\n\n([-*] \[([^\n]+)\]\(#[^\s)]+\)\n)\n## ([^\n]+)\n/

for (const name of readdirSync(docsDir)) {
  if (!name.endsWith('.md')) {
    continue
  }
  const file = path.join(docsDir, name)
  const contents = readFileSync(file, 'utf8')
  const match = duplicateCommand.exec(contents)
  if (!match) {
    continue
  }
  const [prefix, atxTitle, setextTitle, listItem, linkLabel, heading] = match
  if (
    listItem &&
    (atxTitle ?? setextTitle) === heading &&
    linkLabel === heading
  ) {
    // Splice rather than String.replace, whose replacement string would treat
    // `$` sequences in the description or headings as special patterns
    const listStart =
      prefix.length - listItem.length - `\n## ${heading}\n`.length
    writeFileSync(
      file,
      contents.slice(0, listStart) +
        contents.slice(listStart + listItem.length + 1),
    )
  }
}
