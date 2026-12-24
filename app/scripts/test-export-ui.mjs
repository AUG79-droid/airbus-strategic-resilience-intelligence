import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const baseUrl = process.env.EXPORT_URL ?? 'http://127.0.0.1:4174';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const pdfDirectory = path.join(root, 'output', 'pdf');
const jsonDirectory = path.join(root, 'output', 'json');
await mkdir(pdfDirectory, { recursive: true });
await mkdir(jsonDirectory, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true, args: ['--disable-extensions', '--no-first-run'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
page.on('console', (message) => { if (message.type() === 'error' && !message.text().includes('Failed to load resource: the server responded with a status of 404')) errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(`${baseUrl}/?case=ecodesign&lang=en#/translate`, { waitUntil: 'networkidle' });
const choices=page.locator('.cy-choices select');
await choices.nth(0).selectOption('option-b');
await choices.nth(1).selectOption('programmeManager');
await page.locator('.cy-work-files summary').click();
const [jsonDownload] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',{name:'Download a copy of my case'}).click()]);
const jsonPath = path.join(jsonDirectory, 'case-studio-qa.json');
await jsonDownload.saveAs(jsonPath);
const data=JSON.parse(await readFile(jsonPath,'utf8'));
if(data.envelopeVersion!==2||!data.caseData.hypothetical||data.caseData.options.length!==3||!data.caseData.evidence.length)
  throw Error('Case JSON is missing its three options or fictional evidence');
const [mdDownload] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Markdown report'}).click()]);
const mdPath=path.join(jsonDirectory,'case-studio-qa.md');
await mdDownload.saveAs(mdPath);
const md=await readFile(mdPath,'utf8');
if(!md.includes('not Airbus approved')||!md.includes('not validated benefits'))throw Error('Markdown report missing limitations');
await page.getByRole('button', { name: 'ES', exact: true }).click();
await page.getByRole('heading', { name: /Traducir: valor para cada audiencia/ }).waitFor();
const [studioDownload] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('button', { name: 'Informe PDF' }).click()
]);
const studioPdfPath=path.join(pdfDirectory,'case-studio-unicode-qa.pdf');
await studioDownload.saveAs(studioPdfPath);
const studioBytes=await readFile(studioPdfPath);
if(studioBytes.subarray(0,5).toString()!=='%PDF-'||studioBytes.length<8_000)
  throw new Error('Case Studio Unicode PDF is missing or invalid.');
const { PDFDocument, PDFDict, PDFName }=await import('pdf-lib');
const studioDoc=await PDFDocument.load(studioBytes);
const unicodeMap=studioDoc.context.enumerateIndirectObjects().some(([,o])=>
  o instanceof PDFDict&&o.has(PDFName.of('ToUnicode')));
if(studioDoc.getPageCount()<1||!unicodeMap)
  throw new Error('Case Studio PDF is missing embedded Unicode font mapping.');
if (errors.length) throw new Error(`Browser errors:\n${errors.join('\n')}`);
await browser.close();
console.log(JSON.stringify({ baseUrl, checks: ['JSON retains three options and fictional evidence', 'Markdown report preserves approval and benefit limitations', 'Export controls localise to Spanish', 'Case Studio PDF embeds licensed Unicode font with a ToUnicode mapping'], jsonPath, mdPath, studioPdfPath, studioPdfBytes: studioBytes.length }, null, 2));
