import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source=file=>readFileSync(resolve(root,'src',file),'utf8');
const font=readFileSync(resolve(root,'src/Nunito-bold.woff')).toString('base64');
const styles='/*\n'+source('OFL.txt')+'*/\n'+source('styles.css').replace('{{FONT_DATA}}',font)+
  '\n'+source('pancakes.css')+'\n'+source('cup.css');
// Inline the local modules in dependency order for file:// support.
const logic="'use strict';\n"+['questions.js','pancakes.js','cafe.js','cup.js','arena.js','app.js'].map(file=>
  source(file).replace(/^export /gm,'').replace(/^import .* from '\.\/(questions|pancakes|cafe|cup|arena)\.js';$/gm,'')
).join('\n');
if (/^(?:import|export) /m.test(logic) || /<\/script>/i.test(logic)) throw Error('Sprawdź importy i znaczniki w źródłach JS.');
const html=source('layout.html').replace('{{STYLES}}',()=>styles).replace('{{LOGIC}}',()=>logic)
  .replace('{{CAFE_ART}}',()=>source('pancakes.svg')).replace('{{CUP_ART}}',()=>source('cup.svg'));
if (/\{\{[A-Z_]+\}\}/.test(html)) throw Error('Brakuje elementu szablonu.');
mkdirSync(resolve(root,'docs'),{recursive:true});
writeFileSync(resolve(root,'docs/index.html'),html);
writeFileSync(resolve(root,'docs/.nojekyll'),'');
console.log('Gotowe: docs/index.html');
