/* Labbie v3.9.0 (draft): catalogue freshness - per-test "Verified <Mon YYYY>", a 90-day staleness flag, and a per-test
   ONE plan-level "Flag a discrepancy" flow (tick tests, tick issues, open a pre-filled Google Form). PRESENTATION ONLY: no plan, tube or
   scanner logic reads anything from here. Nothing is sent by the app: the last button is a plain link the nurse taps (opens a new tab) and
   the nurse presses Submit in the form. No patient data is ever put in it.

   ==== CONFIG (edit only the CONFIG block below) ================================================================ */
(function(root){'use strict';
/* ---- CONFIG ---- */
const CONFIG={
  /* A test is flagged amber when its verified date is MORE THAN this many days before today (the device date). */
  reviewWindowDays:90,
  /* v3.9.7 (K. Williams 2026-12-15): on hold - the 'Flag a discrepancy' button is hidden everywhere while this is false.
     Set to true to turn it back on (it then still needs the Google Form configured below). */
  FLAG_BUTTON_ENABLED:false,
  /* "Flag a discrepancy" Google Form. Until the real form exists, leave the PLACEHOLDER values: the button is then hidden.
     viewUrl = the form's public link ending in /viewform (NOT the /edit link).
     entries = the Google Forms pre-filled-link IDs (entry.<number>) of the four questions:
       tests (Checkboxes), issues (Checkboxes), appVersion (short answer), date (Date question, or short answer).
     See Google_Form_setup.md for how to get them (Form > ... menu > Get pre-filled link). */
  flagForm:{
    viewUrl:'https://docs.google.com/forms/d/e/FORM_ID_PLACEHOLDER/viewform',
    entries:{tests:'entry.TESTS_ID_PLACEHOLDER', issues:'entry.ISSUES_ID_PLACEHOLDER', appVersion:'entry.APPVERSION_ID_PLACEHOLDER', date:'entry.DATE_ID_PLACEHOLDER'}
  }
};
/* ==================================================================================================================== */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ISO=/^(\d{4})-(\d{2})-(\d{2})$/;
const pad=n=>String(n).padStart(2,'0');
/* today = the device date (local). A dev/test harness may set window.__LABBIE_TODAY='YYYY-MM-DD' to simulate another day;
   nothing in the app, URL or UI sets it. */
function today(){const o=root.__LABBIE_TODAY;if(typeof o==='string'&&ISO.test(o))return o;const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
const dayNo=iso=>{const m=ISO.exec(iso);return m?Date.UTC(+m[1],+m[2]-1,+m[3])/86400000:NaN;};
const monYear=iso=>{const m=ISO.exec(iso);return m?MON[+m[2]-1]+' '+m[1]:'';};
const uniq=a=>[...new Set(a.filter(Boolean))];

/* Real recorded check dates behind one plan test (unit). Nothing is invented:
   - LifeLabs catalogue entry  -> entry.lastChecked (collection_data.js; the date K. Williams checked that LifeLabs page)
   - stand-in card from a guide -> that guide's lastChecked
   - BCCDC eLab entry          -> eLab entry.lastChecked (elab_data.js; the date the page was printed/supplied)
   - chart-only test (no catalogue page, no eLab page) -> LifeLabs Quick Reference Chart lastChecked (tube_rules.js)
   A test's verified date is the OLDEST of its records. A test with no record is "unverified" (date null). */
function records(u){const out=[];if(!u)return out;const e=u.entry;
  if(e){if(e.standIn){const g=e.standIn;out.push({src:'guide '+g.id,date:g.lastChecked||(root.GuideData&&root.GuideData.lastChecked)||null});}
    else out.push({src:'LifeLabs entry '+e.id,date:e.lastChecked||null});}
  const EL=root.ElabData;if(EL&&EL.byDict)for(const eb of uniq((u.ids||[]).map(i=>EL.byDict[i])))out.push({src:'eLab entry '+eb.id,date:eb.lastChecked||EL.lastChecked||null});
  if(!out.length&&u.chart){const TR=root.TubeRules;out.push({src:'LifeLabs Quick Reference Chart',date:(TR&&TR.lastChecked)||null});}
  return out;}
function verifiedDate(u){const rs=records(u);if(!rs.length||rs.some(r=>!r.date||!ISO.test(r.date)))return {date:null,records:rs};
  return {date:rs.map(r=>r.date).sort()[0],records:rs};}
/* status of one test: {date, label, ageDays, stale, unverified, text} */
function status(u,now){const v=verifiedDate(u);const t=now||today();
  if(!v.date)return {date:null,label:'',ageDays:null,stale:true,unverified:true,text:'Not verified, check source',records:v.records};
  const age=dayNo(t)-dayNo(v.date);const stale=age>CONFIG.reviewWindowDays;
  return {date:v.date,label:'Verified '+monYear(v.date),ageDays:age,stale,unverified:false,
    text:stale?'Guidance not re-verified in '+CONFIG.reviewWindowDays+'+ days, check source':'',records:v.records};}

/* ---- Flag a discrepancy ---- */
/* The issue choices. The text MUST match the form's checkbox options character for character (checkbox pre-fill only ticks an exact match). */
const ISSUES=['Wrong tube or container','Wrong handling (spin, refrigerate, protect from light, etc.)','Wrong lab / should be redirected',
  'Test renamed, discontinued or replaced','Order of draw is wrong','Source link broken or out of date','Something else'];
function formConfigured(){const f=CONFIG.flagForm||{};const en=f.entries||{};
  return /^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform$/.test(f.viewUrl||'')&&!/PLACEHOLDER/i.test(f.viewUrl)
    &&['tests','issues','appVersion','date'].every(k=>/^entry\.\d+$/.test(en[k]||''));}
/* Test name sent to the form = the catalogue entry name + its catalogue id in square brackets (unique per entry), whitespace normalised, nothing else
   changed. The form's "Tests" checkbox options must be exactly these strings (Labbie_test_names_for_form.txt is generated from them). */
function formName(u){const e=u.entry&&!u.entry.standIn?u.entry:null;
  const id=e?e.id:(u.ids&&u.ids[0])||'';const nm=((e?e.name:u.name)||id).replace(/\s+/g,' ').trim();
  return nm+' ['+id+']';}
/* Pre-filled form link. Multi-select questions repeat the parameter: entry.N=a&entry.N=b. Only catalogue test names, the fixed issue
   texts, the app version and the device date are ever put in the link. units = plan test units; issues = items of ISSUES. */
function flagUrl(units,issues,version,now){if(!formConfigured())return null;const f=CONFIG.flagForm,en=f.entries;
  const names=uniq((units||[]).map(formName)),iss=(issues||[]).filter(x=>ISSUES.includes(x));
  const q=[];const add=(k,v)=>q.push(encodeURIComponent(k)+'='+encodeURIComponent(v));
  names.forEach(n=>add(en.tests,n));iss.forEach(n=>add(en.issues,n));add(en.appVersion,version||'');add(en.date,now||today());
  return f.viewUrl+'?usp=pp_url&'+q.join('&');}

root.Verification={CONFIG,ISSUES,today,status,records,verifiedDate,formConfigured,formName,flagUrl,monYear};
if(typeof module!=='undefined'&&module.exports)module.exports=root.Verification;
})(typeof window!=='undefined'?window:globalThis);
