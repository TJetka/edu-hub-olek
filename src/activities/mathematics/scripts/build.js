import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source=file=>readFileSync(resolve(root,'src',file),'utf8');
const font=readFileSync(resolve(root,'src/Nunito-bold.woff')).toString('base64');
const styles='/*\n'+source('OFL.txt')+'*/\n'+source('styles.css').replace('{{FONT_DATA}}',font);
// The runtime has two modules with no external dependencies. Inline both for file:// support.
const logic="'use strict';\n"+source('questions.js').replace(/^export /gm,'')+
  '\n'+source('app.js').replace(/^import .* from '\.\/questions\.js';$/m,'');
if (/^(?:import|export) /m.test(logic) || /<\/script>/i.test(logic)) throw Error('Sprawdź importy i znaczniki w źródłach JS.');
const html=source('layout.html').replace('{{STYLES}}',()=>styles).replace('{{LOGIC}}',()=>logic);
if (/\{\{[A-Z_]+\}\}/.test(html)) throw Error('Brakuje elementu szablonu.');
mkdirSync(resolve(root,'docs'),{recursive:true});
writeFileSync(resolve(root,'docs/index.html'),html);
writeFileSync(resolve(root,'docs/.nojekyll'),'');
console.log('Gotowe: docs/index.html');
