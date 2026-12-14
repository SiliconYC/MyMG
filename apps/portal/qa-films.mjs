import {strict as assert} from 'node:assert';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';

const site = process.env.MYMG_QA_URL ?? 'http://127.0.0.1:4173/MyMG/';
const out = resolve(process.env.MYMG_QA_OUTPUT ?? '../../本地测试留痕/portal/kinetics');
await mkdir(out, {recursive:true});
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--autoplay-policy=document-user-activation-required']});
const errors = [];
const films=['iris','medusa','fold','loom','vias','beat'];
try {
  // A click on the gallery already grants user activation. Open deep links
  // in fresh contexts as well, where an audio context can remain suspended.
  for (const id of films) {
    const direct = await browser.newPage({reducedMotion:'no-preference'});
    try {
      await direct.goto(new URL('#/'+id,site).href);
      await direct.waitForFunction(
        () => Number(document.querySelector('[data-testid=frame-readout]')?.textContent)>2,
        null,{timeout:10000}
      );
      console.log(id,'direct link started without user input');
    } finally {
      await direct.close();
    }
  }
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {if (m.type()==='error') errors.push(m.text())});
  const frame = async () => Number(await page.getByTestId('frame-readout').textContent());
  const seek = async f => {
    await page.getByTestId('frame-slider').evaluate((el,value) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,String(value));
      el.dispatchEvent(new Event('input',{bubbles:true}));
    }, f);
    assert.equal(await frame(),f);
  };
  // Measure display pixels, independent of PNG encoding or rounding in
  // antialiasing. Compare seeks with the same viewport and device scale.
  const distance = (a,b) => page.evaluate(async sources => {
    const pixels = await Promise.all(sources.map(async src => {
      const image = new Image();
      image.src='data:image/png;base64,'+src;
      await image.decode();
      const c=document.createElement('canvas');
      c.width=image.width;
      c.height=image.height;
      const ctx=c.getContext('2d');
      ctx.drawImage(image,0,0);
      return ctx.getImageData(0,0,c.width,c.height).data;
    }));
    let total=0;
    for(let i=0;i<pixels[0].length;i++) total+=Math.abs(pixels[0][i]-pixels[1][i]);
    return total/pixels[0].length;
  }, [a,b].map(buffer=>buffer.toString('base64')));
  await page.goto(site,{waitUntil:'networkidle'});
  const dates = await page.locator('a[data-testid^=project-]').evaluateAll(cards => cards.map(card=>({
    id:card.getAttribute('href').slice(2),
    days:[...card.querySelectorAll('[data-testid=project-dates] time')].map(t=>t.dateTime),
  })));
  assert.ok(dates.length>0);
  for(const {id,days} of dates){
    assert.equal(days.length,2,id+' missing creation/update dates');
    for(const day of days) assert.equal(new Date(day).toISOString().slice(0,10),day);
    assert.ok(days[0]<=days[1]);
  }
  console.log(dates.length,'cards show both dates');
  await page.screenshot({path:resolve(out,'library.png')});
  for (const id of films) {
    const card = page.getByTestId('project-'+id);
    await card.locator('img').evaluate(img=>img.decode());
    await card.click();
    await page.waitForFunction(()=>Number(document.querySelector('[data-testid=frame-readout]')?.textContent)>2);
    await page.getByRole('button',{name:'暂停播放'}).click();
    const frozen = await frame();
    assert.deepEqual(await page.getByTestId('project-dates').locator('time').evaluateAll(times=>times.map(t=>t.dateTime)),dates.find(d=>d.id===id).days);
    await page.waitForTimeout(250);
    assert.equal(await frame(),frozen);
    const canvas = page.locator('canvas');
    assert.equal(await canvas.evaluate(c=>Boolean(c.getContext('webgl2')) && c.width===1920 && c.height===1080),true);
    const last = Number(await page.getByTestId('frame-slider').getAttribute('max'));
    const capture = async (f,label=f) => {
      await seek(f);
      await page.waitForTimeout(300);
      return canvas.screenshot({path:resolve(out,id+'-'+label+'.png')});
    };
    const first = await capture(0);
    for (const f of [Math.floor(last*.32), Math.floor(last*.63),last]) {
      const sample = await capture(f);
      const delta=await distance(first,sample);
      console.log(id,f,delta);
      assert.ok(f===last ? delta<9 : delta>2, id+' unexpected frame change at '+f);
    }
    const repeat=await distance(first,await capture(0,'repeat'));
    console.log(id,'repeat error',repeat);
    assert.ok(repeat<.05,id+' changed after seeking back to zero');
    await page.getByRole('button',{name:'前进一帧'}).click();
    assert.equal(await frame(),1);
    await page.getByRole('button',{name:'后退一帧'}).click();
    assert.equal(await frame(),0);
    await seek(last-1);
    await page.getByTestId('play-toggle').click();
    await page.waitForFunction(()=>Number(document.querySelector('[data-testid=frame-readout]')?.textContent)<100);
    await page.getByRole('button',{name:'暂停播放'}).click();
    await page.getByRole('link',{name:'全部项目'}).click();
    console.log(id,'passed autoplay, pause, seek, keyframes, repeatability, stepping and loop');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:resolve(out,'mobile-home.png')});
  await page.getByTestId('project-iris').click();
  for(const id of ['medusa','fold','iris']){
    await page.locator('.switcher a[href="#/'+id+'"]').click();
    await page.locator('canvas').waitFor();
    await page.waitForTimeout(240);
    assert.equal(await frame(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    await page.screenshot({path:resolve(out,id+'-mobile.png')});
  }
  for(const [remake,original] of [['loom','cpu-gpu'],['vias','hbm'],['beat','pendulum-clock']]){
    await page.goto(new URL('#/'+remake,site).href);
    await page.locator('.edition-link[href="#/'+original+'"]').click();
    await page.locator('.edition-link[href="#/'+remake+'"]').waitFor();
    await page.locator('canvas').first().waitFor();
    assert.deepEqual(await page.getByTestId('project-dates').locator('time').evaluateAll(ts=>ts.map(t=>t.dateTime)),
      dates.find(d=>d.id===original).days);
    await page.locator('.edition-link[href="#/'+remake+'"]').click();
    await page.locator('.switcher a[aria-current=page][href="#/'+remake+'"]').waitFor();
    assert.equal(await frame(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    await page.screenshot({path:resolve(out,remake+'-mobile.png')});
  }
  assert.deepEqual(errors,[]);
  console.log('Mobile layout, reduced motion and switching passed');
} finally {
  await browser.close();
}
