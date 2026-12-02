import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
page.setDefaultTimeout(10000);
const errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
const base='http://127.0.0.1:4173';
await mkdir('dist/evidence',{recursive:true});
async function shot(name){await page.screenshot({path:`dist/evidence/${name}.png`,fullPage:true});}
async function click(action){await page.locator(`[data-action="${action}"]`).click();}
async function route(name){await page.evaluate(name=>location.hash=name,name);await page.waitForTimeout(100);}
async function next(){await page.locator('#booking-form button[type=submit]').click();}
async function assertHeading(text){await page.getByRole('heading',{name:text,exact:true}).waitFor();}
async function chooseDate(){const el=page.locator('[data-date][aria-disabled="false"]').first();await el.click();return await el.getAttribute('data-date');}
async function checkReflow(label){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${label}: horizontal page overflow`);}
try{
 await page.clock.install({time:new Date('2026-12-02T04:00:00Z')});
 await page.goto(base);await shot('after-home');await checkReflow('Desktop home');
 await page.getByRole('link',{name:'Schedule an appointment',exact:true}).click();
 await click('consent-start');assert.match(await page.locator('#consent-error').innerText(),/Check both/);
 await click('skip-consent');await assertHeading('Choose your consular site');
 await next();assert.equal(await page.locator('#site').getAttribute('aria-invalid'),'true');
 await page.locator('#site').selectOption('DFA Aseana');await next();
 await assertHeading('Choose your date & time');
 await page.locator('[data-date]').first().focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('[data-date]').nth(1).evaluate(el=>el===document.activeElement),true);
 await page.locator('[data-date][aria-disabled="true"]').first().focus();await page.keyboard.press('Enter');await page.clock.runFor(60);assert.match(await page.locator('#announcer').innerText(),/No available slots/);
 const firstDate=await chooseDate();await page.locator('[data-time]').first().click();await shot('after-calendar');
 await next();await page.locator('#firstName').fill('Juan');await page.locator('#lastName').fill('Dela Cruz');await page.locator('#birthDate').fill('02/30/1995');await page.keyboard.press('Tab');await page.locator('#sex').selectOption('Male');
 assert.match(await page.locator('#birthDate-error').innerText(),/real date/);
 await next();assert.equal(await page.locator('#firstName').inputValue(),'Juan');await shot('after-errors');
 await page.locator('#noMiddle').check();await page.locator('#birthDate').fill('06/15/1995');await page.locator('#birthPlace').fill('Cebu City');await page.locator('#civilStatus').selectOption('Single');
 await click('back');assert.equal(await page.locator('[aria-pressed="true"][data-date]').getAttribute('data-date'),firstDate);await next();assert.equal(await page.locator('#firstName').inputValue(),'Juan');
 await page.locator('[data-step="0"]').click();await page.locator('#site').selectOption('DFA NCR Central');await next();assert.equal(await page.locator('[data-time]').count(),0);await chooseDate();await page.locator('[data-time]').first().click();await next();assert.equal(await page.locator('#firstName').inputValue(),'Juan');await next();
 await page.locator('#familyUnknown').check();await next();await next();
 for(const [k,v] of Object.entries({email:'juan@example.com',confirmEmail:'wrong@example.com',mobile:'09171234567',address:'12 Sample Street',province:'Metro Manila',city:'ParaÃ±aque',postalCode:'1700'}))await page.locator('#'+k).fill(v);
 await next();assert.match(await page.locator('#confirmEmail-error').innerText(),/same email/);assert.equal(await page.locator('#address').inputValue(),'12 Sample Street');
 await page.locator('#confirmEmail').fill('juan@example.com');await next();await assertHeading('Review your appointment');await page.locator('[data-edit="2"]').click();await page.locator('#firstName').fill('Juana');await page.locator('[data-step="6"]').click();assert.match(await page.locator('main').innerText(),/Juana Dela Cruz/);
 await page.locator('#reviewAgree').check();await next();await assertHeading('Practice appointment confirmed');await shot('after-confirmation');checks.push('Complete seven-step booking, required-field errors, impossible date recovery, email mismatch, retained entries, review edits, confirmation');
 await click('manage-created');await click('reschedule');await chooseDate();await page.locator('[data-time]').last().click();await next();await click('close-dialog');await next();await click('confirm-reschedule');assert.match(await page.locator('main').innerText(),/has been rescheduled/);await shot('after-manage');
 await click('cancel');await click('close-dialog');assert.match(await page.locator('.tag').innerText(),/Confirmed/);await click('cancel');await click('confirm-cancel');assert.match(await page.locator('.tag').innerText(),/Cancelled/);checks.push('Reschedule review, cancel confirmation, keep appointment, confirmed cancellation');
 await route('consent');await click('skip-consent');await assertHeading('Choose your consular site');assert.equal(await page.locator('#site').inputValue(),'');
 await page.locator('#site').selectOption('DFA Aseana');await next();await page.clock.fastForward(18*60*1000+1000);await page.getByRole('heading',{name:'Need a little more time?'}).waitFor();await click('extend-dialog');assert.match(await page.locator('#session-time').innerText(),/20:00/);
 await page.clock.fastForward(20*60*1000+1000);await page.getByRole('heading',{name:'Your practice session is paused'}).waitFor();await click('resume-session');assert.match(await page.locator('.summary').innerText(),/DFA Aseana/);checks.push('Session warning, extension, expiration pause and preserved entries');
 await page.setViewportSize({width:390,height:844});await checkReflow('Mobile calendar');await shot('mobile-calendar');await route('home');await checkReflow('Mobile home');await shot('mobile-home');
 await page.setViewportSize({width:320,height:800});await checkReflow('320px home');await route('booking');await checkReflow('320px booking');
 await page.setViewportSize({width:1440,height:1000});await route('consent');await page.locator('#adult').check();await page.locator('#consent-check').check();await click('consent-start');await route('research');await click('study-start');await page.clock.runFor(1000);await page.locator('#study-satisfaction').selectOption('4');await click('study-stop');assert.match(await page.locator('#study-status').innerText(),/1 local results/);await click('withdraw');await click('confirm-withdraw');await route('research');assert.match(await page.locator('main').innerText(),/available after/);checks.push('Voluntary consent, optional recorder, withdrawal and clearing');
 await route('manage');await click('fill-demo');await page.locator('#manage-form button[type=submit]').click();await assertHeading('Your practice appointment');await page.reload();await route('manage');await click('fill-demo');await page.locator('#manage-form button[type=submit]').click();await assertHeading('Your practice appointment');checks.push('Built-in demonstration appointment and reload behavior');
 for(const r of ['home','consent','requirements','manage','help','research']){await route(r);assert.equal(await page.locator('h1').count(),1);const missing=await page.locator('input,select').evaluateAll(els=>els.filter(el=>!el.labels?.length&&!el.getAttribute('aria-label')).map(el=>el.id));assert.deepEqual(missing,[],`${r} unlabelled controls`);}
 assert.deepEqual(errors,[]);checks.push('No JavaScript errors; page headings and input labels; responsive layout at 1440, 390 and 320 pixels');
 await writeFile('browser-results.json',JSON.stringify({date:'2026-12-02',passed:checks,browser:'Microsoft Edge / Playwright',limitations:['No full screen-reader audit','No complete WCAG conformance audit']},null,2));
 console.log(JSON.stringify({passed:checks.length,checks},null,2));
}finally{await browser.close();}

