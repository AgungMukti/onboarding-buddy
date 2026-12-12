import fs from 'fs';
import path from 'path';

export function getDocsText(): string {
  const docsDir = path.join(process.cwd(), 'docs');
  const files = fs.readdirSync(docsDir)
    .filter((f) => f.endsWith('.md'))
    .sort();

  return files
    .map((file) => {
      const content = fs.readFileSync(path.join(docsDir, file), 'utf-8');
      return `### ${file}\n\n${content}`;
    })
    .join('\n\n---\n\n');
}
