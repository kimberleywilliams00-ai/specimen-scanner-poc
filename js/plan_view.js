/* ui2 (draft, not deployed): Collection plan view - PRESENTATION ONLY.
   Every rule, tube decision and piece of text still comes from js/summary.js (unchanged logic: resolve / ruleStates / plan and the
   full legacy renderer). This file renders the legacy summary into a detached element, builds a short glanceable plan from the same
   plan objects, and MOVES every legacy block into a collapsed 'Details & sources' expander next to the item it belongs to.
   Nothing is dropped: tools/ui2_lost_check (node/ui2_check.js) compares every legacy text node with the new page.
   Short labels below (test short names, tube colour names, plain-language prep/handling phrases) are display wording only. */
(function(root){
'use strict';
const CS=root.CollectionSummary;const H=CS.helpers;
function el(tag,attrs,...kids){const e=document.createElement(tag);for(const k in attrs||{}){if(k==='class')e.className=attrs[k];else if(k==='text')e.textContent=attrs[k];else e.setAttribute(k,attrs[k]);}
  for(const k of kids)if(k!=null&&k!==false)e.appendChild(typeof k==='string'?document.createTextNode(k):k);return e;}
const uniq=a=>[...new Set(a.filter(Boolean))];

/* display short names (entry id first, then dictionary id); the full LifeLabs name is in Details */
const ENTRY_SHORT={creatinine:'Creatinine',electrolytes_na_k:'Lytes (Na, K)',electrolytes_cl_co2:'Cl, CO2',free_t4:'Free T4',hemoglobin_a1c:'A1c',
  hep_a_ab_igg_igm:'Hep A immune',hep_a_ab_igm:'Hep A IgM',hep_b_carrier:'Chronic hepatitis' /* turn 44: requisition panel name (Chronic viral hepatitis undefined etiology) */,hep_b_core_ab:'Anti-HBc',hep_b_screen:'Hep B screen',
  hep_b_surface_ag:'HBsAg',hep_b_surface_ab:'Anti-HBs',hepatitis_acute:'Acute hepatitis',hepatitis_c:'Hep C antibody',hiv_serology:'HIV serology',lipid_profile_full:'Lipids',
  ptt:'PTT',hcv_rna_quant:'HCV RNA',hiv_viral_load:'HIV viral load',syphilis_screen:'Syphilis',tsh:'TSH',urine_micro_if_indicated:'Urinalysis',cs_vag_chronic:'Vaginal C&S',
  c_diff:'C. difficile',infectious_diarrhea_panel:'Diarrhea panel (stool)',nt_probnp:'NT-proBNP',pth:'PTH',cd4_sph:'CD4',heme_interp:'Smear review',afp:'AFP',ck:'CK',psa:'PSA',hfe_confirm:'HFE',urine_pregnancy:'Urine pregnancy',fit_ll:'FIT',urea:'Urea',sodium:'Sodium',potassium:'Potassium',magnesium:'Magnesium',iron:'Iron',prothrombin_time:'INR',phosphorus:'Phosphorus',glucose:'Glucose',calcium:'Calcium',albumin:'Albumin',valproic_acid:'Valproic acid',hcv_genotype_ll:'HCV genotype',bilirubin_total:'Bilirubin',bilirubin_direct:'Direct bilirubin',bilirubin_indirect:'Indirect bilirubin',ferritin:'Ferritin',vitamin_b12:'B12',ast:'AST',alt:'ALT',ggt:'GGT',alp:'ALP',acr_urine:'Urine ACR',ct_gc_urine:'Chlamydia/GC urine',cs_urine:'Urine culture',cs_urine_if_indicated:'Urine culture if indicated',urine_macroscopic:'Urinalysis (dipstick)',urine_microscopic:'Urine microscopic',ct_gc_trich_self_vag:'CT/GC/Trich self-swab',osmolality_urine:'Urine osmolality',sodium_urine:'Urine sodium',potassium_urine:'Urine potassium',protein_urine:'Urine protein',uric_acid_urine:'Urine uric acid',medical_drug_panel_urine:'Medical drug panel (urine)'};
const DICT_SHORT={cbc_diff:'CBC + diff',cbc:'CBC',alt_ast_ggt:'ALT, AST, GGT',hcv_rna_quant:'HCV RNA',hcv_genotype:'HCV genotype',hiv_vl:'HIV viral load',
  inr:'INR',d_dimer:'D-dimer',ptt:'PTT',esr:'ESR',crp:'CRP',ferritin:'Ferritin',b12:'B12',a1c:'A1c',lipids:'Lipids',acr:'Urine ACR',
  glucose_fasting:'Fasting glucose',insulin_fasting:'Fasting insulin',insulin_random:'Random insulin',insulin_2h_pc:'Insulin 2h pc', // v3.9.16: distinct insulin names (were all 'Insulin' after dropping '(...)')glucose_random:'Glucose',drug_valproic:'Valproic acid',ct_ng_urine:'Chlamydia/GC urine',hbv_dna:'HBV DNA',
  hbeag:'HBeAg',hbsag:'HBsAg',hcv_screen:'Hep C antibody',syphilis:'Syphilis',hiv_serology:'HIV serology',fibrinogen:'Fibrinogen',
  ct_ng_rectal:'Chlamydia/GC rectal',ct_ng_throat:'Chlamydia/GC throat',ct_ng_vaginal:'Chlamydia/GC vaginal',ct_ng_cervix:'Chlamydia/GC cervix',
  ct_ng_urethra:'Chlamydia/GC urethra',urine_trich:'Trichomonas urine',trich:'Trichomonas (site not stated)',trich_cervix:'Trichomonas cervix',trich_vaginal:'Trichomonas vaginal',trich_urethra:'Trichomonas urethra',ct_gc_trich_self:'Chlamydia/GC + Trichomonas (self-collected)',ct_ng_nosite:'Chlamydia/GC (site not stated)',culture_urine:'Urine culture',urine_macro_culture:'Urinalysis + culture',
  gc_culture_cervix:'GC culture cervix',gc_culture_urethra:'GC culture urethra',gc_culture_throat:'GC culture throat',gc_culture_rectum:'GC culture rectal',gc_culture_other:'GC culture (other site)'};
const VIA_SHORT={urine_trich:'Trichomonas'}; // ui2: test done on another test's specimen (source says shared)
function shortName(u){if(u.forCompanion)return u.forCompanion.reqName; /* turn 14 */if(u.entry&&u.entry.id==='hematology_panel')return u.ids.includes('cbc_diff')?'CBC + diff':'CBC';
  if(u.ids.includes('urine_macro_culture')&&!(u.entry&&ENTRY_SHORT[u.entry.id]))return DICT_SHORT.urine_macro_culture;
  if(u.entry){const via=u.ids.filter(i=>(u.entry.dictIdsVia||{})[i]);
    if(u.entry.perDictId||via.length===u.ids.length)return DICT_SHORT[u.ids[0]]||u.name;
    if(via.length)return (ENTRY_SHORT[u.entry.id]||u.name)+' + '+via.map(i=>VIA_SHORT[i]||DICT_SHORT[i]).join(' + ');}
  return (u.entry&&ENTRY_SHORT[u.entry.id])||DICT_SHORT[u.ids[0]]||u.name.replace(/\s*\(.*\)\s*$/,'');}
const COLOUR={gold:'Gold SST',lav:'Lavender EDTA',lblue:'Light blue citrate',red:'Red top',green:'Green heparin',grey:'Grey fluoride',yellow:'ACD A Yellow'};
/* ui2 (2026-10-11): container illustrations - Kimberley Williams' original artwork (img/containers/, see README). Shown ONLY where the
   container in the data clearly matches the drawing (tube type + colour + volume; kit name for swabs); otherwise no picture. */
const IMG_DIR='img/containers/';
const TUBE_IMG={'gold|5':['sst_gold_5ml','Gold SST 5 mL tube'],'gold|3.5':['sst_gold_3_5ml','Gold SST 3.5 mL tube'],'lav|6':['edta_lavender_6ml','Lavender EDTA 6 mL tube'],
  'lav|4':['edta_lavender_4ml','Lavender EDTA 4 mL tube'],'lblue|2.7':['citrate_light_blue_2_7ml','Light blue citrate 2.7 mL tube'],'red|6':['red_top_serum_6ml','Red top serum 6 mL tube'],'yellow|8.5':['acd_a_yellow_8_5ml','ACD-A yellow 8.5 mL tube']};
function thumbOf(t,nb){
  if(!nb){if(t.sstSize&&t.sstSize.ml==null)return null; /* t207 */const m=H.nominalMl(t.label)||(t.group&&t.group.tube.sizeMl);const k=t.css+'|'+(m?(+m).toString():'');return TUBE_IMG[k]||null;}
  if(t.kitRule&&t.kitRule.img)return [t.kitRule.img,t.kitRule.alt||'COPAN green-top eSwab']; // t228d: per-rule alt (BV & yeast: COPAN blue-top Amies swab)
  { const LRr=(typeof root.LocalRules&&root.LocalRules)||{rules:[]};const ho=LRr.rules.find(r=>r.kind==='handOut'&&(t.members||[]).some(m=>m.unit.entry&&r.entries.includes(m.unit.entry.id)));if(ho)return [ho.img,ho.alt]; } // turn 19: FIT Eiken (local practice)
  const kit=t.eb&&!t.eb.local?t.eb.sp.kit:'';const c=(t.label||'');
  if(/Multitest/.test(kit)||(!t.eb&&/Aptima Multitest/i.test(c)))return ['aptima_multitest_swab','Aptima Multitest swab kit'];
  if(/Unisex/.test(kit))return ['aptima_unisex_swab','Aptima Unisex swab kit'];
  /* v3.9.5 (K. Williams 2026-12-14): per-site picture named in the entry (collect.imgBy[scanner id] = [image, alt]) - Trichomonas swab sites. A merged CT/GC card keeps its kit picture (above). */
  for(const m of t.members||[]){const ib=m.c&&m.c.imgBy;const k=ib&&m.unit.ids.map(i=>ib[i]).find(Boolean);if(k)return k;}
  if(/Copan Fecal/i.test(c))return ['copan_fecalswab_orange_cap','Copan FecalSwab container']; // LifeLabs 'Swab (Copan Fecal)'
  // draft t285 (K. Williams asked; sources: LifeLabs Doc#31971 "BCCA Copan Flocked Swab for HPV testing."; BC Cancer Cervix Self-Screening Kit Nov 2024 red-cap dry tube). Not published.
  if(/CERVIX SELF-SCREENING/i.test(c))return ['copan_floqswab_red_cap_dry','BCCA Copan FLOQSwab (red cap, dry)'];
  /* t305/t306 (K. Williams 2026-10-27): bacterial C&S cards use existing COPAN blue-top Amies drawing (same asset as BV/yeast kitRule).
     Practice: Copan Gel Amies (blue top) for bacterial cultures (nose, wound, throat / Doc#31971 culturette).
     LifeLabs nose/wound pages say "Culturette - Copan Liquid Amies Single Plastic" — clarification pending LifeLabs.
     Mini Culturettes photo left unused. NOT HPV FLOQ, Aptima, or GC eSwab (kitRule). BV/yeast still via kitRule above. */
  /* v3.9.5 (K. Williams 2026-12-14): C&S Vaginal - Chronic, page container "Swab (Copan with Amies)" (BCCDC genital guide: "Copan Liquid Amies vaginal swab") - same blue-top Amies picture. */
  { const BACT_CS=new Set(['cs_nose_wound','wound_superficial','wound_deep','culture_throat','cs_vag_chronic']);
    if((t.members||[]).some(m=>BACT_CS.has(m.unit.entry&&m.unit.entry.id)||(m.unit.ids||[]).some(i=>BACT_CS.has(i))))
      return ['copan_blue_cap_swab_medium','COPAN blue-top Amies swab']; }
  if(/urine/i.test(c)||(t.eb&&t.eb.local&&/urine/i.test(t.eb.local.container||'')))return ['urine_container_orange_cap','Urine container'];
  return null;}
/* turn 56 (K. Williams): every blood tube shows the same body width as the 4 mL lavender EDTA (34 of 200 px art -> 14.1 px at 83 px tall).
   Box height per image = 83 * 34 / body px (measured alpha body width), so narrower art is drawn taller, never stretched. Non-tubes stay 83. */
const TUBE_H={sst_gold_5ml:97,edta_lavender_6ml:97,red_top_serum_6ml:97,acd_a_yellow_8_5ml:101};
/* t298 (K. Williams 2026-10-27): swab illustrations ~30% larger (52×83 → 68×108). Blood tubes, urine cup, FIT stay at turn-55/56 size. */
const SWAB_IMG={aptima_multitest_swab:1,aptima_unisex_swab:1,copan_fecalswab_orange_cap:1,copan_floqswab_red_cap_dry:1,eswab_green_cap:1,copan_blue_cap_swab_medium:1};
const SWAB_W=88,SWAB_H=140; // t308: 68*1.3 ≈ 88, 108*1.3 ≈ 140
function thumb(t,nb){const m=thumbOf(t,nb);if(!m)return null;const swab=!!SWAB_IMG[m[0]];const h=swab?SWAB_H:(TUBE_H[m[0]]||83);const w=swab?SWAB_W:52;const im=el('img',{class:'tc-thumb'+(swab?' swab':''),src:IMG_DIR+m[0]+'.webp',alt:m[1],width:String(w),height:String(h),loading:'lazy',decoding:'async'});if(TUBE_H[m[0]]||swab)im.dataset.th=String(h);return im;}
const EDGE={gold:'#d4a017',lav:'#8e6bbf',lblue:'#5aa9e6',red:'#c62828',green:'#2e7d32',grey:'#8a8f98',yellow:'#e0b400'}; // turn 36: card left edge
function edgeColour(t,nb){if(!nb&&EDGE[t.css])return EDGE[t.css];const l=(t.label||'')+' '+((t.c&&t.c.container)||'');return /urine/i.test(l)?'#e8a33a':/fecal|stool/i.test(l)?'#e8742a':/swab/i.test(l)?'#d0453a':'#9aa0a8';}
function chip(css){return el('span',{class:'tchip '+(css||'none'),'aria-hidden':'true'});}
function sizeText(t){if(t.sstSize&&t.sstSize.ml==null)return ''; /* t207: no page size -> none shown */const m=H.nominalMl(t.label)||(t.group&&t.group.tube.sizeMl);return m?(+m).toString().replace(/\.0+$/,'')+' mL':'';}
function nonBloodName(o){const c=(o.label||'').toLowerCase();
  if((o.members||[]).some(m=>m.unit.entry&&m.unit.entry.standIn))return o.kitRule?o.kitRule.short:o.label; /* t228c: the source page's own container name; t228d: local kit rule (BV & yeast COPAN swab) wins */
  if(o.eb&&!o.eb.local){const k=o.eb.sp.kit;return (/Multitest/.test(k)?'Multitest swab':/Unisex/.test(k)?'Unisex swab':/Urine/.test(k)?'Aptima urine kit':k)+' ('+o.eb.sp.label+')';} /* ui2: BCCDC eLab kit */
  if(/urine/.test(c))return 'Urine cup'+(o.pairNo?' #'+o.pairNo+(o.pairNo===1?' - first catch':' - midstream'):'')+(/preservative/.test(c)&&!o.cupOnly?' + boric acid tube':'');if(o.kitRule)return o.kitRule.short; /* turn 11: local kit rule (GC culture eSwab) */
  if(/swab/.test(c)&&/amies/.test(c))return 'Amies swab'+(/red cap/i.test(JSON.stringify((o.members||[]).map(m=>[m.c&&m.c.notes,m.unit.entry&&m.unit.entry.preTestPrep])))?' (red cap)':''); /* GC CULTURE / C&S VAGINA INITIAL pages: 'Red cap(ped)'; t228: wound/nose pages name no cap colour */
  if(/swab/.test(c))return 'Swab'+(/copan|aptima/i.test(o.label)?' ('+o.label.replace(/^.*\((.*)\).*$/,'$1')+')':'');return o.label;}
/* plain temperature words (display only; the exact lab wording is in Details) */
function tempWord(t){const s=(t||'').toLowerCase();if(!s)return '';const r=/refrigerat|2-8/.test(s),rt=/room/.test(s),f=/froz/.test(s);
  if(r&&rt)return 'fridge or room temp';if(r)return 'refrigerate';if(rt)return 'room temp';if(f)return 'freeze';return t;}
function clotWord(c){if(c.clotText){const m=H.clotMin(c.clotText);return m?(m%60===0?(m/60)+' h':m+' min'):'';}return c.clotMinutes?c.clotMinutes+' min':'';}
/* ONE handling line per tube: clot/spin from the plan's tube settings, temperature from the lab entries */
function handling(t){const c=t.c||{};const out=[];let cls='';
  if(t.handling&&t.handling.centrifuge===false)return {text:'',cls:'',bccdc:true}; // turn 34: BCCDC serology SST
  if(!t.handling&&c.centrifuge===false&&c.destGroup==='PHL'&&/sst/i.test(t.label||c.container||'')){const r=((root.LocalRules||{}).rules||[]).find(r=>r.id==='bccdc_serology_one_sst');if(r){t.handling=r.handling;return {text:'',cls:'',bccdc:true};}} // turn 44: BCCDC half of Hepatitis Acute/Chronic - same BCCDC serology SST lines
  if(c.centrifuge===true){const cw=clotWord(c);if(cw)out.push('Clot '+cw);out.push('spin'+(c.spinMinutes?' '+c.spinMinutes+' min':''));}
  // turn 33 (K. Williams): community never spins EDTA tubes and never opens tubes - no 'Do not spin' / 'do not open' on the cards (page wording stays in Details)
  else if(t.spinMixed||t.partialSpin){out.push('Spin: check Details');cls='check';}
  else if(t.elabSpinConflict){out.push('Spin: check first');cls='check';} // ui2: LifeLabs spin+separate vs BCCDC eLab whole blood
  const cupQ=!!t.cupRule;if(cupQ)out.push(t.cupRule.temp.toLowerCase()); /* turn 34: no '(local practice)' suffix */ // ui2: local practice - urine cups always refrigerated
  const temps=t.hTemp||cupQ?[]:t.local?uniq((t.members||[]).flatMap(m=>(m.slots||[]).map(x=>x.temp))):uniq([c.temp]);
  if(t.hTemp)out.push('room temp (2–30 °C)'); // ui2: BCCDC eLab storage
  const tw=uniq(temps.map(tempWord));if(tw.length)out.push(tw.join(' / '));
  if((t.elabPref||[]).some(p=>p.eb.noFreeze))out.push('do not freeze');
  if((t.members||[]).some(m=>(m.slots||[m.c]).some(x=>x&&(x.notes||[]).some(n=>/protected from direct sunlight/i.test(n)))))out.push('protect from light'); // LifeLabs bilirubin pages
  if(!out.length)return {text:(t.chartOnly||[]).length?'Handling not in app yet - see Details':'',cls:'check'};
  const s=out.join(', ');return {text:s.charAt(0).toUpperCase()+s.slice(1),cls};}
/* ui2 (2026-10-11): Other samples - kit, short steps, time limit (verbatim text from js/guide_data.js; source in Details) */
/* v3.9.5 (K. Williams 2026-12-14): per-site verbatim notes (collect.cardNotesBy[scanner id]; Trichomonas Doc#57718 comments) and source document links
   (collect.cardDocs) for every member - a merged CT/GC + Trichomonas swab or cup shows the Trichomonas notes and link too. */
function cardExtras(t,cls){const out=[];const notes=uniq((t.members||[]).flatMap(m=>m.unit.ids.flatMap(i=>((m.c&&m.c.cardNotesBy)||{})[i]||[])));
  for(const x of notes)out.push(el('div',{class:cls||'tc-kit',text:x}));
  const docs=[];for(const m of t.members||[])for(const d of (m.c&&m.c.cardDocs)||[])if(!docs.some(x=>x.url===d.url))docs.push(d);
  for(const d of docs)out.push(el('div',{class:(cls||'tc-kit')+' tc-doc'},el('a',{href:d.url,target:'_blank',rel:'noopener noreferrer',text:d.text})));
  return out;}
function otherBits(t){const out=[];
  if(t.kits&&!t.kitAlso)out.push(el('div',{class:'tc-kit'},el('b',{text:t.kits.some(k=>k.local)?'Container: ':'Kit: '}),t.kits.map(k=>k.name+(k.label?' ('+k.label+')':'')).join(' + '),
    t.kits.some(k=>k.local)?el('span',{class:'tc-local',text:t.cupOnly?t.cupOnly.short:'Local practice: send the cup, no Aptima transfer.'}):null));
  if(t.cupVol)out.push(el('div',{class:'tc-kit'},el('b',{text:'Volume: '}),t.cupVol.text)); // ui2 turn 10: cup volume (source in Details)
  if((t.sharedWith||[]).some(x=>x.rule))out.push(el('div',{class:'tc-kit'},t.sharedWith.find(x=>x.rule).rule.short+' ',(r=>r.sourceUrl?el('a',{class:'tc-local',href:r.sourceUrl,target:'_blank',rel:'noopener',text:r.source}):el('span',{class:'tc-local',text:'Local practice'}))(t.sharedWith.find(x=>x.rule).rule)));
  else if((t.sharedWith||[]).length)out.push(el('div',{class:'tc-kit',text:'One cup for '+(t.members.length>2?'all '+t.members.length+' tests – put all the labels on it.':'both tests – put both labels on it.')})); // LifeLabs C&S page; quote in Details
  const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);const swab=/swab/i.test(t.label||'');
  /* t296/t297 (K. Williams 2026-10-27): cardLinks = simplified card (HPV) — links on the card; skip numbered steps / cardShort. t297: HPV card has no Details & sources at all. */
  if(t.cardLinks&&t.cardLinks.length){for(const l of t.cardLinks)out.push(el('div',{class:'tc-kit'},el('a',{href:l.url,target:'_blank',rel:'noopener noreferrer',text:l.text})));}
  else{
  if(t.keySteps)out.push(el('ol',{class:'tc-steps'},...t.keySteps.map(fr=>el('li',{text:cap(fr.reduce((a,x)=>a?a+(/\.$/.test(a)?' ':'; ')+x:x,'').replace(/\.?$/,'.'))})),swab?el('li',{text:'Label with the site.'}):null)); // ui2: essential eLab steps; full text in Details
  else if(t.steps){const st=t.steps.site;out.push(el('ol',{class:'tc-steps'},...st.steps.map(x=>el('li',{text:x}))));}
  { // t228: verbatim card lines from the LifeLabs page (collect.cardLinesBy = steps per scanner id, collect.cardLines = short lines; [bold prefix, verbatim])
    const by=uniq(t.members.flatMap(m=>m.unit.ids.flatMap(i=>((m.c&&m.c.cardLinesBy)||{})[i]||[])));
    if(by.length&&!t.steps&&!t.keySteps)out.push(el('ol',{class:'tc-steps'},...by.map(x=>el('li',{text:x}))));
    const cl=[];for(const m of t.members)for(const x of (m.c&&m.c.cardLines)||[])if(!cl.some(y=>JSON.stringify(y)===JSON.stringify(x)))cl.push(x);
    const plain=cl.filter(x=>!Array.isArray(x)),pre=cl.filter(x=>Array.isArray(x));
    if(plain.length>1&&!t.steps&&!t.keySteps&&!by.length)out.push(el('ol',{class:'tc-steps'},...plain.map(x=>el('li',{text:x}))));else for(const x of plain)out.push(el('div',{class:'tc-kit',text:x}));
    for(const x of pre)out.push(el('div',{class:'tc-kit'},el('b',{text:x[0]}),x[1].replace(/^\d+\.\s*/,''))); // page step number dropped on the card
    for(const x of t.cardShort||[])out.push(el('div',{class:'tc-kit'},el('b',{text:x.lead}),x.items.map(i=>i.join(' ')).join(' · ')+(x.tail?' - '+cap(x.tail)+'.':'')));}}
  for(const m of t.members)if(m.unit.entry&&m.unit.entry.standIn)out.push(el('div',{class:'tc-kit'},el('b',{text:'Specimen: '}),m.unit.entry.specimenType));
  if(t.kitAlso)out.push(el('div',{class:'tc-kit',text:cap(t.kitAlso.text.replace(/^\*\s*/,'')).replace(/\.?$/,'.')})); // t228d: BCCDC QR footnote (swab named in the card title; verbatim kit in Details)
  for(const m of t.members)for(const fr of (m.c&&m.c.cardLinesG)||[])out.push(el('div',{class:'tc-kit',text:cap(fr.join(' ').replace(/\.?$/,'.'))})); // t228c: verbatim fragments from the source page
  /* v3.9.5 (K. Williams 2026-12-14): per-site verbatim notes (collect.cardNotesBy[scanner id]; Trichomonas Doc#57718 comments) and source document links
     (collect.cardDocs) for every member - a merged CT/GC + Trichomonas swab or cup shows the Trichomonas notes and link too. */
  if(!(t.cupRule||/urine cup/i.test(t.label||'')))out.push(...cardExtras(t)); // urine cups: shown on the card face (urineLines), not in Details
  for(const x of t.timeLimits||[])out.push(el('div',{class:'tc-time',text:'Time limit: '+x.text}));
  return out;}
const isBCCDC=t=>!(t.group&&t.group.lab==='LifeLabs')&&!(t.c&&t.c.centrifuge===true&&!t.local&&t.c.destGroup!=='PHL'&&t.members.some(m=>m.unit.entry&&m.unit.entry.collect.some(x=>x.destGroup==='PHL')))&&(/* turn 44: chart LifeLabs SST / LifeLabs half of a two-tube panel */t.dest==='BCCDC'||(t.local&&t.local.destination==='BCCDC')||(t.c&&t.c.destGroup==='PHL')||(t.kind==='blood'&&t.members.length&&t.members.every(m=>H.isComm(m.unit))&&!t.members.some(m=>m.c&&m.c.destination)));
/* plain-language patient prep (display wording; verbatim text in Details) */
function prepShort(p){const s=p.replace(/^“|”$/g,'').replace(/^\d+\.\s+/,''); /* turn 15: drop list numbers ('1. Usual collection...') - display only */
  // K. Williams 2026-10-11: only show prep that needs an action; 'not required' lines stay in Details only
  if(/\bnot (?:required|needed|necessary)\b|\bno fasting\b/i.test(s))return null;
  if(/at least one hour after a meal/i.test(s))return 'Collect at least 1 hour after a meal';
  if(/mid-?stream/i.test(s))return 'Give mid-stream urine instructions';
  if(/not collect specimen during menses/i.test(s))return 'Not during menses';
  if(/must not have voided within the last hour|not have urinated for at least 1 hour/i.test(s))return 'No peeing for 1 hour before the sample';
  return s;}
/* ui2 (2026-10-12): condensed 'Before you start' prep (display wording only; every source sentence stays verbatim in Details).
   Each source sentence is split into fragments and each fragment mapped to a fact; a test shows each fact once (the most complete
   wording wins, e.g. a requisition note adding the first-catch volume). Tests whose instructions are identical share one line; a test
   whose instructions are those of another line plus one extra fact joins that line with the extra fact named. Unrecognised wording
   is shown as written (not reworded). No time limits are added here (time limits come only from the sources, shown above). */
function prepLabel(u){return shortName(u).replace(/^Chlamydia\/GC\b/,'CT/GC').replace(/\s+if indicated$/,'').replace(/\s*\([^)]*\)\s*$/,'')
  .replace(/^HIV serology$/,'HIV').replace(/^Hep C antibody$/,'Hep C');}
const ELAB_URL='https://www.elabhandbook.info/phsa'; // t229b: handbook home printed on the BCCDC eLab pages (elab_data.js sourceUrl)
const PREP_FACTS=[ // [key, test, phrase, personal phrase (n = test name) or null]
  ['meal',/at least (?:one|1) hours? after a meal/i,'At least 1 hour after a meal.'],
  ['novoid',/not have voided within the last hour|not have urinated for at least (?:1|one) hour|(?:do not|don't|no) (?:void|urinat|pee)\w* for (?:at least )?(?:1|one) h/i,'No voiding for 1 hour.'],
  ['firstvol',/first\s+(\d+)\s*[-–]\s*(\d+)\s*ml/i,m=>'Collect the first '+m[1]+'–'+m[2]+' mL.'],
  ['midstream',/mid-?stream/i,'Mid-stream collection.'],
  ['menses',/during menses/i,'Not during menses.'],
  ['morning_rand',/first morning (?:specimen|sample) is preferr?ed,? but random (?:specimen |sample )?is acceptable/i,'First morning sample preferred; random is acceptable.',n=>n+' prefers a first morning sample (random is acceptable).'],
  ['morning',/first morning (?:specimen|sample) is preferr?ed/i,'First morning sample preferred.',n=>n+' prefers a first morning sample.']];
const SUPERSEDES={morning_rand:['morning']};
/* ui2 (2026-10-12, turn 25): OCR-tolerant matching for requisition (form) notes. ocrFix maps common OCR confusions and near-miss verbs
   (edit distance <= 2 to void/urinate, e.g. 'vous' -> 'void') before the fact patterns run. Unmatched form-note fragments are NOT shown in
   Before you start unless they clearly carry a distinct instruction (reqDistinct); the verbatim note is always in Details. */
function lev(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t;}}return d[b.length];}
function ocrFix(f){return f.replace(/\b([A-Za-z]{3,9})\b(?=\s+(?:for|within)\b)/g,(w)=>{const l=w.toLowerCase();
    for(const v of ['void','voided','urinate','urinated'])if(l!==v&&lev(l,v)<=(v.length<6?2:3)&&!/^(?:food|wait|meal|eat|test|hold|fast)$/.test(l))return v;return w;})
  .replace(/\b(?:f[il1|]rst|frist)\b/gi,'first').replace(/(\d)\s*m[l1I|]\b/g,'$1 ml').replace(/\b(?:[l1I|])\s*(hour|hr)/gi,'1 $1').replace(/\bh(?:our|r)s?\b/gi,m=>m)
  .replace(/\bmid\s+strea[mn]\b|\bmidstrea[n]\b/gi,'midstream').replace(/\bmen[s5]e[s5]\b/gi,'menses');}
const NOVOID_FUZZY=/\b(?:do\s+)?not\s+(?:void|voided|urinate|urinated)\w*\s+(?:for|within)\s+(?:at least\s+)?(?:1|one)\s*h/i;
function reqDistinct(f){const w=f.split(/\s+/).filter(Boolean);if(w.length<3)return false;
  const real=w.filter(x=>/^[A-Za-z][a-z]*[.,;:]?$|^\d+$/.test(x)&&/[aeiouy]/i.test(x)).length;if(real/w.length<0.8)return false;
  return /\b(?:fast(?:ing|ed)?|npo|nothing (?:to eat|by mouth)|medication|dose|drink|water|exercise|diet|alcohol|stop|hold|bring|before (?:the )?(?:dose|meal|breakfast))\b/i.test(f);}
function prepFacts(text,isReq){const out=[];let s=text.replace(/^“|”$/g,'').replace(/^\d+\.\s+/,'');if(isReq)s=ocrFix(s);
  if(/\bnot (?:required|needed|necessary)\b|\bno fasting\b/i.test(s))return out; // K. Williams 2026-10-11: action-only; 'not required' stays in Details
  const frags=s.split(/;\s*|\.\s+(?=[A-Z0-9])|\.\.\.\s*/).map(x=>x.trim()).filter(Boolean);
  for(const f of frags){let hit=false;if(isReq&&NOVOID_FUZZY.test(f)&&!PREP_FACTS[1][1].test(f)){hit=true;out.push({k:'novoid',ph:PREP_FACTS[1][2],pp:null});}
    for(const [k,re,ph,pp] of PREP_FACTS){const m=f.match(re);if(!m)continue;
      if(k==='morning'&&PREP_FACTS[5][1].test(f))continue;hit=true;out.push({k,ph:typeof ph==='function'?ph(m):ph,pp:pp||null});}
    if(!hit&&isReq&&!reqDistinct(f))continue;
    if(!hit&&/\bSTAT\b|urgent|local hospital|Sunshine Coast|Gibsons|Sechelt/i.test(f))continue; // turn 37 (K. Williams): urgent/STAT/regional referral lines - review-mode Details only // garbled / leftover form-note text: Details only
    if(!hit&&!/^\s*\(?(?:see|refer)\b/i.test(f))out.push({k:'raw:'+f.toLowerCase().replace(/[.\s]+$/,''),ph:f.replace(/\.?$/,'.'),pp:null,raw:true});}
  return out;}
function prepVolRules(){const LR=root.LocalRules||{rules:[]},GD=root.GuideData||{entries:[]};
  return LR.rules.filter(r=>r.kind==='prepVolume'&&(()=>{const g=GD.entries.find(g=>g.id===r.quoteFrom.guide);return g&&JSON.stringify(g).includes(r.quoteFrom.match);})());}
/* ui2 turn 31: prep facts per unit (for the tube/cup cards; 'Before you start' removed) */
function prepByUnit(U){const out=new Map();const unitByName=n=>U.units.find(x=>x.name===n)||U.units.find(x=>(x.items||[]).some(it=>it.name===n));
  for(const [w,p] of U.prep){const isReq=/\(requisition\)$/.test(w);const who=w.replace(/ \(BCCDC eLab Handbook\)$/,'').replace(/ \(requisition\)$/,'');
    const us=isReq?[unitByName(who)]:who.split(', ').map(unitByName);const fs=prepFacts(p,isReq);if(!fs.length)continue;
    const src=isReq?'req':/ \(BCCDC eLab Handbook\)$/.test(w)?'elab':'lifelabs'; // t229b: where the fact came from (card attribution)
    for(const u of us){if(!u)continue;if(!out.has(u))out.set(u,new Map());const m=out.get(u);if(!m.srcs)m.srcs=new Map();for(const f of fs){if(!m.has(f.k)||f.ph.length>m.get(f.k).ph.length)m.set(f.k,f);
      if(!m.srcs.has(f.k))m.srcs.set(f.k,new Set());m.srcs.get(f.k).add(src);}}}
  for(const r of prepVolRules())for(const [u,m] of out)if(u.ids.some(i=>r.appliesTo.includes(i))&&m.has('novoid'))m.set('firstvol',{k:'firstvol',ph:'Collect the first '+r.volume+'.'});
  for(const m of out.values())for(const [k,sub] of Object.entries(SUPERSEDES))if(m.has(k))for(const x of sub)m.delete(x);
  return out;}
function prepLines(U){const tests=new Map();const unitByName=n=>U.units.find(x=>x.name===n)||U.units.find(x=>(x.items||[]).some(it=>it.name===n));
  for(const [w,p] of U.prep){const isReq=/\(requisition\)$/.test(w);const who=w.replace(/ \(BCCDC eLab Handbook\)$/,'').replace(/ \(requisition\)$/,'');
    const us=isReq?[unitByName(who)]:who.split(', ').map(unitByName);const fs=prepFacts(p,isReq);if(!fs.length)continue;
    us.forEach((u,i)=>{const lab=u?prepLabel(u):(isReq?who:who.split(', ')[i]);if(!tests.has(lab))tests.set(lab,new Map());const m=tests.get(lab);
      for(const f of fs){if(!m.has(f.k)||f.ph.length>m.get(f.k).ph.length)m.set(f.k,f);}});}
  // turn 21: prepVolume local rule (K. Williams, LifeLabs Doc#31847) - the first-catch volume always comes from the quoted source
  for(const r of prepVolRules()){for(const [lab,m] of tests){const u=U.units.find(x=>prepLabel(x)===lab);if(u&&u.ids.some(i=>r.appliesTo.includes(i))&&m.has('novoid'))
      m.set('firstvol',{k:'firstvol',ph:'Collect the first '+r.volume+'.',pp:null});}}
  for(const m of tests.values())for(const [k,sub] of Object.entries(SUPERSEDES))if(m.has(k))for(const x of sub)m.delete(x);
  const ORDER=PREP_FACTS.map(f=>f[0]);const sig=m=>[...m.keys()].sort().join('|');
  const groups=[];for(const [lab,m] of tests){const g=groups.find(g=>sig(g.m)===sig(m));if(g)g.labels.push(lab);else groups.push({labels:[lab],m,extra:[]});}
  // a single-test group = another group's facts + extra personal facts -> join that group
  for(const g of [...groups]){if(g.labels.length!==1||g.extra.length)continue;
    const host=groups.find(h=>h!==g&&!h.extra.length&&h.m.size&&[...h.m.keys()].every(k=>g.m.has(k))&&g.m.size>h.m.size&&[...g.m.keys()].filter(k=>!h.m.has(k)).every(k=>g.m.get(k).pp));
    if(host){host.labels.push(g.labels[0]);host.extra.push(...[...g.m.keys()].filter(k=>!host.m.has(k)).map(k=>g.m.get(k).pp(g.labels[0].replace(/^Urine\s+/,''))));groups.splice(groups.indexOf(g),1);}}
  const ord=k=>{const i=ORDER.indexOf(k);return i<0?99:i;};
  return groups.map(g=>({label:g.labels.join(', '),text:[...[...g.m.entries()].sort((a,b)=>ord(a[0])-ord(b[0])).map(e=>e[1].ph),...g.extra].join(' '),
    raw:[...g.m.values()].some(f=>f.raw)}));}
/* short wording for red local-practice stoppers (display only; the full rule text is shown in Details) */
/* ui2 (2026-10-11): every test name links to its own source page (summary.js srcOf); opens in a new tab */
const nameLink=(u,text)=>H.srcLink(u,text||shortName(u),'tn');
/* t199 (K. Williams 2026-10-20): a LifeLabs ordering-rule page linked to the entry (relatedEntries) that names the test asked for (routesDictIds),
   e.g. LDL CHOLESTEROL -> Full Lipid Profile: its own sentence on the card, verbatim, with the page link. Not shown for a plain Lipid Profile order. */
function routeLines(t){const CD=root.CollectionData||{entries:[]};return uniq(t.members.map(m=>m.unit)).flatMap(u=>{const e=u.entry;if(!e)return [];
  return (e.relatedEntries||[]).map(id=>CD.entries.find(x=>x.id===id)).filter(r=>r&&(r.routesDictIds||[]).some(i=>u.ids.includes(i))).map(r=>
    el('div',{class:'tc-hand'},r.routesDictIds.filter(i=>u.ids.includes(i)).map(i=>H.dictName(i)).join(', ')+': ',el('a',{class:'tc-local',href:r.sourceUrl,target:'_blank',rel:'noopener',text:'LifeLabs'}),' “'+(r.preTestPrep||[]).join(' ')+'”'));});}
function linkLead(text,us){for(const u of us){const n=shortName(u);if(text.startsWith(n))return [nameLink(u,n),text.slice(n.length)];}return [text];}
const REFER_SHORT={/* turn 34: no longer shown on the flag */hiv_vl_refer_psc:'LifeLabs page: “5. Separate plasma into a 13 x 75 mm BD non-additive Vacutainer.”'}; // turn 32: title carries the referral
const STOP_SHORT={ptt_heparin_community:{yes:{title:'PTT: do not collect',text:'Needs double spin and freezing – not done in community. Send the client to a LifeLabs Patient Service Centre for the PTT.'}}};

/* turn 34 (K. Williams): 'Details & sources' expanders only in review mode (?review=1, read each load, nothing persisted) */
const REVIEW=(()=>{try{return /[?&]review=1(&|$)/.test(root.location.search);}catch(e){return false;}})();
function details(label,kids,opts){opts=opts||{};const d=el('details',{class:'dx'+(opts.cls?' '+opts.cls:'')+(REVIEW?'':' noreview')},
    el('summary',{},opts.dot?el('span',{class:'adot',title:'Something to check inside','aria-label':'Something to check inside'}):null,label));
  const body=el('div',{class:'dx-body'});for(const k of kids)if(k)body.appendChild(k);d.appendChild(body);return d;}
const GLYPH=/^[\s]*(?:⚠️?|✔|ℹ|■|↻|🦋|⛔|⏱|🔁|📝)\s*/u;
/* drop decorative glyphs from legacy text inside Details (display only; the words are unchanged) */
function deglyph(root_){const w=document.createTreeWalker(root_,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);
  for(const n of ns)if(GLYPH.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(GLYPH,'');}
const normC=t=>/not yet available/i.test(t)?'__notyet':t.replace(GLYPH,'').replace(/^Confirm with lab - /,'').replace(/\s*\(reviewer note[^)]*\)\s*$/,'').replace(/\s*-\s*confirm with lab\.?$/i,'').replace(/^[^:]{1,60}:\s+/,'').replace(/[.\s]+$/,'').toLowerCase();
function moveCaveats(node,seen){const out=[];if(!node)return out;for(const c of [...node.children].filter(x=>x.classList.contains('caveat'))){
    const k=normC(c.textContent);if(seen){if([...seen].some(x=>x.includes(k)||k.includes(x))){c.classList.add('dup');continue;}seen.add(k);} // duplicate: stays in the test details
    out.push(c);c.remove();}return out;}
/* turn 43 (K. Williams): 'not on the chart' note, short, with the chart linked */
/* 2026-10-25 (K. Williams): off-chart is a quiet .tc-offchart under the test name, not an amber Confirm-with-lab banner (t211). */
function cavEl(t){if(/Not on the LifeLabs Quick Reference Chart/.test(t))return null; /* quiet note on the card instead */
  return el('div',{class:'tc-warn amb tc-cav',text:shortCav(t)});}
function shortCav(t){if(/ELECTROLYTES EXTENDED PANEL page/.test(t))return 'Confirm with lab - Electrolytes: Na and K only; Chloride/CO2 only if requested separately.'; /* turn 42: full text in Details */ t=t.replace(GLYPH,'').replace(/^(Chart vs per-test PDF|To check):\s*/,'').trim();const m=t.match(/^(.{20,160}?[.;])\s/);return m?m[1]:t.length>180?t.slice(0,177)+'…':t;} // turn 34
function checkList(nodes){if(!nodes.length)return null;const box=el('div',{class:'tocheck'},el('div',{class:'tocheck-h',text:'To check'}));for(const n of nodes){n.classList.add('tocheck-i');box.appendChild(n);}return box;}
function seg(st,rerender,opts){const r=st.rule;const g=el('div',{class:'seg2',role:'group','aria-label':r.question});
  for(const a of r.answers){const on=st.answer===a.v;const b=el('button',{type:'button',class:'seg2b'+(on?' on':''),'aria-pressed':String(on),'data-rule':r.id,'data-v':a.v,text:a.label});
    b.addEventListener('click',()=>{opts.answers[r.id]=a.v;rerender();});g.appendChild(b);}return g;}


/* v3.9.11 (K. Williams 2026-12-16): clutter cleanup, condensed long cards, clear document link labels. Display only; source text in the entries is unchanged. */
const V3911_HIDE_FACE=[ // patient-facing lines removed from the card face (kept in Details & sources)
  /^Provide patient with a copy of the H\. pylori Stool Antigen patient instructions\.$/,
  /^Provide patient with a completed lab requisition, sterile container\(s\), transport bag and Sputum Patient Collection Instructions\.$/];
const V3911_DUP_FACE=[ // duplicate sentences removed from the card face (the fuller line stays)
  /^If patient is performing Celiac Disease for diagnosis, confirm with patient that they are on gluten-containing diet\.$/];
const V3911_INTERNAL=/^(⚠\s*)?(Confirm with lab - |Step 4 "Allow to clot upright)/; // stray internal review notes removed from the card face
const V3911_KEY={ // condensed cards: one verbatim key point on the face; the full steps move to Details & sources
  ct_ng_cervix:'Remove excess mucus from the cervical os and surrounding mucosa using the cleaning swab',
  ct_ng_urethra:'Insert the specimen collection swab (blue shaft swab in the package with the green printing) 2 to 4 cm into the urethra.',
  trich_cervix:'Insert the blue swab into the cervical canal and rotate gently for 10-30 seconds to collect the specimen',
  trich_vaginal:'Insert the pink swab into the vagina 3-5 cm past the introitus and rotate gently for 10-30 seconds, touching the vaginal walls, to collect the specimen'};
const V3911_DOC_LABELS=[ // [href pattern, label]
  [/Chlamydia-Gonorrhea-Trichomonas-Self-collected-vaginal-swab\.pdf/i,'Patient collection instructions – vaginal self-swab'],
  [/Trichomonas-Collection-Instructions-LifeLabs-BC\.pdf/i,'LifeLabs Trichomonas collection instructions'],
  [/cervix-self-screening-kit-instructions\.pdf/i,'Patient collection instructions – BC Cancer cervix self-screening kit'],
  [/bccancer\.bc\.ca\/screening\/health-professionals/i,'BC Cancer cervix screening – health professionals'],
  [/Quick-Reference-Collection-Chart/i,'LifeLabs Quick Reference Collection Chart'],
  [/ORDER-OF-DRAW/i,'LifeLabs Order of Draw and Fill Level'],
  [/STI%20screening%20and%20testing%20table\.pdf/i,'BCCDC Quick Reference STI Screening and Testing Guide'],
  [/64253-Healthcare-Provider-Client-Order-Form\.pdf/i,'LifeLabs clinic supply requisition form']];
function v3911Label(a){const h=a.getAttribute('href')||'';const t=a.textContent.trim();
  for(const [re,lab] of V3911_DOC_LABELS)if(re.test(h))return lab;
  if(/elabhandbook\.info/i.test(h)){ // keep the handbook entry title when the link text is the entry name
    if(/^(BCCDC eLab handbook|www\.elabhandbook\.info\/phsa)$/i.test(t))return 'BCCDC eLab Handbook';
    return /^BCCDC eLab Handbook/.test(t)?t:'BCCDC eLab Handbook – '+t;}
  if(/^https?:\/\/tests\.lifelabs\.com\/?$/i.test(h)){ // directory home (no test page in the app yet)
    if(/^tests\.lifelabs\.com$/i.test(t))return 'LifeLabs test directory';
    return t+' – LifeLabs test directory';}
  if(/tests\.lifelabs\.com\/s\/article/i.test(h)){
    if(/^LifeLabs$/i.test(t))return t; // small source tag, not a document link label
    const m=t.match(/^LifeLabs page:\s*(.+)$/);return 'LifeLabs test page – '+(m?m[1]:t);}
  return null;}
function v3911Cleanup(host){
  for(const card of host.querySelectorAll('.tcard')){
    const face=[...card.children].filter(x=>x.tagName!=='DETAILS');
    const faceEls=face.flatMap(x=>[x,...x.querySelectorAll('*')]);
    const ids=(card.textContent||'');
    const det=card.querySelector('details');
    // hide lines (moved into Details so the source wording stays available)
    for(const e of faceEls){if(e.children.length&&!/^LI$/.test(e.tagName))continue;const t=e.textContent.trim();
      if(V3911_HIDE_FACE.some(r=>r.test(t))||V3911_DUP_FACE.some(r=>r.test(t))||V3911_INTERNAL.test(t)){
        if(det){const c=e.cloneNode(true);c.classList&&c.classList.remove('tc-warn','amb','tc-cav');det.appendChild(c);}
        (e.tagName==='LI'&&e.parentElement.children.length===1?e.parentElement:e).remove();}}
    // duplicated container: drop the 'Kit:' line when the card header already names the swab
    const head=((card.querySelector('.tc-name')||{}).textContent||'').trim();
    for(const k of [...card.querySelectorAll('.tc-kit')]){if(k.closest('details'))continue;const t=k.textContent.trim();const m=t.match(/^Kit:\s*(.+)$/);if(!m||!head)continue;
      const kit=m[1].toLowerCase(),hd=head.toLowerCase();
      const same=(/eswab/.test(hd)&&/eswab/.test(kit))||(/unisex swab/.test(hd)&&/unisex swab/.test(kit))||(/multitest swab/.test(hd)&&/multitest/.test(kit));
      if(same)k.remove();}
    // merged CT/GC urethra + Trichomonas urethra: the 1-hour no-voiding rule twice -> keep the first
    const novoid=[...card.querySelectorAll('*')].filter(e=>!e.closest('details')&&e.children.length===0||(!e.closest('details')&&e.children.length<=1&&e.tagName==='DIV'))
      .filter(e=>/no voiding for 1 hour|should not have urinated for at least 1 hour|not have voided within the last hour/i.test(e.textContent)&&![...e.children].some(c=>/void|urinat/i.test(c.textContent)));
    for(const e of novoid.slice(1))e.remove();
    // condensed cards
    const names=[...card.querySelectorAll('.tc-tests')].map(x=>x.textContent).join(' ');
    const ol=[...card.querySelectorAll('ol.tc-steps')].find(o=>!o.closest('details'));
    if(ol){
      const items=[...ol.children].map(li=>li.textContent.trim());
      let key=null,title=null;
      if(/Chlamydia\/GC cervix/.test(names)&&items.some(x=>/Remove excess mucus/.test(x))){key=V3911_KEY.ct_ng_cervix;title='Collection steps (BCCDC eLab Handbook, verbatim)';}
      else if(/Chlamydia\/GC urethra/.test(names)&&items.some(x=>/2 to 4 cm into the urethra/.test(x))){key=V3911_KEY.ct_ng_urethra;title='Collection steps (BCCDC eLab Handbook, verbatim)';}
      else if(/Trichomonas cervix/.test(names)&&items.some(x=>/cervical canal/.test(x))){key=V3911_KEY.trich_cervix;title='Collection steps (LifeLabs Trichomonas collection instructions, verbatim)';}
      else if(/Trichomonas vaginal/.test(names)&&items.some(x=>/pink swab/.test(x))){key=V3911_KEY.trich_vaginal;title='Collection steps (LifeLabs Trichomonas collection instructions, verbatim)';}
      else if(/H\. pylori stool antigen/.test(names)){key=null;title='Collection steps (verbatim)';
        const kp=el('div',{class:'tc-kit',text:'Note: specimen cannot be shared/split with any other stool sample.'});
        // key point already on the card as cardLines; only move the steps
        const steps=[...ol.children];
        const already=det&&[...ol.children].every(li=>det.textContent.includes(li.textContent.trim()));
        if(det&&!already){det.appendChild(el('div',{class:'dx-sub',text:title}));det.appendChild(ol);}else ol.remove(); // steps already in Details: do not repeat them
        continue;}
      if(key){const label=items.find(x=>/^Label with the site\.$/.test(x));
        const kd=el('div',{class:'tc-kit',text:key});ol.replaceWith(kd);if(label)kd.after(el('div',{class:'tc-kit',text:label}));
        if(det){const full=el('ol',{class:'tc-steps dx-steps'},...items.map(x=>el('li',{text:x})));det.appendChild(el('div',{class:'dx-sub',text:title}));det.appendChild(full);}}
    }
    // duplicate links within one card (face and Details each)
    for(const scope of [face, det?[det]:[]]){const seen=new Set();for(const root of scope)for(const a of [...root.querySelectorAll('a')]){const h=a.getAttribute('href')||'';if(!h)continue;
      if(seen.has(h)){
        if(a.parentElement&&a.parentElement.classList.contains('tc-doc')){const p=a.parentElement;a.remove();if(!p.textContent.trim())p.remove();}
        else if(a.classList.contains('tn')){const nm=(a.dataset.v3911orig||a.textContent).replace(/^LifeLabs test page – /,'');a.replaceWith(document.createTextNode(nm));} // repeated test-name link (2nd tube of a panel): keep the name as plain text
        else a.replaceWith(document.createTextNode(a.dataset.v3911orig||a.textContent)); // repeated inline attribution link: keep the words, drop the repeated link
      } else seen.add(h);}}
  }
  // clear document labels on every link in the plan
  for(const a of host.querySelectorAll('a[href]')){a.dataset.v3911orig=a.textContent.trim();if(a.classList.contains('tn')&&/^https?:\/\/(tests\.)?lifelabs\.com\//.test(a.getAttribute('href')||''))continue; // v3.9.16: LifeLabs test-name headings show the plain test name (still linked); handbook/document headings keep their label
    const lab=v3911Label(a);if(lab&&a.textContent.trim()!==lab)a.textContent=lab;}
}

function render(host,items,opts){
  opts=opts||{};opts.answers=opts.answers||{};
  const y=typeof window!=='undefined'?window.scrollY:0;
  const rerender=()=>{render(host,items,opts);if(typeof window!=='undefined')window.scrollTo(0,y);};
  const L=document.createElement('div');                       // legacy summary, detached (source of every Details block)
  const res=CS.renderDetail(L,items,Object.assign({},opts,{rerender}));const U=Object.assign({crit:[],prep:[],byForm:new Map(),inter:[],rn:[],full:[],pdocs:[],excl:[]},res.ui); // t228e: renderDetail's early return (no unit with collection info, e.g. ONLY ECG / vitamin D / a GTT row) has no crit/prep/... - treat as empty
  const part=k=>L.querySelector('[data-part="'+k+'"]'),parts=k=>[...L.querySelectorAll('[data-part="'+k+'"]')];
  const tubeBox=new Map([...L.querySelectorAll('.tube')].map(b=>[b.__tube,b]));
  const testLine=new Map([...L.querySelectorAll('.test-line')].map(d=>[d.__unit,d]));
  for(const q of parts('question'))for(const s of q.querySelectorAll('.seg'))s.remove();    // answer buttons live in the new block
  host.innerHTML='';host.classList.add('ui2');
  const P=U.P;const blood=P.blood,nonBlood=P.nonBlood;
  host.appendChild(el('div',{class:'stephead'},el('div',{class:'step'},el('span',{class:'stepn',text:'2'}),'Collection plan'),
    el('div',{class:'stepsub',text:[blood.length?blood.length+' tube'+(blood.length>1?'s':''):'No blood tubes',nonBlood.length?nonBlood.length+' other sample'+(nonBlood.length>1?'s':''):null].filter(Boolean).join(' · ')})));

  const exLines=new Map();for(const [u,d] of testLine)if(u.excludedBy){if(!exLines.has(u.excludedBy.rule.id))exLines.set(u.excludedBy.rule.id,[]);exLines.get(u.excludedBy.rule.id).push(d);}
  const bysDet=[],qDet=[];const qdet=(q,st)=>{qDet.push(q,...(exLines.get(st.rule.id)||[]));return null;};
  // ---- Before you start (only when needed) ----
  const bys=el('section',{class:'blk alerts'});let need=false; // turn 31: 'Before you start' heading + prep list removed (prep is on the cards)
  for(const q of parts('question')){const st=q.__st,ef=st.effect;need=true;
    const names=st.rule.appliesTo.map(H.dictName).map(n=>n.replace(/\s*\(.*\)$/,'')).join(', ');
    const us=U.units.filter(u=>u.excludedBy===st||(u.localNotes||[]).includes(st)||u.ids.some(i=>st.rule.appliesTo.includes(i)));
    if(st.refer){bys.appendChild(el('div',{class:'stop'+(ef.severity==='amber'?' amb':'')},el('div',{class:'stop-h'},...linkLead(ef.title,us)),qdet(q,st)));continue;} // turn 28: amber redirect; turn 34 (K. Williams): title only - page quote/steps stay in Details
    if(ef.severity==='red'){const sh=(STOP_SHORT[st.rule.id]||{})[st.answer]||(STOP_SHORT[st.rule.id]||{})[st.resolved]||{title:(ef.title||names+': do not collect'),text:ef.text};
      bys.appendChild(el('div',{class:'stop'},el('div',{class:'stop-h'},...linkLead(sh.title,us)),el('div',{class:'stop-t',text:sh.text}),
        el('div',{class:'qline',text:st.rule.question}),seg(st,rerender,opts),
        st.answer&&st.answer!==st.resolved?el('div',{class:'ask-t',text:(st.rule.answers.find(a=>a.v===st.answer)||{}).label+' is treated as '+((st.rule.answers.find(a=>a.v===st.resolved)||{}).label||st.resolved)+'.'}):null,qdet(q,st)));}
    else if(ef.severity==='ask'){bys.appendChild(el('div',{class:'ask'},el('div',{class:'ask-h',text:st.rule.question}),
        el('div',{class:'ask-t'},...linkLead(names+' is left out of the plan until you answer.',us)),seg(st,rerender,opts),qdet(q,st)));}
    else bys.appendChild(el('div',{class:'okq'},el('div',{class:'qline',text:st.rule.question}),seg(st,rerender,opts),el('div',{class:'ask-t',text:ef.text}),qdet(q,st)));}
  const tl=[];for(const {u,s} of U.crit)tl.push(el('li',{},el('b',{class:'red'},nameLink(u),' - time limit: '),s.text+(s.when?' (when '+s.when+')':'')));
  // ui2 (2026-10-12): condensed prep - one fact per meaning per test, tests with the same instruction merged; verbatim text stays in Details
  { const p1=nonBlood.find(t=>t.pairNo===1),p2=nonBlood.find(t=>t.pairNo===2); // ui2: both LifeLabs urine pages number the two containers
    if(p1&&p2){p1.pairLine='Label this cup #1.';p2.pairLine='Label this cup #2.';}}
  for(const r of prepVolRules())if(U.units.some(u=>u.ids.some(i=>r.appliesTo.includes(i)))){const g=(root.GuideData.entries.find(g=>g.id===r.quoteFrom.guide));
    bysDet.push(el('div',{class:'fact small'},el('b',{text:'Local decision ('+r.source+', '+r.date+'): '}),r.text+' Source: '+g.issuer+' '+g.docNumber+' (“'+g.title+'”): “'+r.quoteFrom.match+'”.'));}
  // patient instruction sheet references -> Details & sources (sheet text itself is in part('pinstr'))
  if((U.pdocs||[]).length)bysDet.push(el('ul',{class:'pdoc-refs small'},...U.pdocs.map(d=>el('li',{},el('b',{},...d.units.flatMap((u,i)=>i?[', ',nameLink(u)]:[nameLink(u)]),': '),
    'Patient instructions: '+(d.g.issuer||'LifeLabs')+' sheet '+(d.g.docNumber?d.g.docNumber+' ':'')+'(“'+d.g.title+'”).'))));
  // (HIV viral load spin/separation 'check with BCCDC' box removed 2026-10-11: it came from the eLab HIV-1 NAT page, a different test)
  bysDet.push(...[part('crit'),part('prep'),part('pinstr')].filter(Boolean));
  if(need){if(qDet.length)bys.appendChild(details('Details & sources',qDet));host.appendChild(bys);}
  const bysLeft=bysDet; // prep / time-limit / instruction-sheet source wording -> bottom Details

  // ---- Tubes in draw order ----
  const tb=el('section',{class:'blk'},el('h2',{class:'sr-only',text:'Tubes'},el('span',{class:'h2sub',text:' in draw order'})),el('div',{class:'order-line',text:'Tubes listed in order of draw'})); // turn 36
  const unkParts=parts('unknown'); // t228e: counted before details() moves them out of L (a plan with ONLY no-info tests showed nothing)
  for(const q of unkParts){const nm=q.getAttribute('data-name');
    tb.appendChild(el('div',{class:'ask'},el('div',{class:'ask-h',text:nm+': no collection info in the app'}),
      el('div',{class:'ask-t'},'Check ',el('a',{href:H.DIR_URL,target:'_blank',rel:'noopener noreferrer',text:'tests.lifelabs.com'}),' for the tube or container. Not counted below.'),details('Details & sources',[q])));}
  const full=(U.full||[]).length>0;
  const numOf=new Map();blood.forEach((t,i)=>numOf.set(t,i+1));
  const PBU=prepByUnit(U);
  const cardPrep=t=>{const us=uniq(t.members.map(m=>m.unit)).filter(u=>!u.excludedBy);const out=[];
    for(const {u,s} of U.crit)if(us.includes(u))out.push(el('div',{class:'tc-prep tl'},el('b',{text:(us.length>1?shortName(u)+' - ':'')+'time limit: '}),s.text+(s.when?' (when '+s.when+')':'')));
    const facts=new Map();for(const u of us){const pm=PBU.get(u)||new Map();for(const [k,f] of pm){if(!facts.has(k))facts.set(k,{f,us:[],srcs:new Set()});const x=facts.get(k);x.us.push(u);if(f.ph.length>x.f.ph.length)x.f=f;
      for(const sr of ((pm.srcs&&pm.srcs.get(k))||['other']))x.srcs.add(sr);}}
    const ord=k=>{const i=PREP_FACTS.map(f=>f[0]).indexOf(k);return i<0?99:i;};
    /* t229b (K. Williams 2026-10-22): a prep line that only the BCCDC eLab handbook gives (not the LifeLabs page, not the requisition) says so on the card,
       in the existing linked 'as per BCCDC eLab handbook' style (a nurse following the LifeLabs link would not find it there); no trailing period, like the other card lines */
    for(const [k,x] of [...facts.entries()].sort((a,b)=>ord(a[0])-ord(b[0])))out.push(x.srcs.size===1&&x.srcs.has('elab')
      ?el('div',{class:'tc-prep'},x.f.ph.replace(/\.$/,'')+' - as per ',el('a',{href:ELAB_URL,target:'_blank',rel:'noopener',text:'BCCDC eLab handbook'}))
      :el('div',{class:'tc-prep'},x.f.ph)); // turn 42 (K. Williams): no test-name prefix - guidance applies to the whole tube
    if(t.pairLine)out.push(el('div',{class:'tc-prep'},t.pairLine));
    /* v3.9.17 (Katch QA audit): Insulin 2h pc - LifeLabs page, External Additional Information, verbatim */
    if(us.some(u=>u.ids.includes('insulin_2h_pc')&&u.entry&&(u.entry.additionalInfo||[]).includes('Note: Glucose 2h pc is also required.')))out.push(el('div',{class:'tc-prep'},'Note: Glucose 2h pc is also required.'));
    return out;};
  /* turn 35 (K. Williams): urine cups - her exact one-line wording, shown only when a test in the cup carries the fact; no prefixes,
     no step quotes, no label lines. Container / local-practice lines move to Details (review mode). */
  const isCup=t=>!!t.cupRule||/urine cup/i.test(t.label||'');
  const urineLines=t=>{const us=uniq(t.members.map(m=>m.unit)).filter(u=>!u.excludedBy);const k=new Set();for(const u of us)for(const x of (PBU.get(u)||new Map()).keys())k.add(x);
    const txt=t.members.flatMap(m=>[...((m.c&&m.c.notes)||[]),...(((m.unit.entry||{}).patientPrep)||[])]).concat(t.keySteps?t.keySteps.flat():[]).concat(t.steps?t.steps.site.steps:[]).join(' ');
    const L=[];L.push('Refrigerate');
    if(k.has('midstream'))L.push('Midstream urine'+(k.has('morning')||k.has('morning_rand')?', first morning void preferred':''));else if(k.has('morning')||k.has('morning_rand'))L.push('First morning void preferred');
    if(k.has('menses'))L.push('Do not collect during menses');
    const v=t.cupVol&&(t.cupVol.text.match(/(\d+)\s*mL/)||[])[1];if(v)L.push('Collect at least '+v+' mL of urine');
    if(k.has('novoid'))L.push('Do not void for 1 hour prior to collection');
    if(k.has('firstvol'))L.push('Collect first 20–30 mL of urine');
    if(/cleanse the labial/i.test(txt))L.push('Females: do not cleanse the labial area prior to urine collection');
    /* 2026-10-27: LM urine chemistry pages — action lines condensed for the cup card (verbatim stays in Details) */
    if(/supervised conditions/i.test(txt))L.push('Collect under supervised conditions (no unsupervised drop-offs)');
    if(/do not collect in acid/i.test(txt))L.push('Do not collect in acid');
    for(const {u,s:x} of U.crit)if(us.includes(u))L.push('Time limit: '+x.text);
    return L.map(x=>el('div',{class:'tc-prep'},x));};
  /* turn 47 (K. Williams, Option A): grey line listing a panel tube's component tests (requisition names), combined when panels share */
  const COMP={hav_igm:'anti-HAV IgM',hbsag:'HBsAg',hbc_ab:'anti-HBc',hbv_immune:'anti-HBs',hcv_screen:'anti-HCV'},COMP_BCCDC=new Set(['hcv_screen']),COMP_PM={}; /* turn 49: no ± - Acute follows the BCCDC requisition (anti-HBc total). hav_igm stays LifeLabs COMP only, never COMP_BCCDC. */
  const isHepProfileUnit=u=>u.ids.includes('hep_acute')||u.ids.includes('hep_chronic')||(u.entry&&(u.entry.id==='hepatitis_acute'||u.entry.id==='hep_b_carrier'));
  /* turn 232 (K. Williams): acute/chronic panel titles stay on BOTH halves. Turn 231 Hep C rename reverted. */
  const titleBits=t=>{
    const us=t.members.map(m=>m.unit).filter(u=>!t.members.map(m=>m.unit).some(v=>v!==u&&(/^Urinalysis/.test(shortName(u))&&shortName(v).startsWith(shortName(u)+' ')))); // turn 42: Urinalysis hide; v3.9.16: only for Urinalysis names (it also hid Thyroglobulin next to Thyroglobulin antibodies)
    return us.map(u=>nameLink(u));};
  /* turn 234 (K. Williams): pairing cue lives in the grey .tc-comp line (“… panel, tube 1 of 2 includes: …”); digits for scanability. Turn 233: panel markers only — HIV/syphilis/Hep A immune stay in the title. */
  const compLine=t=>{const ps=t.members.filter(m=>m.unit.entry&&(m.unit.entry.includesDictIds||[]).length);if(!ps.length)return null;const bc=isBCCDC(t);const out=[];
    for(const m of ps)for(const d of m.unit.entry.includesDictIds){if(COMP_BCCDC.has(d)!==bc||!COMP[d])continue;const pm=((COMP_PM[m.unit.entry.id]||{})[d])||'';const prev=out.find(x=>x.d===d);if(prev){if(!pm)prev.pm='';}else out.push({d,pm});}
    const markers=uniq(out.map(x=>x.pm+COMP[x.d]));if(!markers.length)return null;
    const hepPs=ps.filter(m=>isHepProfileUnit(m.unit));
    if(hepPs.length){
      const hasA=hepPs.some(m=>m.unit.ids.includes('hep_acute')||(m.unit.entry&&m.unit.entry.id==='hepatitis_acute'));
      const hasC=hepPs.some(m=>m.unit.ids.includes('hep_chronic')||(m.unit.entry&&m.unit.entry.id==='hep_b_carrier'));
      const tube=t.hepPair?', tube '+t.hepPair.n+' of '+t.hepPair.of:'';
      const pref=hasA&&hasC?'Acute/chronic hepatitis panels'+tube+' includes: ':hasA?'Acute hepatitis panel'+tube+' includes: ':'Chronic hepatitis panel'+tube+' includes: ';
      return el('div',{class:'tc-comp',text:pref+markers.join(' · ')});}
    const names=markers.concat(t.members.filter(m=>!ps.includes(m)).map(m=>shortName(m.unit)));
    return el('div',{class:'tc-comp',text:uniq(names).join(' · ')});};
  /* 2026-10-25 (K. Williams): quiet note under tests not on the Quick Reference Chart (own PDF tubes / no chart group). Not the amber Confirm-with-lab alert (t211). */
  /* t296 (K. Williams 2026-10-27): QRG note is blood-tubes only (SST/EDTA/etc.). Never on swab/urine/stool/other non-blood cards. */
  const isOffChartTube=t=>!!(t.own||(!t.group&&!t.local&&(t.members||[]).some(m=>m.unit&&!m.unit.chart)));
  const offChartNote=t=>{if(!isOffChartTube(t))return null;const TR=root.TubeRules||{};
    return el('div',{class:'tc-offchart'},'Not on the ',TR.chartUrl?el('a',{href:TR.chartUrl,target:'_blank',rel:'noopener',text:'LifeLabs Quick Reference Chart'}):'LifeLabs Quick Reference Chart');};
  /* v3.9.0 (K. Williams 2026-12-06): catalogue freshness on every card. Quiet grey 'Verified Mon YYYY' (per test; tests with different dates are
     named), an amber note ONLY for a test whose verified date is more than Verification.CONFIG.reviewWindowDays old (never blocks the plan),
     (v3.9.1: the single plan-level 'Flag a discrepancy' flow is flagSection(), below).
     Presentation only - no plan logic reads this. */
  const verBlock=t=>{const V=root.Verification;if(!V)return null;
    const us=uniq(t.members.map(m=>m.unit)).filter(u=>!u.excludedBy);if(!us.length)return null;
    const rows=us.map(u=>({u,st:V.status(u)}));const multi=rows.length>1;
    const by=new Map();for(const r of rows){const k=r.st.unverified?'No verification date':r.st.label.replace(/^Verified /,'');if(!by.has(k))by.set(k,[]);by.get(k).push(shortName(r.u));}
    const dateTxt=by.size===1?(rows[0].st.unverified?'No verification date':rows[0].st.label):'Verified '+[...by].map(([k,n])=>k+' ('+n.join(', ')+')').join(' · ');
    const w=el('div',{class:'tc-ver'},el('div',{class:'tv-date',text:dateTxt}));
    for(const r of rows)if(r.st.stale)w.appendChild(el('div',{class:'tv-stale',role:'note',text:(multi?shortName(r.u)+': ':'')+r.st.text}));
    return w;};
    const card=(t,n,nb)=>{const box=tubeBox.get(t);const seen=new Set();const cav=moveCaveats(box,seen);
    const tests=t.members.map(m=>m.unit);const lines=tests.map(u=>testLine.get(u)).filter(Boolean);for(const d of lines)cav.push(...moveCaveats(d,seen));
    const warn=box?[...box.querySelectorAll('.fact.warn')].map(x=>x.textContent).filter(x=>!/NOT centrifuge/.test(x)):[];
    const h=handling(t);const bc=isBCCDC(t);
    const head=el('div',{class:'tc-head'},null /* turn 36: no tube numbers (layout B) */,chip(t.css),
      el('span',{class:'tc-name',text:nb?nonBloodName(t):(COLOUR[t.css]||t.label)}),!nb&&sizeText(t)?el('span',{class:'tc-size',text:sizeText(t)}):null,
      bc?el('span',{class:'dest',text:'BCCDC'}):null);
    const meta=[];/* turn 34: 'Full tube' removed (implied) */if(t.mix)meta.push('Mix '+t.mix.replace('-','–')+'×');
    const th=thumb(t,nb);if(th){const cp=head.querySelector('.tchip');if(cp)cp.remove();}
    const swabTh=!!(th&&th.classList.contains('swab'));
    const c=el('div',{class:'tcard'+(h.cls==='stop'?' nospin':'')+(th?' has-thumb':'')+(swabTh?' has-thumb-swab':''),style:'--c:'+edgeColour(t,nb)+(th&&th.dataset.th?';--th:'+th.dataset.th+'px':'')},th,head,meta.length?el('div',{class:'tc-meta',text:meta.join(' · ')}):null,
      el('div',{class:'tc-tests'},...(bits=>bits.flatMap((b,i)=>i?[' · ',b]:[b]))(titleBits(t))),
      nb?null:offChartNote(t), /* t296: blood tubes only */
      compLine(t),
      h.bccdc?el('div',{class:'tc-hand'},'Do not centrifuge - clotted blood preferred as per ',el('a',{href:t.handling.elabUrl,target:'_blank',rel:'noopener',text:'BCCDC eLab handbook'})):null,h.bccdc?el('div',{class:'tc-hand',text:'Refrigerate'}):null, // turn 34
      (()=>{const ns=t.members.flatMap(m=>(m.slots||[m.c]).flatMap(x=>(x&&x.notes)||[]));return ns.some(n=>/minimum fill line/i.test(n))?el('div',{class:'tc-hand',text:'Fill to the minimum fill line - underfilled tubes are rejected'}):ns.some(n=>/completely full tube/i.test(n))?el('div',{class:'tc-hand',text:'Draw a completely full tube'}):null;})(), // turn 34: source-based fill (PT/PTT citrate pages) kept after 'Full tube' removal
      ...(nb&&isCup(t)?urineLines(t).concat(cardExtras(t,'tc-prep')):[h.text?el('div',{class:'tc-hand '+h.cls,text:h.text}):null,...cardPrep(t)]), // v3.9.5: + Trichomonas urine note / document link
      ...t.members.filter(m=>m.c&&m.c.cardNote).map(m=>el('div',{class:'tc-hand',text:shortName(m.unit)+': '+m.c.cardNote.replace(/^\d+\.\s+/,'').replace(/^./,x=>x.toLowerCase())})), // turn 29: plain source-based card line (fibrinogen 8 h)
      ...(t.calcNotes||[]).map(x=>el('div',{class:'tc-kit',text:shortName(x.unit)+': '+x.body})), // t229: calculated result (indirect bilirubin; LifeLabs page Methodology "Calculation")
      ...routeLines(t), // t199: e.g. LDL -> Full Lipid Profile (LifeLabs LDL CHOLESTEROL page)
      ...(nb&&!isCup(t)?otherBits(t):[]),
      ...t.members.filter(m=>m.unit.companion).map(m=>el('div',{class:'tc-kit'},m.unit.companion.satisfied?m.unit.companion.rule.satisfiedNote:m.unit.companion.rule.note,' ',el('span',{class:'tc-local',text:'Local practice'}))), // turn 14: CD4 needs a CBC
      t.drawLast?el('div',{class:'tc-kit'},'Draw last ',el('span',{class:'tc-local',text:'Local practice'})):null, // turn 14: ACD yellow
      ...(nb?[]:uniq(t.members.flatMap(m=>((m.c&&m.c.cardLines)||[]).filter(Array.isArray).map(x=>JSON.stringify(x)))).map(j=>JSON.parse(j)).map(x=>el('div',{class:'tc-kit'},el('b',{text:x[0]}),x[1]))),
      ...(nb?[]:cardExtras(t)), // v3.9.7: per-test card notes (collect.cardNotesBy) on blood tube cards - Syphilis perinatal-screen note // t228: requisition box (HFE sibling/parent)
      ...warn.map(w=>el('div',{class:'tc-warn'+(/^(Kit|Volume) differs|not covered by|^Open question|^Check: |^Requires STI certified|^Confirm whether|^Site not stated|^BCCDC eLab accepts|^Not for asymptomatic|^CBC not on the requisition/.test(w)?' amb':''),text:w.replace(/^PTT is NOT in this tube - see the question above\.?$/,'PTT is not in this tube (see the heparin question above)')})),
      ...(REVIEW?[]:cav.filter(n=>!/ELECTROLYTES EXTENDED PANEL page/.test(n.textContent)).map(n=>cavEl(n.textContent))), /* turn 55 (K. Williams): Na/K-only electrolytes note is result scope, not collection - Details only */ // turn 34: amber notes on the card in normal mode
      verBlock(t), /* v3.9.0: per-test 'Verified Mon YYYY', 90-day amber flag, 'Flag a discrepancy' link (js/verification.js) */
      /* t297 (K. Williams 2026-10-27): HPV / Cervix Self-Screening (hpv_self) — no Details & sources on the card (FLOQ + room temp + BC Cancer links already shown). Other tests unchanged. Discard legacy box/lines so they do not fall into plan-level Other details. */
      (()=>{const hpv=(t.members||[]).some(m=>m.unit&&(m.unit.ids||[]).includes('hpv_self'));
        if(hpv){if(box)box.remove();for(const d of lines)d.remove();return null;}
        return details('Details & sources',[nb&&isCup(t)?el('div',{class:'dx-sub',text:'Container'}):null,...(nb&&isCup(t)?otherBits(t):[]),checkList(cav),box?el('div',{class:'dx-sub',text:'Lab wording & sources'}):null,box,lines.length?el('div',{class:'dx-sub',text:'Test details'}):null,...lines],{dot:cav.length>0});})());
    return c;};
  /* turn 36 (K. Williams, layout B / group-B2-final mockup): one card per tube TYPE+size, in order of draw. N>1 -> '×N' badge on the
     picture and lettered lines A/B/C, one per physical tube (tubes stay separate per existing rules), each with its tests, lab tag and
     its own handling lines. Single-tube cards unchanged. */
  /* turn 36 layout B; turn 42 (K. Williams): count as a navy '×N' pill next to the title (not on the picture), lines numbered 1/2/3.
     groupCards also groups urine cups (and other repeated sample types with the same name); cup type stays on each line. */
  /* 2026-10-25 (K. Williams): visual group by colour+size for own/off-chart tubes too (one drawing + ×N + numbered lines).
     t205 “never shares” still holds in summary.js tube assignment (own:true = separate physical tubes, no serum share);
     this stack is layout only (turn 36/42). */
  const groupCards=(list,keyOf,nb,dst)=>{const groups=[];for(const t of list){const k=keyOf(t);const g=groups.find(g=>g.k===k);if(g)g.ts.push(t);else groups.push({k,ts:[t]});}
    for(const g of groups){if(g.ts.length===1){dst.appendChild(card(g.ts[0],nb?null:numOf.get(g.ts[0]),nb));continue;}
      const cs=g.ts.map(t=>card(t,nb?null:numOf.get(t),nb));const c0=cs[0];const th=c0.querySelector('.tc-thumb'),hd=c0.querySelector('.tc-head');const ds=hd.querySelector('.dest');if(ds)ds.remove();
      if(nb&&g.ts.some(t=>t.pairNo)){const nm=hd.querySelector('.tc-name');if(nm)nm.textContent='Urine cup';}
      hd.appendChild(el('span',{class:'xpill',text:'×'+g.ts.length}));
      const ol=el('ol',{class:'tl-lines'});
      cs.forEach((c,i)=>{const t=g.ts[i];const kids=[...c.children].filter(x=>!x.classList.contains('tc-thumb')&&!x.classList.contains('tc-head'));const tests=kids.find(x=>x.classList.contains('tc-tests'));
        const mt=kids.find(x=>x.classList.contains('tc-meta'));if(mt&&tests){kids.splice(kids.indexOf(mt),1);const off=kids.find(x=>x.classList.contains('tc-offchart'));const cp=kids.find(x=>x.classList.contains('tc-comp'));const after=cp||off||tests;kids.splice(kids.indexOf(after)+1,0,mt);}
        if(tests){tests.appendChild(el('span',{class:'lab '+(isBCCDC(t)?'BCCDC':'LifeLabs'),text:isBCCDC(t)?'BCCDC':'LifeLabs'}));} /* turn 234: pairing cue moved into .tc-comp; no badge-side tube N of 2 */
        const kind=t.pairNo?(t.pairNo===1?'First catch':'Midstream'):null;
        ol.appendChild(el('li',{class:'tl-line'},el('span',{class:'lt',text:String(i+1)}),el('div',{class:'tl-body'},kind?el('div',{class:'tl-kind',text:kind}):null,...kids)));});
      dst.appendChild(el('div',{class:'tcard tgrp'+(th?' has-thumb':'')+(th&&th.classList.contains('swab')?' has-thumb-swab':''),style:'--c:'+edgeColour(g.ts[0],nb)+(th&&th.dataset.th?';--th:'+th.dataset.th+'px':'')},th,hd,ol));}};
  /* turn 232/234 (K. Williams): LifeLabs spun = tube 1 of 2, BCCDC unspun = tube 2 of 2 when acute/chronic profile split is present; cue rendered in .tc-comp. */
  {const ll=blood.filter(t=>!isBCCDC(t)&&t.members.some(m=>isHepProfileUnit(m.unit)));
   const bc=blood.filter(t=>isBCCDC(t)&&t.members.some(m=>isHepProfileUnit(m.unit)));
   if(ll.length&&bc.length){for(const x of ll)x.hepPair={n:1,of:2};for(const x of bc)x.hepPair={n:2,of:2};}}
  groupCards(blood,t=>(t.css||'')+'|'+(COLOUR[t.css]||t.label)+'|'+sizeText(t),false,tb);
  const tbDet=[part('banner'),part('head'),part('order'),part('nospin'),part('conflicts'),part('proc'),part('fullnote'),part('collect')].filter(Boolean).concat(bysLeft);
  const confl=part('conflicts');
  if(blood.length)tb.appendChild(details('Draw order, processing & sources',tbDet,{dot:!!confl,cls:'secdx'}));
  for(const q of parts('nospec'))tb.appendChild(el('div',{class:'small nospec',text:q.getAttribute('data-name')+': '+q.lastChild.textContent})); // t228: ECG
  if(blood.length||unkParts.length||parts('nospec').length)host.appendChild(tb);
  else if(tbDet.length){/* no blood tubes: keep legacy blocks reachable */}
  if(nonBlood.length){const ob=el('section',{class:'blk'},el('h2',{text:'Other samples'}));const nbOrd=(()=>{const a=nonBlood.slice(),idx=a.map((t,i)=>t.pairNo?i:-1).filter(i=>i>=0),pr=idx.map(i=>a[i]).sort((x,y)=>x.pairNo-y.pairNo);idx.forEach((i,k)=>a[i]=pr[k]);return a;})(); /* turn 37: numbered cups in number order (#1 first catch before #2 midstream) */groupCards(nbOrd,t=>t.pairNo||/urine cup/i.test(nonBloodName(t))?'urinecup':nonBloodName(t),true,ob); /* turn 42 */host.appendChild(ob);}
  if(!blood.length&&tbDet.length)host.appendChild(el('section',{class:'blk'},details('Processing & sources',tbDet,{dot:!!confl,cls:'secdx'})));

  // ---- Paperwork ----
  const pw=el('section',{class:'blk'},el('h2',{text:'Paperwork'}));const rows=[];
  const all=blood.concat(nonBlood);const label=t=>numOf.has(t)?'tube '+numOf.get(t):nonBloodName(t).toLowerCase();
  const bag=b=>b.replace(/^BCCDC Biohazard specimen transport bag$/i,'BCCDC biohazard bag').replace(/^specimen transport bag$/i,'transport bag');
  const ll=all.filter(t=>!isBCCDC(t)),bc=all.filter(isBCCDC);
  const nbLabel=t=>/swab/i.test(t.label||'')?'swab ('+t.members.map(m=>shortName(m.unit).replace(/^Chlamydia\/GC /,'')).join(', ')+')':nonBloodName(t).toLowerCase();
  const lst=a=>{const tn=a.filter(t=>numOf.has(t)).map(t=>numOf.get(t)),ob=a.filter(t=>!numOf.has(t)).map(nbLabel);
    const parts=(tn.length?[(tn.length>1?'Tubes ':'Tube ')+tn.join(', ')]:[]).concat(ob);const s=parts.join(', ');return s.charAt(0).toUpperCase()+s.slice(1);};
  if(ll.length){const bags=uniq(ll.flatMap(t=>t.members.map(m=>m.c&&m.c.bag)).filter(Boolean).map(bag));
    rows.push(el('div',{class:'pwrow'},el('div',{class:'pw-h',text:'LifeLabs requisition'}),el('div',{class:'pw-t',text:lst(ll)+' → LifeLabs'+(bags.length?' · '+bags.join(' / '):'')})));}
  if(bc.length){const byF=new Map(),noF=[],byE=new Map();
    for(const t of bc.filter(t=>t.elabReq)){if(!byE.has(t.elabReq))byE.set(t.elabReq,[]);byE.get(t.elabReq).push(t);} // ui2: requisition named by the BCCDC eLab entry
    for(const t of bc.filter(t=>!t.elabReq)){const f=uniq(t.members.map(m=>m.unit.route&&m.unit.route.how!=='lifelabs'?m.unit.route.form:null).concat(t.local&&t.local.form?[H.RF.forms.find(f=>f.id===t.local.form)]:[]));
      if(f.length)for(const x of f){if(!byF.has(x))byF.set(x,[]);byF.get(x).push(t);}else noF.push(t);}
    const bagsOf=ts=>uniq(ts.flatMap(t=>t.members.map(m=>m.c&&m.c.bag)).filter(Boolean).map(bag));
    for(const [f,ts] of byF){const bags=bagsOf(ts);rows.push(el('div',{class:'pwrow'},el('div',{class:'pw-h',text:'BCCDC '+f.title}),el('div',{class:'pw-t',text:lst(ts)+' → drop at LifeLabs (forwarded to BCCDC)'+(bags.length?' · '+bags.join(' / '):'')})));}
    for(const [rq,ts] of byE){const m=rq.match(/^(.*?) - (\S+) (V[\d.]+) \((.*)\)$/);
      rows.push(el('div',{class:'pwrow'},el('div',{class:'pw-h',text:'BCCDC '+(m?m[1].replace(/ Req$/,' requisition')+' ('+m[2]+')':rq)}),el('div',{class:'pw-t',text:lst(ts)+' → drop at LifeLabs (forwarded to BCCDC)'+(ts.some(t=>!t.eb.local)?' · biohazard bag (in the Aptima kit)':'')})));}
    for(const t of noF)rows.push(el('div',{class:'pwrow'},el('div',{class:'pw-h check',text:'BCCDC: confirm requisition'}),el('div',{class:'pw-t',text:lst([t])+' ('+t.members.map(m=>shortName(m.unit)).join(', ')+') → BCCDC. '+
      (t.elabReq?'eLab names the '+(t.elabReq.form?t.elabReq.form.title:t.elabReq.p.eb.requisition)+(t.elabReq.form?', but the test is not listed on it.':'.'):'Requisition not in the app yet.')})));
    for(const t of bc.filter(t=>t.reqConflict))rows.push(el('div',{class:'pwrow'},el('div',{class:'pw-h check',text:'BCCDC: which requisition?'}),el('div',{class:'pw-t',text:lst([t])+' ('+t.members.map(m=>shortName(m.unit)).join(', ')+'): LifeLabs says Serology Screening; BCCDC eLab says Virology Requisition ('+((t.reqConflict.p?t.reqConflict.p:t.reqConflict).eb.requisition.match(/PHRQ_[A-Z]+_\d+F/)||[''])[0]+').'})));}
  const other=uniq(all.flatMap(t=>t.members.map(m=>m.c&&(m.c.form||(m.unit.entry&&m.unit.entry.form)))).filter(f=>f&&!H.RF.formOfName(f)));
  for(const f of other)rows.push(el('div',{class:'pwrow'},el('div',{class:'pw-h',text:f})));
  if(U.rn.some(([,r])=>/initials/i.test(r)))rows.push(el('div',{class:'pw-t',text:'Write your initials and the collection date and time on the requisition.'}));
  // ui2 (2026-10-12, turn 26, K. Williams): Paperwork shows only when useful - more than one requisition/destination, a 'check' row,
  // or an amber paperwork caveat (other than regional order notes). Otherwise its rows + sources go to the plan-level Details & sources.
  const paper=part('paper');const pwCav=paper?[...paper.querySelectorAll(':scope > .caveat')]:[];
  const REGIONAL=/Order notes:|Sunshine Coast|STAT requests/i;const pwWarn=pwCav.filter(c=>!REGIONAL.test(c.textContent));
  const reqRows=rows.filter(r=>r.classList&&r.classList.contains('pwrow'));
  const showPw=reqRows.length>1||rows.some(r=>r.querySelector&&r.querySelector('.pw-h.check'))||pwWarn.length>0;
  const planDet=[];
  /* turn 34 (K. Williams): Paperwork + 'Labelling & sources' hidden. Set SHOW_PAPERWORK=true to restore. Real warnings are not dropped:
     'check' requisition rows, non-regional paperwork caveats and the plan banner are kept in a small amber 'Check requisition' block. */
  const SHOW_PAPERWORK=false;
  if(!SHOW_PAPERWORK){const chk=rows.filter(r=>r.querySelector&&r.querySelector('.pw-h.check'));const ban0=part('banner');const banW=ban0&&ban0.isConnected&&ban0.parentNode===L?[ban0]:[];
    if(chk.length||pwWarn.length||banW.length){const w=el('section',{class:'blk'},el('h2',{text:'Check requisition'}));for(const r of chk)w.appendChild(r);for(const c of pwWarn)w.appendChild(c);for(const b of banW)w.appendChild(b);host.appendChild(w);}
    const lb=part('label');if(paper||lb)host.appendChild(el('section',{class:'blk'},details('Paperwork, labelling & sources (review)',[paper,lb]))); /* review mode only (incl. regional Sunshine Coast STAT order notes) */}
  if(SHOW_PAPERWORK&&showPw){for(const r of rows)pw.appendChild(r);if(paper)pw.appendChild(details('Details & sources',[paper],{dot:pwCav.length>0}));host.appendChild(pw);}
  else if(SHOW_PAPERWORK&&(rows.length||paper))planDet.push(el('div',{class:'dx-sub',text:'Paperwork'}),...rows,paper);
  // ---- Labelling: removed from the plan view (turn 26); wording + sources live in the plan-level Details & sources ----
  const lab=part('label');const keys=Object.keys(U.L||{}).join(' ');
  if(SHOW_PAPERWORK&&(keys||lab)){const bits=[];if(/full name/.test(keys))bits.push('full name');if(/identifier/.test(keys))bits.push('second ID (DOB or health number)');if(/test name/.test(keys))bits.push('test name');
    let line=bits.length?'Every tube: '+bits.join(', ')+'.':'';const f=[...U.byForm.keys()];if(f.length)line+=(line?' ':'')+'BCCDC: 2 matching IDs on tube and requisition.';
    if(nonBlood.some(t=>/swab/i.test(t.label||'')&&t.steps))line+=(line?' ':'')+'Swabs: also the anatomic site and collection date/time (LifeLabs Doc#31847).';
    planDet.push(el('div',{class:'dx-sub',text:'Labelling'}),line?el('div',{class:'pw-t',text:line}):null,lab);}
  const ban=part('banner');if(SHOW_PAPERWORK&&ban&&ban.isConnected&&ban.parentNode===L)planDet.push(ban);
  const pdk=planDet.filter(Boolean);if(pdk.length)host.appendChild(el('section',{class:'blk'},details((showPw?'Labelling':'Labelling, paperwork')+' & sources',pdk,{dot:!showPw&&pwCav.length>0})));
  /* v3.9.1 (K. Williams 2026-12-06): ONE understated 'Flag a discrepancy' button at the bottom of the plan (above References). Hidden until the Google Form
     is configured in js/verification.js. Tap -> full-screen in-app step 1 (tick the tests in THIS plan, shown by display name) -> step 2 (tick the issues)
     -> a link that opens the pre-filled Google Form in a new tab; the nurse only taps Submit there. Nothing is sent by the app; no patient data is used. */
  const flagSection=units=>{const V=root.Verification;if(!V||!(V.CONFIG&&V.CONFIG.FLAG_BUTTON_ENABLED)||!V.formConfigured())return null; /* v3.9.7: hidden while FLAG_BUTTON_ENABLED is false (js/verification.js) */
    const rows=[];const seen=new Set();for(const u of units){const k=shortName(u)+'|'+V.formName(u);if(seen.has(k))continue;seen.add(k);rows.push({u,label:shortName(u)});}
    if(!rows.length)return null;
    const selT=new Set(),selI=new Set();let ov=null;
    const close=()=>{if(ov){ov.remove();ov=null;}};
    const tick=(label,checked,on)=>{const cb=el('input',{type:'checkbox'});cb.checked=checked;cb.addEventListener('change',()=>on(cb.checked));return el('label',{class:'fl-row'},cb,el('span',{text:label}));};
    const draw=step=>{if(!ov)return;const P=ov.querySelector('.flagpanel');P.innerHTML='';
      const n=step===1?selT.size:selI.size;
      P.appendChild(el('div',{class:'fl-top'},el('div',{class:'stephead'},el('div',{class:'step'},el('span',{class:'stepn',text:String(step)}),'Flag a discrepancy'),
        el('div',{class:'stepsub',text:step===1?'Step 1 of 2 · Which tests look wrong? Tick all that apply.':'Step 2 of 2 · What looks wrong? Tick all that apply.'})),
        el('button',{type:'button',class:'fl-x',text:'Close'})));
      P.querySelector('.fl-x').addEventListener('click',close);
      const list=el('div',{class:'fl-list'});
      if(step===1)for(const r of rows)list.appendChild(tick(r.label,selT.has(r.u),c=>{c?selT.add(r.u):selT.delete(r.u);upd();}));
      else for(const i of V.ISSUES)list.appendChild(tick(i,selI.has(i),c=>{c?selI.add(i):selI.delete(i);upd();}));
      P.appendChild(list);
      const bar=el('div',{class:'fl-bar'});
      const note=el('div',{class:'fl-note',text:'Do not include client information. Nothing is sent until you submit the form.'});
      const count=el('div',{class:'fl-count'});
      let go;
      if(step===1){go=el('button',{type:'button',class:'btn primary big',text:'Continue'});go.addEventListener('click',()=>{if(selT.size)draw(2);});
        bar.appendChild(count);bar.appendChild(el('div',{class:'btns'},el('button',{type:'button',class:'btn ghost',text:'Cancel'}),go));bar.querySelector('.ghost').addEventListener('click',close);}
      else{go=el('a',{class:'btn primary big',target:'_blank',rel:'noopener noreferrer',text:'Open form to submit'});
        go.addEventListener('click',e=>{if(go.getAttribute('aria-disabled')==='true')e.preventDefault();});
        bar.appendChild(note);bar.appendChild(count);bar.appendChild(el('div',{class:'btns'},el('button',{type:'button',class:'btn ghost',text:'Back'}),go));bar.querySelector('.ghost').addEventListener('click',()=>draw(1));}
      P.appendChild(bar);
      function upd(){const k=step===1?selT.size:selI.size;
        count.textContent=k?(k+(step===1?(k>1?' tests':' test'):(k>1?' issues':' issue'))+' ticked'):(step===1?'Tick at least one test to continue.':'Tick at least one issue to continue.');
        if(step===1){go.disabled=!k;}
        else{if(k){go.setAttribute('aria-disabled','false');go.classList.remove('dis');go.href=V.flagUrl([...selT],[...selI],V.version,V.today());}
          else{go.setAttribute('aria-disabled','true');go.classList.add('dis');go.removeAttribute('href');}}}
      upd();};
    const open=()=>{close();selT.clear();selI.clear();ov=el('div',{class:'flagov no-print',role:'dialog','aria-modal':'true','aria-label':'Flag a discrepancy'},el('div',{class:'flagpanel'}));host.appendChild(ov);draw(1);ov.scrollTop=0;};
    const b=el('button',{type:'button',class:'flagbtn no-print',text:'Flag a discrepancy'});b.addEventListener('click',open);
    return el('section',{class:'blk flagbar no-print'},el('div',{class:'flagbar-t',text:'Something look wrong or out of date?'}),b);};
  { const pu=uniq(all.flatMap(t=>t.members.map(m=>m.unit)).concat(U.units.filter(u=>u.excludedBy&&!u.coveredBy))).filter(u=>u&&(u.entry||u.chart||u.ids&&u.ids.length));
    const fs=flagSection(pu);if(fs)host.appendChild(fs); }
  { const TR=root.TubeRules||{};const lk=(u,t)=>u?el('li',{},el('a',{href:u,target:'_blank',rel:'noopener',text:t})):null; // turn 43: References (always shown)
    // t289 (K. Williams 2026-10-27): BCCDC STI Quick Reference in always-shown References (resources at bottom of collection guide)
    const bccdcSti='https://www.bccdc.ca/resource-gallery/Documents/Communicable-Disease-Manual/Chapter%205%20-%20STI/STI%20screening%20and%20testing%20table.pdf';
    host.appendChild(el('section',{class:'blk refs'},el('div',{class:'refs-h',text:'References'}),el('ul',{class:'refs-l'},lk(TR.chartUrl,'LifeLabs Quick Reference Collection Chart (tube sharing)'),lk(TR.orderOfDrawUrl,'LifeLabs Order of Draw and Fill Level'),lk(bccdcSti,'BCCDC Quick Reference STI Screening and Testing Guide')))); }
  host.appendChild(el('div',{class:'foot',text:'Prototype - verify against LifeLabs/BCCDC. Sources: tap a test name'+(REVIEW?' or Details.':'.')}));
  // anything the legacy renderer produced that has not been placed yet goes in a final expander (should be empty)
  const tcard=part('tests');if(tcard&&!tcard.querySelector('.test-line'))tcard.remove();
  const left=[...L.children];
  if(left.length)host.appendChild(details('Other details',left,{cls:'secdx'}));
  v3911Cleanup(host);
  v3912(host);
  deglyph(host);
  return res;}

CS.render=render;CS.renderPlan=render;
/* v3.9.12 (K. Williams 2026-12-16): display copy-edits, standard storage wording, collection-instruction links.
   Display only. The corrections come from collection-src/copy_edits.json (validated by tools/build_collection_data.py,
   embedded as CollectionData.copyEdits). Source text in the data files is unchanged. */
const V3912_CE=((root.CollectionData||{}).copyEdits)||{edits:[],displayRules:[],storageWording:{items:[]}};
function v3912EntryIds(card){ // collection entry ids shown on this card (from its LifeLabs/eLab links and test names)
  const CD=root.CollectionData||{entries:[]};const hrefs=[...card.querySelectorAll('a')].map(a=>a.getAttribute('href')||'');
  return CD.entries.filter(e=>e.sourceUrl&&hrefs.includes(e.sourceUrl)).map(e=>e.id);}
function v3912Nodes(scope){const w=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);const out=[];let n;while((n=w.nextNode()))out.push(n);return out;}
function v3912Replace(scope,orig,corr){let n=0;for(const t of v3912Nodes(scope)){if(t.nodeValue.includes(orig)){t.nodeValue=t.nodeValue.split(orig).join(corr);n++;}}return n;}
function v3912CopyEdits(card,face,det){
  const ids=v3912EntryIds(card);
  for(const e of V3912_CE.edits||[]){
    if(!ids.includes(e.entry))continue;
    const scopes=[];if(e.scope!=='details')scopes.push(face);if(e.scope!=='face'&&det)scopes.push([det]);
    for(const sc of scopes){
      if(e.joinNext){ // rejoin a sentence split across two list items by a source line break
        for(const li of sc.flatMap(x=>[...(x.matches&&x.matches('li')?[x]:[]),...x.querySelectorAll('li')])){
          const nx=li.nextElementSibling;
          if(li.textContent.trim()===e.original&&nx&&nx.tagName==='LI'&&nx.textContent.trim()===e.joinNext){li.textContent=e.corrected;nx.remove();}}
        continue;}
      for(const x of sc)v3912Replace(x,e.original,e.corrected);}}
  for(const e of V3912_CE.displayRules||[]){
    if(!ids.includes(e.entry))continue;
    const sc=e.scope==='details'?(det?[det]:[]):face;
    for(const x of sc)v3912Replace(x,e.original,e.corrected);}}
function v3912Storage(face){ // card-face storage/handling line: standard plain wording, no numeric ranges
  const items=((V3912_CE.storageWording||{}).items||[]).slice().sort((a,b)=>b.original.length-a.original.length);
  for(const x of face)for(const h of [...(x.matches&&x.matches('.tc-hand,.tc-prep')?[x]:[]),...x.querySelectorAll('.tc-hand,.tc-prep')]){
    if(h.children.length)continue;const t=h.textContent.trim();
    for(const e of items){
      if(t===e.original){h.textContent=e.corrected;h.setAttribute('data-v3912storage',e.original);break;}
      const i=t.lastIndexOf(', '+e.original.toLowerCase());
      if(e.original==='Room temp'&&i>=0&&i+e.original.length+2===t.length){h.textContent=t.slice(0,i)+', '+e.corrected.toLowerCase();h.setAttribute('data-v3912storage',e.original);break;}}}}
/* standing rule (K. Williams 2026-12-16): if a collection-instructions document exists for a test, the card face links it.
   URLs checked HTTP 200 on 2026-12-16 (see reports). Keyed by the card's LifeLabs test page URL. */
const V3912_DOC_LINKS=[
 {pages:['HELICOBACTER-PYLORI-STOOL-AG-Lower-Mainland'],label:'Patient collection instructions – H. pylori stool',url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2019/01/Stool-Helicobacter-Pylori-Stool-Antigen-English.pdf'},
 {pages:['C-DIFFICILE-MOLECULAR-ASSAY-Lower-Mainland','INFECTIOUS-DIARRHEA-PANEL-Lower-Mainland'],label:'Patient collection instructions – stool fecal swab',url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2022/09/Stool-Fecal-Swab-English.pdf'},
 {pages:['C-S-SPUTUM-Lower-Mainland'],label:'Patient collection instructions – sputum',url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2018/09/Sputum-TB-AFB-Cytology-CandS.pdf'},
 {pages:['IMMUNOCHEMICAL-FECAL-OCCULT-BLOOD-Lower-Mainland'],label:'Patient collection instructions – FIT',url:'https://www.bccancer.bc.ca/screening/Documents/FIT-Instructions.pdf'},
 {pages:['C-S-URINE-Lower-Mainland','C-S-URINE-IF-INDICATED-Lower-Mainland','URINE-MACROSCOPIC-Lower-Mainland','URINE-MICROSCOPIC-Lower-Mainland','URINE-MICROSCOPIC-IF-INDICATED-Lower-Mainland'],label:'Patient collection instructions – urine C&S',url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2018/09/Urine-TB-AFB-C_S-06-08.pdf'},
 {pages:['CHLAMYDIA--GC-DNA-ASSAY---URINE-Lower-Mainland','TRICHOMONAS-URINE-Lower-Mainland'],label:'Patient collection instructions – urine CT/GC/Trichomonas',url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2019/01/Urine-Chlamydia-Gonorrhea-Trichomonas.pdf'},
 {pages:['CHLAMYDIA-AND-GONORRHOEA-NON-GENITAL-SITE-Lower-Mainland','CHLAMYDIA-and-GC-Lower-Mainland'],label:'LifeLabs collection instructions – Chlamydia/GC',url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2020/02/Chlamydia-and-gonorrhea-Collection-Instructions-LifeLabs-BC.pdf'},
 // v3.9.13 (K. Williams 2026-12-16): LifeLabs fasting preparation sheet; v3.9.15: + Insulin fasting (LifeLabs: "Fasting Glucose test is included.") Doc.#53520 'Patient Instructions - Blood Tests: Lipids and Glucose'
 {pages:['GLUCOSE-FASTING-Lower-Mainland','LIPID-PROFILE-FULL-Lower-Mainland','INSULIN-2h-pc-Lower-Mainland','INSULIN-FASTING-Lower-Mainland'],labels:['Follow-up Lipid Profile – LifeLabs test directory','Follow-up Lipid Profile'],label:'Patient preparation instructions – Fasting, glucose and lipids (LifeLabs)',url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2019/03/Blood-Tests-Lipids-and-Glucose-English.pdf'},];
function v3912DocLinks(card){
  // a grouped card (.tgrp) lists several tests, each in its own .tl-body: link documents per test line
  const units=card.classList.contains('tgrp')?[...card.querySelectorAll('.tl-body')]:[card];
  for(const u of units){
    const kids=[...u.children];
    const hrefs=[...u.querySelectorAll('.tc-tests a')].map(a=>a.getAttribute('href')||'');
    const have=new Set([...u.querySelectorAll('a')].filter(a=>!a.closest('details')).map(a=>a.getAttribute('href')));
    const anchor=kids.filter(x=>x.classList&&x.classList.contains('tc-tests')).pop();if(!anchor)continue;
    let after=anchor;
    while(after.nextElementSibling&&after.nextElementSibling.classList.contains('tc-doc'))after=after.nextElementSibling;
    const texts=[...u.querySelectorAll('.tc-tests a')].map(a=>a.textContent.trim());
    for(const d of V3912_DOC_LINKS){if(!d.pages.some(p=>hrefs.some(h=>h.endsWith('/'+p)))&&!(d.labels||[]).some(l=>texts.includes(l)))continue;if(have.has(d.url))continue;
      const div=el('div',{class:'tc-kit tc-doc'},el('a',{href:d.url,target:'_blank',rel:'noopener noreferrer',text:d.label}));
      after.after(div);after=div;have.add(d.url);}}
  // v3.9.14: a grouped card (.tgrp) links documents per test line; the fasting preparation sheet must not appear twice on one card
  if(card.classList.contains('tgrp')){const seen=new Set();
    for(const x of [...card.querySelectorAll('.tl-body .tc-doc')]){const a2=x.querySelector('a');const h=a2&&a2.getAttribute('href');if(!h)continue;
      if(seen.has(h)&&/Blood-Tests-Lipids-and-Glucose-English\.pdf/.test(h))x.remove();else seen.add(h);}} // only the fasting preparation sheet is de-duplicated
}
/* v3.9.17 (Katch QA audit): remove repeated lines and repeated document links on one card face.
   - fasting: "Patient must fast for a minimum of 8-12 hours." (Insulin fasting) repeats "A fasting interval of at least 8-12 hours must precede this test."
   - cortisol: "Seat excited or out-of-breath patients for 20 minutes before ..." in two LifeLabs wordings
   - AM/PM cortisol interval sentence in two wordings
   - the same link (same href) twice on one card face (e.g. grouped urine cards, GTT notices) */
const V3917_SAME=[['Patient must fast for a minimum of 8-12 hours.','A fasting interval of at least 8-12 hours must precede this test.'],
  ['Seat excited or out-of-breath patients for 20 minutes before collecting specimen.',null],
  ['If ordered with an AM Cortisol, the PM Cortisol must be collected a minimum 6 hours apart, preferably 8 hours apart, but not more than 24 hours apart, unless specifically requested by medical practitioner.',null]];
function v3917Dedup(host){
  const faces=[...host.querySelectorAll('.tcard')];
  for(const card0 of faces){
   const scopes=card0.classList.contains('tgrp')?[...card0.querySelectorAll('.tl-body')]:[card0];
   for(const card of scopes.concat(card0.classList.contains('tgrp')?[card0]:[])){
    const linksOnly=card===card0&&card0.classList.contains('tgrp');
    if(linksOnly){const hs=new Set();
      for(const a of [...card.querySelectorAll('a[href]')].filter(a=>!a.closest('details'))){const h=a.getAttribute('href');
        if(a.classList.contains('tn')){hs.add(h);continue;}
        if(hs.has(h)){const box=a.parentElement;if(box&&box!==card&&box.children.length===1&&!box.classList.contains('tc-tests'))box.remove();else a.remove();}
        else hs.add(h);}
      continue;}
    const lines=[...card.querySelectorAll('.tc-prep,.tc-kit')].filter(x=>!x.closest('details'));
    const txt=x=>x.textContent.trim();
    // exact duplicates
    const seen=new Set();for(const x of lines){const t=txt(x);if(x.querySelector('a'))continue;if(seen.has(t))x.remove();else seen.add(t);}
    const live=lines.filter(x=>x.isConnected);
    // fasting near-duplicate
    const g=live.find(x=>txt(x)==='A fasting interval of at least 8-12 hours must precede this test.');
    if(g)for(const x of live)if(txt(x)==='Patient must fast for a minimum of 8-12 hours.')x.remove();
    // seat excited: keep the first wording
    const seat=live.filter(x=>x.isConnected&&/^Seat excited or out-of-breath patients for 20 minutes before/.test(txt(x)));
    for(const x of seat.slice(1))x.remove();
    // AM/PM interval sentence twice
    const apart=live.filter(x=>x.isConnected&&/Cortisol must be collected a minimum 6 hours apart/.test(txt(x)));
    for(const x of apart.slice(1))x.remove();
    // repeated links on the same card face
    const hs=new Set();
    for(const a of [...card.querySelectorAll('a[href]')].filter(a=>!a.closest('details'))){const h=a.getAttribute('href');
      if(a.classList.contains('tn')){hs.add(h);continue;}
      if(hs.has(h)){const box=a.parentElement;if(box&&box!==card&&box.children.length===1&&!box.classList.contains('tc-tests'))box.remove();else a.remove();}
      else hs.add(h);}
   }
  }
  // v3.9.17: GTT notice + a fasting blood card: the fasting preparation sheet is linked once (keep it on the tube card)
  {const F=/Blood-Tests-Lipids-and-Glucose-English\.pdf/;
   const onCard=[...host.querySelectorAll('.tcard a[href]')].some(a=>!a.closest('details')&&F.test(a.getAttribute('href')));
   if(onCard)for(const a of [...host.querySelectorAll('a[href]')].filter(a=>!a.closest('details')&&!a.closest('.tcard')&&F.test(a.getAttribute('href')))){const box=a.parentElement;if(box&&box!==host&&box.children.length===1)box.remove();else a.remove();}}
  // links repeated outside cards (GTT "no collection info" notices: test directory, fasting sheet)
  const hs=new Set();
  for(const a of [...host.querySelectorAll('a[href]')].filter(a=>!a.closest('details')&&!a.closest('.tcard'))){const h=a.getAttribute('href');
    if(hs.has(h)&&!/Quick-Reference-Collection-Chart|ORDER-OF-DRAW|STI%20screening/i.test(h)){const box=a.parentElement;if(box&&box!==host&&box.children.length===1)box.remove();else a.remove();}
    else hs.add(h);}
}
/* v3.9.17: Vaginitis - initial (BCCDC eLab) card face: plain-word storage. The numeric stability line stays in Details. */
function v3917VagStorage(host){
  for(const card of host.querySelectorAll('.tcard'))for(const x of [...card.children]){
    if(x.tagName==='DETAILS')continue;
    if(x.classList.contains('tc-kit')&&/^Specimen is stable at 2-8 C for up to 24 hours\.?$/.test(x.textContent.trim()))x.remove();}
}
function v3912(host){
  for(const card of host.querySelectorAll('.tcard')){
    const face=[...card.children].filter(x=>x.tagName!=='DETAILS');const det=card.querySelector('details');
    v3912CopyEdits(card,face,det);
    v3912Storage(face);
    v3912DocLinks(card);}
  v3913GttLinks(host);
  v3917VagStorage(host);v3917Dedup(host);}
/* v3.9.13: GTT tests have no collection card (shown as 'no collection info in the app'); link the preparation sheet on that notice.
   The 50 g gestational screen is not covered by the sheet, so it is not linked. */
const V3913_GTT=['GTT - gestational confirmation (75 g)','GTT - non-gestational'];
const V3913_FAST_DOC=V3912_DOC_LINKS.find(d=>/Blood-Tests-Lipids-and-Glucose-English\.pdf/.test(d.url));
function v3913GttLinks(host){if(!V3913_FAST_DOC)return;
  for(const a of host.querySelectorAll('.ask')){const h=a.querySelector('.ask-h');if(!h)continue;
    const nm=h.textContent.replace(/: no collection info in the app$/,'').trim();
    if(!V3913_GTT.includes(nm)||a.querySelector('a[href="'+V3913_FAST_DOC.url+'"]'))continue;
    const t=a.querySelector('.ask-t')||a;
    t.after(el('div',{class:'ask-t tc-doc'},el('a',{href:V3913_FAST_DOC.url,target:'_blank',rel:'noopener noreferrer',text:V3913_FAST_DOC.label})));}}

})(typeof self!=='undefined'?self:this);
