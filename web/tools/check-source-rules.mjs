import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import ts from 'typescript';

const workspaceRoot = join(import.meta.dirname, '..');
const scannedFolders = ['src', 'tools', 'e2e'];
const scannedRootFiles = ['eslint.config.js', 'playwright.config.ts'];
const skippedFolders = new Set([
  'node_modules',
  'dist',
  '.angular',
  'coverage',
  'test-results',
  'playwright-report',
]);
const generatedFiles = new Set(['src/app/core/api/api-types.ts']);
const themeFile = 'src/styles/theme.css';
const scriptExtensions = new Set(['.ts', '.js', '.mjs']);

const hardcodedColorPattern =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/;
const arbitraryUtilityPattern = /(?:^|[\s"'`])[\w:/-]+-\[[^\]]+\]/;
const middleDotPattern = /\u00b7/;
const visiblePipePattern = /(?:^|\s)\|(?:\s|$)/;
const separatorMessage = 'separator not allowed, use rows, columns or labels';
const fontFamilyPattern = /font-family\s*:/;

const toPosixPath = (path) => path.split(sep).join('/');

const collectFiles = (folder) => {
  const absoluteFolder = join(workspaceRoot, folder);
  if (!safeIsDirectory(absoluteFolder)) {
    return [];
  }
  return readdirSync(absoluteFolder).flatMap((entry) => {
    if (skippedFolders.has(entry)) {
      return [];
    }
    const relativePath = toPosixPath(join(folder, entry));
    return safeIsDirectory(join(workspaceRoot, relativePath))
      ? collectFiles(relativePath)
      : [relativePath];
  });
};

const safeIsDirectory = (path) => {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
};

const fileExists = (path) => {
  try {
    return statSync(join(workspaceRoot, path)).isFile();
  } catch {
    return false;
  }
};

const lineOf = (text, position) => text.slice(0, position).split('\n').length;

const findForbiddenScriptComments = (path, text) => {
  const sourceFile = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const seenPositions = new Set();
  const problems = [];
  const inspectRanges = (ranges) => {
    for (const range of ranges ?? []) {
      if (seenPositions.has(range.pos)) {
        continue;
      }
      seenPositions.add(range.pos);
      const comment = text.slice(range.pos, range.end);
      const isDocumentationComment = comment.startsWith('/**') && comment !== '/**/';
      if (!isDocumentationComment) {
        problems.push({
          line: lineOf(text, range.pos),
          message: `comment not allowed: ${comment.split('\n')[0]}`,
        });
      }
    }
  };
  const visit = (node) => {
    inspectRanges(ts.getLeadingCommentRanges(text, node.pos));
    inspectRanges(ts.getTrailingCommentRanges(text, node.end));
    node.getChildren(sourceFile).forEach(visit);
  };
  visit(sourceFile);
  return problems;
};

const findPatternLines = (text, pattern, message) =>
  text
    .split('\n')
    .map((lineText, index) => ({ lineText, line: index + 1 }))
    .filter(({ lineText }) => pattern.test(lineText))
    .map(({ line, lineText }) => ({ line, message: `${message}: ${lineText.trim()}` }));

const findMarkupComments = (text) => findPatternLines(text, /<!--/, 'HTML comment not allowed');

const findStyleComments = (text) => findPatternLines(text, /\/\*/, 'CSS comment not allowed');

const blankOut = (text, pattern) => text.replace(pattern, (match) => match.replace(/[^\n]/g, ' '));

const visibleMarkup = (html) =>
  [/\{\{[\s\S]*?\}\}/g, /<[^>]*>/g, /@[a-z ]+\([^\n]*\{/g].reduce(blankOut, html);

const findPipesInStrings = (path, text) => {
  const sourceFile = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const problems = [];
  const visit = (node) => {
    const isText =
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddleOrTemplateTail(node);
    const isInlineTemplate =
      ts.isPropertyAssignment(node.parent ?? node) &&
      node.parent.name.getText(sourceFile) === 'template';
    if (isText && !isInlineTemplate && visiblePipePattern.test(node.text)) {
      problems.push({
        line: lineOf(text, node.getStart(sourceFile)),
        message: `${separatorMessage}: ${node.text.trim()}`,
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return problems;
};

const findSeparators = (path, text) => {
  const middleDots = findPatternLines(text, middleDotPattern, separatorMessage);
  if (extname(path) === '.html') {
    return [
      ...middleDots,
      ...findPatternLines(visibleMarkup(text), visiblePipePattern, separatorMessage),
    ];
  }
  const isShownText =
    extname(path) === '.ts' && path.startsWith('src/') && !path.endsWith('.spec.ts');
  return isShownText ? [...middleDots, ...findPipesInStrings(path, text)] : middleDots;
};

const findThemeViolations = (path, text) => {
  if (path === themeFile) {
    return [];
  }
  const extension = extname(path);
  const colorProblems =
    extension === '.css' || extension === '.html'
      ? findPatternLines(text, hardcodedColorPattern, 'color outside the theme file')
      : [];
  const fontProblems =
    extension === '.css'
      ? findPatternLines(text, fontFamilyPattern, 'font outside the theme file')
      : [];
  const isTemplateOrComponent =
    extension === '.html' || (extension === '.ts' && !path.endsWith('.spec.ts'));
  const arbitraryProblems = isTemplateOrComponent
    ? findPatternLines(
        text,
        arbitraryUtilityPattern,
        'arbitrary Tailwind value outside the theme file',
      )
    : [];
  return [...colorProblems, ...fontProblems, ...arbitraryProblems];
};

const inspectFile = (path) => {
  const text = readFileSync(join(workspaceRoot, path), 'utf8');
  const extension = extname(path);
  const commentProblems = scriptExtensions.has(extension)
    ? findForbiddenScriptComments(path, text)
    : extension === '.html'
      ? findMarkupComments(text)
      : extension === '.css'
        ? findStyleComments(text)
        : [];
  const themeProblems = path.startsWith('src/') ? findThemeViolations(path, text) : [];
  const separatorProblems = path.startsWith('tools/') ? [] : findSeparators(path, text);
  return [...commentProblems, ...themeProblems, ...separatorProblems].map(
    (problem) => `${path}:${problem.line} ${problem.message}`,
  );
};

const filesToInspect = [
  ...scannedFolders.flatMap(collectFiles),
  ...scannedRootFiles.filter(fileExists),
].filter((path) => !generatedFiles.has(path));

const problems = filesToInspect.flatMap(inspectFile);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} source rule violation(s). See web/CLAUDE.md.`);
  process.exit(1);
}

console.log(`Source rules: ${filesToInspect.length} files checked, no violations.`);
