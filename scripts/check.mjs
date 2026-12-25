import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root=resolve('dist');
let count=0;
async function walk(path){for(const entry of await readdir(path,{withFileTypes:true})){const full=resolve(path,entry.name);if(entry.isDirectory())await walk(full);else if(entry.name.endsWith('.js')){execFileSync(process.execPath,['--check',full]);const text=await readFile(full,'utf8');for(const match of text.matchAll(/from\s+['"]([^'"]+)['"]/g)){if(match[1].startsWith('.'))assert((await stat(resolve(dirname(full),match[1]))).isFile(),`Missing import ${match[1]}`);}count++;}}}
await walk(root);
const home=await readFile(resolve(root,'index.html'),'utf8');
assert.match(home,/href="\/styles\/glass.css"/);
assert.doesNotMatch(await readFile(resolve(root,'styles/glass.css'),'utf8'),/#compare|data-scene|data-mode/);
assert((await stat(resolve(root,'assets/icons/lucide-LICENSE.txt'))).size>0);
const {siteConfig}=await import('../dist/data/siteConfig.js');const {projects}=await import('../dist/data/projects.js');
assert.equal(new Set(siteConfig.sections).size,8);assert.deepEqual(projects.slice(0,4).map(p=>p.id),['variable','minecraft','earthol','minecraft-server']);assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
const variable=projects.find(p=>p.id==='variable'),minecraft=projects.find(p=>p.id==='minecraft'),server=projects.find(p=>p.id==='minecraft-server');
assert.equal(variable.startDate,'2026-07-21');assert.equal(variable.images.length,4);
assert.equal(minecraft.startDate,'2026-06-20');assert.equal(minecraft.images.length,2);assert(minecraft.codeBackdrop);
assert.equal(minecraft.englishTitle,'Client');assert.equal(projects[2].website,'https://earthol.vip/');assert(!projects[2].startDate,'Do not invent the website date');
assert.equal(server.startDate,'2025-02');assert.equal(server.serverAddress,'mc.earthol.vip');assert.equal(server.images.length,5);
for(const project of projects)for(const image of project.images)assert((await stat(resolve(root,'.'+image.src))).size>0,`Missing project screenshot ${image.src}`);
assert.equal(siteConfig.contact.length,4);assert.equal(siteConfig.contact.find(c=>c.label==='Email').href,'mailto:L0r3Seekerx@gmail.com');
for(const asset of ['assets/images/horizon-sunrise.webp','assets/images/horizon-sunrise-mobile.webp','assets/fonts/manrope-latin.woff2','assets/favicon.svg','styles/meridian.css','styles/projects.css','assets/textures/earth-night.jpg','assets/textures/earth-atmos.jpg'])assert((await stat(resolve(root,asset))).size>0,`Missing asset ${asset}`);
const hosting=JSON.parse(await readFile('.openai/hosting.json','utf8'));assert(hosting.project_id);assert.equal(hosting.static.directory,'dist');
console.log(`PASS: ${count} JavaScript modules, imports, eight sections, ordered projects, assets, and hosting manifest.`);
await import('./motion-check.mjs');
const componentNames=['Navbar','HeroEarth','Introduction','YearInReview','Projects','Exploration','Capabilities','Contact','Footer','GlobalUniverse','Orbit','Fragments'];
const rendered=[];
for(const name of componentNames){const component=await import(`../dist/components/${name}.js`);rendered.push(component[name]());}
const publicMarkup=rendered.join('\n').replace(/<div class="language-options"[\s\S]*?<\/div>/g,'');
assert(!/\p{Script=Han}/u.test(publicMarkup),'All default content must be English');
assert(!/placeholder|content to come|details to come|phase 01|for review|preview/i.test(publicMarkup),'No review or placeholder messages in the public interface');
const year = rendered[componentNames.indexOf('YearInReview')];
assert(!siteConfig.sections.includes('year-2026') && !siteConfig.nav.some(n=>n.id==='year-2026'));
assert.equal((publicMarkup.match(/href="#year-2026"/g)||[]).length,1);
assert.match(rendered[componentNames.indexOf('HeroEarth')],/href="#year-2026"/);
const {snapshots}=await import('../dist/components/Fragments.js');
assert.equal(snapshots.length,2);
for(const photo of snapshots)assert((await stat(resolve(root,'.'+photo.src))).size>0);
assert.match(year, /id="year-2026"/);
assert.equal((year.match(/class="year-photo"/g)||[]).length,4);
assert.deepEqual([...year.matchAll(/datetime="([^"]+)"/g)].map(m=>m[1]),['2026-06-20','2026-07-21','2026-10-19','2026-11-04']);
for (const section of siteConfig.sections) assert(publicMarkup.includes(`id="${section}"`));
console.log('PASS: English default interface, 2026 highlights, section anchors and no preview scaffolding.');

const {everydayApps,favoriteGames}=await import('../dist/data/orbit.js');assert.equal(everydayApps.length,19);assert.equal(favoriteGames.length,5);for(const asset of [...everydayApps.map(a=>a.icon),...favoriteGames.map(g=>g.image)])assert((await stat(resolve(root,'.'+asset))).size>0,`Missing Orbit asset ${asset}`);
assert(!/data-(?:friend-code|reveal-code)/.test(rendered.join('')),'Friend code stays hidden');console.log('PASS: 19 app icons, five official game images, permanent friend-code privacy.');

const i18n=await import('../dist/i18n.js');assert.equal(i18n.getLanguage(),'en');i18n.setLanguage('zh');assert.equal(i18n.t('Hidden'),'隐藏');assert.equal(i18n.t('and more.'),'等。');assert.match(i18n.t(variable.description),/^《变量/);i18n.setLanguage('en');assert.equal(i18n.t('Hidden'),'Hidden');console.log('PASS: English default, Chinese project text, and language switching.');

assert(favoriteGames.every(g=>g.description.length>40),'Each game has a short introduction');const orbitMarkup=rendered[componentNames.indexOf('Orbit')];assert.equal((orbitMarkup.match(/class="game-panel"/g)||[]).length,5);console.log('PASS: five game panels with individual introductions.');
assert.match(orbitMarkup,/^<section id="orbit"/);assert(!orbitMarkup.includes('<main'));assert.equal(siteConfig.nav.find(n=>n.id==='orbit').href,undefined);assert(!/^<section[^>]*\shidden(?:\s|>)/.test(orbitMarkup));
const {quotes,nextQuoteIndex}=await import('../dist/data/quotes.js');assert.equal(quotes.length,6);assert.equal(new Set(quotes.map(q=>q.id)).size,quotes.length);
for(const q of quotes){assert(q.text&&q.zh&&q.authorZh);assert.equal(new URL(q.source).protocol,'https:');}
for(let current=-1;current<quotes.length;current++)for(const value of [0,.1,.5,.99,1]){const next=nextQuoteIndex(current,quotes.length,()=>value);assert(next>=0&&next<quotes.length);assert.notEqual(next,current);}
assert.equal(nextQuoteIndex(0,1),0);console.log('PASS: inline Orbit, sourced bilingual quotes, and refresh without immediate repetition.');
