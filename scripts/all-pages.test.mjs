import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve('dist/client');
const files = readdirSync(root, { recursive: true }).filter(file => /(^|\/)index\.html$|^404\.html$/.test(file));
const pages = new Map(files.map(file => ['/' + file.replace(/(^|\/)index\.html$/, ''), readFileSync(join(root, file), 'utf8')]));
const get = (html, attr) => html.match(new RegExp('(?:^|\\s)' + attr + '="([^"]*)"'))?.[1];
const strip = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const validate = (fn) => {
  const issues = [];
  for (const [path, html] of pages) fn(path,html,message=>issues.push(path+' '+message));
  assert.equal(issues.length,0,issues.length+' issues\n'+issues.slice(0,12).join('\n'));
};
test('every marketing page has its own title, page heading, description, preview and usable destinations', () => {
  assert.ok(pages.size >= 170 && pages.has('/') && pages.has('/404.html') && pages.has('/pricing'));
  const titles = new Set();
  validate((path,html,problem) => {
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    if (!title || titles.has(title)) problem('missing or duplicate title');
    titles.add(title);
    if ((html.match(/<h1\b/g)||[]).length !== 1) problem('expected one h1');
    if (!html.match(/<meta name="description" content="[^"]+"/)) problem('missing page description');
    if (!html.includes('href="#main-content"') || !html.includes('id="main-content"')) problem('no skip target');
    if (!html.includes('id="cookie-options"')) problem('no way to revisit cookie settings');
    const og=html.match(/<meta property="og:image" content="https:\/\/kaldon.io(\/images\/og\/[^"]+\.png)"/)?.[1];
    if (!og || !existsSync(join(root,og))) problem('missing social preview');
    for (const img of html.match(/<img\b[^>]*>/g)||[]) {
      if (get(img,'alt')===undefined) problem('image without alt text');
      const src=get(img,'src');
      if (src?.startsWith('/')&&!existsSync(join(root,src.split('?')[0]))) problem('missing image '+src);
    }
    for(const match of html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)) JSON.parse(match[1]);
    if (path!=='/404.html' && !html.includes('application/ld+json')) problem('missing structured data');
  });
});
test('every internal page link resolves, including in the article archive',()=>{
  validate((path,html,problem)=>{
    for(const tag of html.match(/<a\s[^>]*>/g)||[]){
      const href=get(tag,'href');
      if (!href || /^javascript:/i.test(href)) {problem('missing link destination');continue;}
      const url=new URL(href,'https://kaldon.io'+path);
      if(url.origin!=='https://kaldon.io')continue;
      const target=url.pathname.replace(/\/$/,'')||'/';
      if(!pages.has(target)&&!existsSync(join(root,target)))problem('unknown page '+target);
      if(url.hash && pages.has(target)&&!pages.get(target).includes('id="'+decodeURIComponent(url.hash.slice(1))+'"')) problem('missing section '+target+url.hash);
    }
  });
});
test('marketing pages do not reintroduce retired Kaldon offers or unverified badges',()=>{
  validate((path,html,problem)=>{
    const copy=strip(html);
    const old=copy.match(/Kaldon Growth\b|Kaldon (?:Pro|Scale) (?:at|is|for) \$[1-9]\d\d|(?:your|a) free Kaldon trial|start (?:your|a) free trial (?:of|with) Kaldon|ship client products in hours|8–20 weeks of work|Kaldon offers 2 free analyses/i);
    if(old)problem(old[0]);
    if (!path.startsWith('/blog/')&&/\$149\/mo|\$299\/mo|\$499\/mo|Most Popular|AggregateOffer/.test(html))problem('retired plan or badge');
  });
});
