import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyForm,validateField,validateStep,setDate,setSite,availableDate,escapeHTML} from '../dist/logic.js';
test('dates reject impossible dates and incorrect formats but accept leap days',()=>{
 const f=emptyForm();
 assert.equal(validateField('birthDate','02/29/2000',f),'');
 for(const d of ['02/29/2001','04/31/2001','2001-02-03','13/01/1995','01/01/1899','01/01/2999'])assert.notEqual(validateField('birthDate',d,f),'');
});
test('explicit no-middle-name choice permits a blank without discarding entered names',()=>{
 const f={...emptyForm(),middleName:'Santos',firstName:'Juan'};
 assert.notEqual(validateField('middleName','',f),'');f.noMiddle=true;
 assert.equal(validateField('middleName','',f),'');assert.equal(f.middleName,'Santos');
});
test('changing site or date invalidates dependent choices and preserves applicant entries',()=>{
 const f={...emptyForm(),site:'DFA Aseana',date:'2026-12-03',time:'09:00 AM',firstName:'Juan',email:'juan@example.com'};
 setSite(f,'DFA Aseana');assert.equal(f.time,'09:00 AM');
 setSite(f,'DFA Cebu');assert.equal(f.date,'');assert.equal(f.time,'');assert.equal(f.firstName,'Juan');
 f.date='2026-12-03';f.time='09:00 AM';setDate(f,'2026-12-04');assert.equal(f.time,'');assert.equal(f.email,'juan@example.com');
});
test('form errors identify only invalid values without mutating valid input',()=>{
 const f={...emptyForm(),email:'juan@example.com',confirmEmail:'wrong@example.com',mobile:'09171234567',address:'12 Sample Street',province:'Metro Manila',city:'Parañaque',postalCode:'1700'};
 const before=JSON.stringify(f);assert.deepEqual(Object.keys(validateStep(5,f)),['confirmEmail']);assert.equal(JSON.stringify(f),before);
});
test('schedule excludes past dates and unavailable dates',()=>{
 assert.equal(availableDate('2026-12-01','2026-12-02'),false);
 assert.equal(availableDate('2026-12-02','2026-12-02'),false);
 assert.equal(availableDate('2026-12-03','2026-12-02'),true);
 assert.equal(availableDate('2026-12-05','2026-12-02'),false);
 assert.equal(availableDate('2026-12-06','2026-12-02'),false);
});
test('user strings are escaped before rendering',()=>assert.equal(escapeHTML('<img src=x onerror="bad">'), '&lt;img src=x onerror=&quot;bad&quot;&gt;'));
