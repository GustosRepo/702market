import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

const config = JSON.parse(readFileSync('codewerx.web.json', 'utf8'));
const origin = 'http://127.0.0.1:4187';
const findings = new Set();
const links = new Set();
const records = new Set();
function record(key) {
  records.add(key);
  const rule = config.privacy.decisions[key];
  if (!rule?.purpose || rule.policy !== 'necessary') findings.add('Review before consent: ' + key);
}
const deps = JSON.parse(readFileSync('package.json', 'utf8')).dependencies;
for (const name of Object.keys(deps)) {
  if (/analytics|sentry|supabase|tracker|pixel|stripe/i.test(name)) {
    records.add('package:' + name);
    if (!config.privacy.decisions['package:' + name]?.purpose) findings.add('Review package: ' + name);
  }
}
try {
  await fetch(origin, {redirect:'manual'});
  throw Error('QA port already occupied');
} catch (e) { if (e.cause?.code !== 'ECONNREFUSED') throw e; }
const server = spawn('npm', ['run','start:qa'], { detached:true, stdio:'inherit',
  env:{ PATH:process.env.PATH, HOME:process.env.HOME, CI:'true', NEXT_TELEMETRY_DISABLED:'1' } });
let browser;
try {
  for (let i=0; i<120; i++) {
    if (server.exitCode !== null) throw Error('QA server stopped');
    try {
      const res = await fetch(origin, {redirect:'manual',signal:AbortSignal.timeout(3000)});
      await res.body?.cancel();
      if (res.ok) break;
    } catch { /* waiting for startup */ }
    await wait(250);
  }
  browser = await chromium.launch();
  for (const width of [390,1440]) for (const path of config.pages) {
    const ctx = await browser.newContext({ viewport:{width,height:900}, serviceWorkers:'block' });
    try {
      await ctx.routeWebSocket('**/*', ws => ws.close());
      await ctx.route('**/*', route => {
        const req = route.request(), url = new URL(req.url());
        if (url.origin !== origin) record('host:' + url.hostname);
        return url.origin === origin && ['GET','HEAD'].includes(req.method()) ? route.continue() : route.abort();
      });
      const page = await ctx.newPage();
      const response = await page.goto(origin+path);
      if (response?.status() !== 200 || page.url() !== origin+path) findings.add('Unexpected response: '+path);
      await page.locator('h1').first().waitFor({timeout:5000}).catch(error => {
        if (error.name !== 'TimeoutError') throw error;
        findings.add(path+' '+width+' missing visible h1');
      });
      const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      for (const v of result.violations) for (const node of v.nodes) {
        findings.add([path,width,v.id,node.target.join(' '),node.failureSummary].join(' '));
      }
      if (await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth+1)) findings.add(path+' overflow '+width);
      for (const c of await ctx.cookies()) record('cookie:'+c.name);
      for (const key of await page.evaluate(()=>[...Object.keys(localStorage).map(k=>'local:'+k),...Object.keys(sessionStorage).map(k=>'session:'+k)])) record(key);
      for (const href of await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.href))) {
        const u = new URL(href,origin);
        if (u.origin===origin && !u.search && !/^\/(api|admin|logout|auth|signout)(\/|$)/i.test(u.pathname)) links.add(u.pathname);
      }
    } finally { await ctx.close(); }
  }
  for (const path of links) {
    const res = await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
    await res.body?.cancel();
    if (!res.ok) findings.add(path+' HTTP '+res.status);
  }
  if (findings.size) process.exitCode=1;
} finally {
  try { process.kill(-server.pid,'SIGTERM'); } catch (e) { if (e.code!=='ESRCH') throw e; }
  await browser?.close();
  const report = {findings:[...findings], inventory:[...records],links:links.size};
  writeFileSync('codewerx-results.json',JSON.stringify(report,null,2));
  console.log(report);
}
