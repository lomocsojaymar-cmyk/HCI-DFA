export const STEPS=['Site','Date & time','Personal','Family','Application','Contact','Review'];
export const SITES={
  'DFA Aseana':{region:'Metro Manila',address:'Aseana Business Park, Parañaque City'},
  'DFA NCR Central':{region:'Metro Manila',address:'Robinsons Galleria, Quezon City'},
  'DFA Cebu':{region:'Visayas',address:'Pacific Mall, Mandaue City'},
  'DFA Davao':{region:'Mindanao',address:'SM City Davao, Davao City'}
};
export const emptyForm=()=>({region:'Metro Manila',site:'',date:'',time:'',firstName:'',middleName:'',noMiddle:false,lastName:'',birthDate:'',sex:'',birthPlace:'',civilStatus:'',fatherName:'',motherName:'',familyUnknown:false,applicationType:'New application',citizenship:'By birth',mobile:'',email:'',confirmEmail:'',address:'',province:'',city:'',postalCode:'',reviewAgree:false});
export function isoDate(year,month,day){return `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;}
export function manilaToday(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
export function availableDate(iso,today=manilaToday()) {const d=new Date(iso+'T12:00:00');return iso>today && ![0,6].includes(d.getDay()) && d.getDate()%5!==0;}
export function timesFor(iso){return Number(iso.slice(-2))%3===0?['09:00 AM','10:00 AM','01:00 PM']:['09:00 AM','10:00 AM','11:00 AM','01:00 PM','02:00 PM','03:00 PM'];}
export function prettyDate(iso){return iso?new Date(iso+'T12:00:00').toLocaleDateString('en-PH',{weekday:'short',month:'long',day:'numeric',year:'numeric'}):'Not selected';}
export function validateField(key,value,form){
 const v=String(value??'').trim();
 const required={site:'Select a consular site, such as DFA Aseana.',date:'Choose an available appointment date.',time:'Choose an appointment time.',firstName:'Enter a given name, for example Juan.',lastName:'Enter a last name, for example Dela Cruz.',sex:'Select the sex shown on your supporting document.',birthPlace:'Enter a place of birth, for example Cebu City.',civilStatus:'Select a civil status.',applicationType:'Select an application type.',citizenship:'Select how citizenship was acquired.',address:'Enter a sample street address, for example 12 Sample Street.',province:'Enter a province or region, for example Metro Manila.',city:'Enter a city or municipality, for example Parañaque.'};
 if(required[key]&&!v)return required[key];
 if(key==='middleName'&&!form.noMiddle&&!v)return 'Enter a middle name, or select “I have no middle name.”';
 if(['fatherName','motherName'].includes(key)&&!form.familyUnknown&&!v)return `Enter the ${key==='fatherName'?'father’s':'mother’s'} full name, or select “Information unavailable.”`;
 if(key==='birthDate'){
  if(!/^\d{2}\/\d{2}\/\d{4}$/.test(v))return 'Use MM/DD/YYYY, for example 06/15/1995.';
  const [m,d,y]=v.split('/').map(Number),dt=new Date(y,m-1,d);
  if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==d||y<1900||isoDate(y,m-1,d)>manilaToday())return 'Enter a real date from 01/01/1900 through today, for example 06/15/1995.';
 }
 if(key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return 'Enter a valid email format, for example juan@example.com.';
 if(key==='confirmEmail'&&(!v||v.toLowerCase()!==form.email.trim().toLowerCase()))return 'Enter the same email address as the Email address field.';
 if(key==='mobile'&&!/^(09\d{9}|\+639\d{9})$/.test(v.replace(/[\s-]/g,'')))return 'Use 11 digits starting with 09, for example 09171234567, or +639171234567.';
 if(key==='postalCode'&&!/^\d{4}$/.test(v))return 'Enter a four-digit postal code, for example 1700.';
 if(key==='reviewAgree'&&!value)return 'Confirm that you reviewed the sample details before continuing.';
 return '';
}
export const stepFields=[['site'],['date','time'],['firstName','middleName','lastName','birthDate','sex','birthPlace','civilStatus'],['fatherName','motherName'],['applicationType','citizenship'],['email','confirmEmail','mobile','address','province','city','postalCode'],['reviewAgree']];
export function validateStep(step,form){return Object.fromEntries(stepFields[step].map(k=>[k,validateField(k,form[k],form)]).filter(([,v])=>v));}
export function setSite(form,site){if(form.site!==site){form.site=site;form.date='';form.time='';}return form;}
export function setDate(form,date){if(form.date!==date){form.date=date;form.time='';}return form;}
export function escapeHTML(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
