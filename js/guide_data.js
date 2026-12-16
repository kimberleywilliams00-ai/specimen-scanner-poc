/* ui2 draft (2026-10-11): collection guides and patient instruction sheets - a THIRD source type, separate from the LifeLabs Lab Test
   Information entries (collection_data.js) and the BCCDC eLab Handbook entries (elab_data.js). PDFs supplied by K. Williams 2026-10-11;
   the PDFs are NOT published. Every string below is copied verbatim and checked by tools/check_guides.js against
   collection-src/guides/<id>.txt (pdftotext -raw + -layout of that PDF). Fields that are not printed on the document are null.
   Used ONLY for specimen collection/handling facts (kit, site steps, patient prep, sharing, storage) - never to decide what to order.
   url: a web address printed/linked in the PDF for THIS document (none of these documents prints its own address). */
(function(root){'use strict';
const G={source:'Collection guides and patient instructions (supplied by K. Williams, 2026-10-11)', lastChecked:'2026-10-11', entries:[
 {id:'ll_doc38123', kind:'patient', issuer:'LifeLabs', issuerBasis:'LifeLabs logo printed on each page (image, not text)', title:'Patient Instruction - Urine - Chlamydia GC Trichomonas or Mycoplasma genitalium',
  heading:'Urine for Chlamydia trachomatis(CT), Neisseria gonorrhoeae (GC),Trichomonas vaginalis or Mycoplasma genitalium',
  docNumber:'Doc.#38123', version:'Ver 3.0', date:null, url:null, dictIds:['ct_ng_urine','urine_trich'],
  steps:['Do not urinate for 1 hour before collection.',
   'The container provided by the laboratory has the 30 mL level marked on it. Collect the first 30 mL of urine passed. It is important to collect the first part of the urine stream.',
   'Mid-stream urine is unacceptable.',
   'Providing more than 60 mL of urine will affect the test results.',
   'If more than 60 mL is collected, wait 1 hour and recollect another urine specimen.',
   'Label the container with your name, date of birth, and the date of collection.'],
  storage:['Refrigerate and bring the container to the laboratory the same day as collection.']},
 {id:'ll_doc38130', kind:'patient', issuer:'LifeLabs', issuerBasis:'LifeLabs logo printed on each page (image, not text)', title:'Patient Instruction - Urine - CS or TB AFB', heading:'Urine for C&S or TB/AFB',
  docNumber:'Doc.#38130', version:'Ver 3.0', date:null, url:null, dictIds:['culture_urine','urine_macro_culture'],
  steps:['Upon rising or at any time, collect urine in the C&S container provided.','Wash and dry hands.',
   'Begin urinating into the toilet. Without stopping the flow of urine, place the container in the urine stream, pass enough urine into the container to fill it half full and remove the container before the urine stops flowing.',
   'A minimum of 20mL is required.',
   'Close the container tightly, taking care not to touch the rim or the inside of the container with your fingers.',
   'Label the container with your name, date of birth, and the date of collection.'],
  storage:['Refrigerate and bring specimen to the laboratory on the same day of collection. If the specimen is collected overnight, return to the laboratory as soon as possible in the morning. Delays may affect test results.']},
 /* turn 12 (2026-10-11): LifeLabs patient instruction sheet, PDF supplied by K. Williams (Word 2023-09-15 metadata; no date printed). */
 {id:'ll_doc69362', kind:'patient', issuer:'LifeLabs', issuerBasis:'LifeLabs logo printed on the page (image, not text)', title:'Stool Fecal Swab for Infectious Diarrhea and C.difficile',
  heading:'Copan Fecal Swab for Infectious Diarrhea and C. difficile Collection Instructions', docNumber:'Doc.#69362', version:'Ver 2.0', date:null, url:null,
  dictIds:['c_diff','stool_culture','stool_op'], kit:'Copan Fecal Swab',
  warning:'Warning: Do not pour out or drink the liquid.',
  steps:['Urinate into the toilet if needed. Collect stool in a clean container or place plastic wrap over the toilet bowl and pass stool onto plastic wrap. Do not let urine, water or toilet paper touch the stool specimen.',
   'Peel the packaging open and remove the swab. Do not touch the swab tip.',
   'Collect a small amount of stool by inserting the tip of the swab into the stool specimen while rotating it. Bloody, slimy, or liquid portions of the stool should be selected.',
   'Open the tube. Do not pour out the liquid preservative. Put the swab into the tube and check to make sure you have not exceeded the max fill line.',
   'Press the tip of the swab against the side of the tube so the stool comes off and goes into the liquid. Break off the swab shaft at the marked breakpoint. Tighten cap securely and shake to mix.',
   'If you were not given a label, write your Name, Date of Birth or Health Card Number, and Date and Time of collection on the container.'],
  storage:['Refrigerate specimen and return it to the lab on the same day of collection. If the specimen is collected overnight, return it to the lab as soon as possible in the morning. Delays may affect test results.']},
 /* turn 14 (2026-10-11): BC Guidelines web page (URL supplied by K. Williams), fetched 2026-10-11. Reference for the one-swab rule only
    (dictIds empty: not shown as a collection guide). */
 {id:'bc_gpac_infectious_diarrhea', kind:'reference', issuer:'Guidelines and Protocols Advisory Committee', title:'Infectious Diarrhea - Guideline for Investigation',
  date:'Revised Date: October 27, 2022', url:'https://www2.gov.bc.ca/gov/content?id=9C231B7C58E54FF4999A2B52AD396043',
  issuerNote:'BC Guidelines (Government of B.C. web page); fetched 2026-10-11', dictIds:[],
  share:['If IDP, stool culture or O&P are added on the same requisition, only the IDP will be performed.','Only one specimen is required.']},
 /* turn 17 (2026-10-11): BC Cancer colon screening patient sheet (PDF supplied by K. Williams; "Version: May 2026"). Pictorial steps -
    only the printed text is used. */
 {id:'bccancer_fit_instructions', kind:'patient', issuer:'BC Cancer', issuerBasis:'BC Cancer Colon Screening logo (image) and "authorized by BC Cancer" printed on the sheet',
  title:'FIT Instructions', heading:'Fecal Immunochemical Test Instructions', docNumber:null, version:'Version: May 2026', date:null, url:null,
  dictIds:['fit'], kit:null,
  steps:['No dietary restrictions or preparations needed.','Be careful not to spill the liquid inside the tube.','Be careful not to smear poop on the outside of the tube.',
   'Write your collection date and return sample within 7 days.','Make sure to cover the grooved tip of the stick with poop.'],
  storage:['Do not store in the freezer.','Make sure your test is returned to the lab within 7 days of sample collection.'],
  invalid:['It is returned after 7 days','The sample freezes or gets too hot','Too much poop is collected','Poop touches pee or toilet water']},
 {id:'ll_doc49222', kind:'patient', issuer:'LifeLabs', issuerBasis:'LifeLabs logo printed on each page (image, not text)', title:'Swab - CTGC or Trichomonas Self Collected Vaginal Swabs',
  heading:'Self-Collected Vaginal Swab – for CTGC or Trichomonas Testing', docNumber:'Doc.#49222', version:'Ver 2.0', date:null, url:null,
  dictIds:['ct_gc_trich_self'], kit:'Aptima Multitest Swab', // v3.9.5: + the CT/GC/Trich self-collected page (same Doc.#49222: 'All 3 tests can be performed from a single swab.')
  // t228: named by the LifeLabs TRICHOMONAS SELF COLLECTED VAGINAL SWAB page
  share:['All 3 tests can be performed from a single swab.'],
  steps:['Carefully insert the swab into the vagina about 2 inches (5 cm) past the introitus and gently rotate the swab for 10 to 30 seconds.',
   'Immediately place the swab into the transport tube so that the score line is at the top of the tube.',
   'Carefully break the swab shaft at the score line against the side of the tube.','Tightly screw the cap onto the tube.',
   'Label the tube with your name, date of birth, and date of collection. Unlabelled specimens will not be tested.'],
  storage:['Swab may be stored refrigerated or at room temperature.']},
 {id:'ll_doc31847', kind:'guide', issuer:'LifeLabs', issuerBasis:'LifeLabs logo printed on each page (image, not text)', title:'Chlamydia and Gonorrhea Collection Instructions', docNumber:'Doc#31847', version:'Ver 5.0', date:null, url:null,
  dictIds:['ct_ng_urine','ct_ng_vaginal','ct_ng_cervix','ct_ng_urethra','ct_ng_rectal','ct_ng_throat','urine_trich','trich_cervix','trich_vaginal','trich_urethra'], // v3.9.5: Trichomonas swab sites
  share:['Chlamydia, Gonorrhea and Trichomonas nucleic acid amplification testing can be performed from a single APTIMA swab or urine specimen.'],
  sites:{
   ct_ng_vaginal:{site:'Vagina – Nucleic Acid Amplification Testing (NAAT)', device:['Small swab with pink shaft for collecting specimen','Swab Specimen Transport Tube'],
    steps:['Insert the pink swab into the vagina 3-5 cm past the introitus and rotate gently for 10-30 seconds, touching the vaginal walls, to collect the specimen','Remove the cap from the transport tube','Place the pink swab into the tube','Break the shaft at the scored line and discard the top portion; recap the tube'],
    comments:['Swab may be self-collected (in a clinical setting) by patient.']},
   ct_ng_cervix:{site:'Cervix – Nucleic Acid Amplification Testing (NAAT)', device:['Large swab with white shaft for cleaning. Discard and do not submit to laboratory','Small swab with blue shaft for collecting specimen','Swab specimen Transport Tube'],
    steps:['Use the white swab to remove excess cervical mucus, then discard','Insert the blue swab into the cervical canal and rotate gently for 10-30 seconds to collect the specimen','Remove the cap from the transport tube','Place the blue swab into the tube','Break the shaft at the scored line and discard the top portion; recap the tube'],
    comments:['If a specimen for Pap testing is being collected at the same time, collect the NAAT specimen before the Pap specimen.']},
   ct_ng_urethra:{site:'Urethra - Nucleic Acid Amplification Testing (NAAT)', device:['Large swab with white shaft - DISCARD','Small swab with blue shaft for collecting specimen','Swab specimen Transport Tube'],
    steps:['Insert the blue swab 2-4 cm into the urethra, rotating gently, to collect the specimen','Remove the cap from the transport tube','Place the blue shaft swab into the tube','Break shaft at the scored line and discard the top portion; recap the tube'],
    comments:['Patient should not have urinated for at least 1 hour before specimen collection.']},
   ct_ng_urine:{site:'Urine – Nucleic Acid Amplification (NAAT)', device:['Orange top sterile container'],
    steps:['Collect the first 20-30 mL of voided urine (NOT midstream)'],
    comments:['Patient should avoid urination for 1 hour before specimen collection.','If more than 60mL is collected, wait 1 hour and recollect another urine specimen.']},
   ct_ng_rectal:{site:'Rectum - Nucleic Acid Amplification (NAAT)', device:['Small swab with pink shaft for collecting specimen','Swab Specimen Transport Tube'],
    steps:['Insert the pink swab through the rectal sphincter 2-3 cm. Gently rotate the swab, touching the walls of the rectum, to collect the specimen.','Remove the cap from the transport tube','Place the pink swab into the tube','Break the shaft at the scored line and discard the top portion; recap the tube'],
    comments:[]},
   ct_ng_throat:{site:'Throat - Nucleic Acid Amplification (NAAT)', device:['Small swab with pink shaft for collecting specimen','Swab Specimen Transport Tube'],
    steps:['Use the pink swab to collect the specimen from the back of the throat without touching the teeth, cheeks, gums, or tongue.','Remove the cap from the transport tube','Place the pink swab into the tube','Break the shaft at the scored line and discard the top portion; recap the tube'],
    comments:[]}},
  labelling:['Patient’s full name (first and last name)','Date of birth or Personal Health Number (PHN)','Specific anatomic site','Date and time of collection'],
  storage:['Store swabs at room temperature.','Store urines refrigerated.','Transport to the lab immediately. Urine specimens received at the lab greater than one day after collection will be rejected.'],
  timeLimits:[{ids:['ct_ng_urine','urine_trich'],text:'Urine specimens received at the lab greater than one day after collection will be rejected.'}],
  share:['Chlamydia, Gonorrhea and Trichomonas nucleic acid amplification testing can be performed from a single APTIMA swab or urine specimen.'],
  comments:['Chlamydia and Gonorrhea testing is performed by nucleic acid amplification testing (NAAT). Do not use COPAN (blue top) swab for NAAT testing.',
   'APTIMA swabs are only for nucleic acid amplification testing (NAAT) – these swabs are not suitable for culture.']},
 {id:'ll_doc31971', kind:'guide', issuer:'LifeLabs', title:'Microbiology Swab and Collection Containers', docNumber:'Doc#31971', version:'Ver: 13.0', date:'Effective: 2026-06-16', url:null,
  links:[{text:'Clinic and Healthcare Provider Supply Requisition', url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2023/10/64253-Healthcare-Provider-Client-Order-Form.pdf'}],
  dictIds:['ct_ng_urine','ct_ng_vaginal','ct_ng_cervix','ct_ng_urethra','ct_ng_rectal','ct_ng_throat','urine_trich','culture_urine','urine_macro_culture','culture_throat'],
  kits:{
   // t228: C&S THROAT page names no container (Specimen Type: Swab) - this LifeLabs containers sheet is the only LifeLabs source naming one
   culturette:{name:'Culturette – Copan Gel Amies Single Plastic Swab', use:'Routine Bacterial Culture for throats, wounds, vagina, etc.', not:'Not for Chlamydia/GC/Trichomonas PCR/NAAT', ids:['culture_throat']},
   unisex:{name:'Aptima Unisex Swab (MALE/FEMALE) and Specimen Transport Tube', use:'For collection of cervix and urethra specimens for Chlamydia/GC/Trichomonas/Mycoplasma', not:'Not for bacterial culture', ids:['ct_ng_cervix','ct_ng_urethra']},
   multitest:{name:'Aptima Multitest Swab and Specimen Transport Tube', use:'For collection of vaginal, throat, eye and rectal specimens for Chlamydia/GC/Trichomonas/Mycoplasma', not:'Not for bacterial culture', ids:['ct_ng_vaginal','ct_ng_rectal','ct_ng_throat']},
   urine:{name:'Sterile Urine Container (100 mL)', use:'For the collection of urine, sputum or other liquid specimens. Including urine specimens for Chlamydia/GC/Trichomonas/ Mycoplasma testing.', ids:['ct_ng_urine','urine_trich','culture_urine','urine_macro_culture']},
   boric:{name:'Urine Preservative/Boric Acid Tube – Urine Culture Only', not:'Do not use for urine macroscopic or microscopic', ids:['culture_urine','urine_macro_culture']}}},
 {id:'ll_genital_guide', kind:'guide', issuer:null, issuerNote:'no issuer, document number or date printed; listed under "Healthcare providers information" on the LifeLabs CHLAMYDIA and GC page',
  title:'Clinician’s guide to sample collection for GENITAL sites', docNumber:null, version:null, date:null, url:null,
  dictIds:['ct_ng_vaginal','ct_ng_cervix','ct_ng_urethra','ct_ng_urine','urine_trich','trich_cervix','trich_vaginal','trich_urethra'],
  rows:[{order:'Genital Chlamydia and Gonorrhea (NAAT)', cells:['APTIMA Unisex Swab: Cervical (F) Urethral (M)','APTIMA Multitest Swab: Vaginal Self Collected (F)','Sterile Orange Top: Urine (F & M)']},
   {order:'Trichomonas (NAAT)', cells:['APTIMA Unisex Swab: Cervical (F) Urethral (M)','APTIMA Multitest Swab: Vaginal Self Collected (F)','Sterile Orange Top: Urine (F & M)']},
   {order:'Genital Chlamydia, Gonorrhea and Trichomonas (NAAT)', cells:['APTIMA Unisex Swab: Cervical (F) Urethral (M)','APTIMA Multitest Swab: Vaginal Self Collected (F)','Sterile Orange Top: Urine (F & M)']}],
  verbatim:['APTIMA Unisex Swab','APTIMA Multitest Swab','Sterile Orange Top','Cervical (F)','Urethral (M)','Vaginal Self Collected (F)','Urine (F & M)','Trichomonas','Chlamydia and Gonorrhea','Chlamydia, Gonorrhea and','Trichomonas (NAAT)','F = female']},
 /* turn 11 (2026-10-11): eLab Handbook entry of ANOTHER lab (BC Children's & Women's Health Centre laboratory, PHSA eLab Handbook public
    view, printed from Safari by K. Williams). Reference only - community GC cultures go to LifeLabs (LifeLabs GC CULTURE page applies). */
 {id:'cw_elab_gc_culture', kind:'elab-other-lab', issuer:'Children\'s & Women\'s Health Centre of British Columbia - Laboratory',
  title:'Gonorrhea Culture', docNumber:null, version:null, date:'Last Changed Thursday, November 10, 2022', url:'www.elabhandbook.info/phsa',
  issuerNote:'PHSA eLab Handbook (name from the page logo and PDF title), public view; BC Children\'s Hospital / BC Women\'s logos and LM LABS printed on the page; handbook home, not a per-test link',
  scopeNote:'Reference only: this is the BC Children\'s & Women\'s hospital laboratory entry, not the lab community GC cultures go to (LifeLabs). The LifeLabs GC CULTURE page is used for the collection plan.',
  dictIds:['gc_culture_cervix','gc_culture_urethra','gc_culture_throat','gc_culture_rectum','gc_culture_other'],
  alternateNames:'Neisseria gonorrhoeae, GC, STD, cervicitis, PID', testIncludes:'Gram stain and bacterial culture for GC',
  quickTip:'For patients >13 years, Neisseria gonorrhoeae/ Chlamydia trachomatis nucleic acid test (NAT) is the method of choice for cervical, urethral, urine specimens.',
  timeAccepted:'Daily 24 hours', requisition:'Med_Services Lab_Req - OUTPATIENT - CW 00051975', turnaround:'3 days',
  specimenRows:[
   {specimen:'Cervix swab', container:'Culture swab (clear transport) or sterile container with screw cap', collection:'Recommended for treatment failure. If suspected sexual abuse/assault also submit a BDMAX UVE Specimen Collection Kit.'},
   {specimen:'Urethra swab', container:'Culture swab (clear transport medium)', collection:'Recommended for treatment failure.'},
   {specimen:'Vaginal swab', container:'Charcoal or clear transport medium', collection:'Vaginal swabs, rather than cervix swabs, should be collected on patients < 13 years.'},
   {specimen:'Rectal swab', container:'Culture swab (clear transport medium)', collection:null},
   {specimen:'Throat swab', container:'Culture swab (clear transport medium)', collection:null},
   {specimen:'Vaginal vault', container:'Culture swab (clear transport medium)', collection:null}],
  volume:'Optimal: N/A', volumeMin:'Min: N/A',
  storage:['Deliver specimen to laboratory IMMEDIATELY after collection. If immediate delivery is not possible, keep sample at room temperature. Specimen is stable at room temperature for up to 24 hours. Do not refrigerate.'],
  noFridge:'Do not refrigerate.', stableRT:'Specimen is stable at room temperature for up to 24 hours.',
  transport:'Transport specimen by porter to room 2G3 during business hours and Department of Pathology Room 2J17 during non-business hours.',
  additionalInfo:'Specimens from suspected sexual abuse/assault patients must be hand delivered to the Microbiology laboratory (Room 2G3)between the hours of 0800-2300 Monday to Friday, 0800-2000 Saturday/Sunday or statutory holidays.'},
 // t289 (K. Williams 2026-10-27): PDF URL for this guide — same links[] / url pattern as ll_doc31971 / bccancer_cervix_selfscreen (clickable in Details).
 {id:'bccdc_sti_quickref', kind:'guide', issuer:'BCCDC', title:'Quick Reference STI Screening and Testing Guide', docNumber:null, version:null, date:'May 2026',
  url:'https://www.bccdc.ca/resource-gallery/Documents/Communicable-Disease-Manual/Chapter%205%20-%20STI/STI%20screening%20and%20testing%20table.pdf',
  links:[{text:'BCCDC Quick Reference STI Screening and Testing Guide (PDF)', url:'https://www.bccdc.ca/resource-gallery/Documents/Communicable-Disease-Manual/Chapter%205%20-%20STI/STI%20screening%20and%20testing%20table.pdf'}],
  supersededNote:'K. Williams 2026-10-11: the guide\'s text says Unisex swab but its photo shows a Multitest swab - its "Unisex" wording is treated as superseded. For BCCDC-bound CT/GC samples the BCCDC eLab Handbook entry applies.',
  scopeNote:'Used ONLY for specimen collection facts (site, specimen type, kit). Its screening/testing recommendations are not used by this app.',
  dictIds:['ct_ng_urine','ct_ng_vaginal','ct_ng_rectal','ct_ng_throat','urine_trich','hiv_serology','syphilis','gc_culture_cervix','gc_culture_urethra','gc_culture_throat','gc_culture_rectum','gc_culture_other','vaginitis_initial'] /* t228d: + vaginitis_initial (BV & yeast row) */,
  intro:'For BCCDC Public Health Laboratory (PHL) specimen collection instructions, refer to the eLab Handbook.',
  kits:{
   ct_swab:{test:'Chlamydia & Gonorrhea (CT/GC NAAT)', sites:'Throat Vagina Rectum', kit:'Aptima Unisex Swab Sample Collection Kit', ids:['ct_ng_throat','ct_ng_vaginal','ct_ng_rectal']},
   ct_urine:{test:'Chlamydia & Gonorrhea (CT/GC NAAT)', sites:'Urine', kit:'Orange-top specimen container and Aptima Urine Sample Transport Kit', ids:['ct_ng_urine']},
   trich:{test:'Trichomonas (NAAT)', sites:'Vagina', kit:'Aptima Unisex Swab Sample Collection Kit', ids:[]},
   hiv:{test:'HIV (4th generation Ag/Ab)', sites:'Blood', kit:'Gold top serum separator tube (SST)', ids:['hiv_serology']},
   syphilis:{test:'Syphilis (EIA)', sites:'Blood', kit:'Gold top serum separator tube (SST)', ids:['syphilis']},
   gc_culture:{test:'Gonorrhea Culture (GC C&S)', sites:'Throat Rectum Penile Urethra Cervix (preferred) or vagina', kit:'COPAN (green top) eSwab + Liquid Amies', ids:['gc_culture_cervix','gc_culture_urethra','gc_culture_throat','gc_culture_rectum','gc_culture_other']},
   // t228d (K. Williams 2026-10-21): BV & yeast row - kitRow is the whole verbatim cell; kit is the swab half (community nurses do not use slides)
   bv_yeast:{test:'Bacterial Vaginosis (BV) & Yeast', sites:'Vagina', kitRow:'Frosted-end slide, slide cover, and plain sterile swab OR COPAN (red top)* Transport Swab', kit:'COPAN (red top)* Transport Swab', footnote:'*if red top unavailable, blue top or white top COPAN Amies swab also acceptable', ids:['vaginitis_initial']}},
  urineNote:'Vaginal swab should be substituted with urine sample if an individual has had vaginoplasty, hysterectomy with cervix removed, or if individual preference is to provide urine sample.',
  trichSites:'Trichomonas Vagina or urine*'},
 // t228 (2026-10-21): LifeLabs patient sheet named by the LifeLabs HELICOBACTER PYLORI STOOL AG page ("Provide patient with a copy of the
 // H. pylori Stool Antigen patient instructions"). Supplied by K. Williams 2026-10-21 (Drive: LifeLabs folder).
 {id:'ll_doc52608', kind:'patient', issuer:'LifeLabs', issuerBasis:'LifeLabs Doc.# numbering; the LifeLabs HELICOBACTER PYLORI STOOL AG page names this sheet', title:'Stool - Helicobacter Pylori Stool Antigen', heading:'Helicobacter pylori Stool Antigen Test', docNumber:'Doc.#52608', version:'Ver 2.0', date:null, url:null,
  dictIds:['hpylori_stool_ag'],
  sites:{hpylori_stool_ag:{site:'Helicobacter pylori Stool Antigen Test', device:[], steps:['Using the spoon attached to the cap, place stool into container. Do not over-fill the container.','Add stool to the “FILL LINE”. Tighten cap securely.'], comments:[]}},
  meds:['Antibiotics and acid lowering medication may interfere with this test and should not be taken for the periods indicated in brackets prior to the test.',
   '1. Antibiotics e.g. Amoxicillin, Clarithromycin, Metronidazole, Tetracycline (4 weeks)','2. Bismuth Preparations e.g. Pepto-Bismol (2 weeks)',
   '3. Proton pump inhibitors e.g. Nexium, Pariet, Prevacid, Losec, Pantoloc, Pantoprazole (Tecta®) (7 days)','4. H2 receptor antagonists e.g. Zantac, Tagamet, Pepcid (1 day)',
   '5. Antacids e.g. Maalox, Diovol, Gaviscon, Tums (1 day)','If you are taking any of these medications, it is recommended that you discuss this with your doctor before having the test done.'],
  // card summary: lead is a UI label (not checked); items are verbatim words of the medication list
  cardShort:[{lead:'Not taken before the test: ', items:[['Antibiotics','(4 weeks)'],['Bismuth','(2 weeks)'],['Proton pump inhibitors','(7 days)'],['H2 receptor antagonists','(1 day)'],['Antacids','(1 day)']], tail:'discuss this with your doctor'}],
  steps:['Please discuss your medication use with your physician prior to taking this test.','Urinate into the toilet if needed.',
   'Lift toilet seat. Place sheets of plastic wrap (e.g. Saran Wrap™) over the toilet bowl, leaving a slight dip in the centre. Place the toilet seat down. Pass stool onto plastic wrap.',
   'Alternatively, use a clean bowl or sterilized bedpan. Do not let urine or water touch the stool specimen.',
   'Using the spoon attached to the cap, place stool into container. Do not over-fill the container.','Add stool to the “FILL LINE”. Tighten cap securely.',
   'Wash hands with soap and water. Write Name, Date of Birth or Health Card Number, and Date and Time of collection on each container. Place container(s) into plastic bag(s) and seal.'],
  storage:['Bring the container back to the laboratory within 12hours of collection. Delays will require specimen recollection. Until specimens can be brought to the laboratory, refrigerate.']},
 // t228 (K. Williams 2026-10-21): HPV self-collection is always this BC Cancer kit; the LifeLabs HPV SELF COLLECTED SWAB page names no container.
 // t287/t288 (K. Williams 2026-10-27): BC Cancer Cervix Screening health-professionals page URL — same links[] pattern as ll_doc31971 (clickable in Details).
 // t293 (K. Williams 2026-10-27): Cervix Self-Screening Kit Instructions PDF — keep both in links[] so Details shows two “Linked in the document” lines (prefer links[] over g.url).
 // t296 (K. Williams 2026-10-27): Simplified collection card — FLOQ + room temp + links[] on the card; cardShort/sites steps stay for Details only (summary.js clears them from the card via cardLinks).
 {id:'bccancer_cervix_selfscreen', kind:'patient', issuer:'BC Cancer', title:'CERVIX SELF-SCREENING KIT INSTRUCTIONS', heading:'CERVIX SELF-SCREENING KIT INSTRUCTIONS', docNumber:null, version:'Version: November 2024', date:null, url:null,
  links:[
    {text:'Cervix Self-Screening Kit Instructions (PDF)', url:'https://www.bccancer.bc.ca/screening/Documents/cervix-self-screening-kit-instructions.pdf'},
    {text:'BC Cancer Cervix Screening – Health Professionals', url:'https://www.bccancer.bc.ca/screening/health-professionals/cervix'}
  ],
  dictIds:['hpv_self'], kitDisplay:'CERVIX SELF-SCREENING KIT',
  sites:{hpv_self:{site:'CERVIX SELF-SCREENING KIT', device:[], steps:['Hold the swab at the red line.','Locate your vagina, then gently insert the swab like how you would insert a tampon into your vaginal opening.','Rotate the swab as you slowly count to 20, then remove the swab.','Slide the swab into the plastic tube and close firmly.','CLEARLY write your collection date on the tube label AND the lab requisition.'], comments:[]}},
  doNot:['When you are on your period. Wait until your period is over.','If you are pregnant or use a pessary. Talk to a health care provider','If you’ve had your cervix removed (e.g., total hysterectomy). Talk to a health care provider to see if cervix screening is still required.'],
  cardShort:[{lead:'Do not take the test: ', items:[['on your period'],['pregnant'],['use a pessary'],['total hysterectomy']], tail:'Talk to a health care provider'}],
  steps:['Hold the swab at the red line.','Locate your vagina, then gently insert the swab like how you would insert a tampon into your vaginal opening.','Rotate the swab as you slowly count to 20, then remove the swab.','Slide the swab into the plastic tube and close firmly.','CLEARLY write your collection date on the tube label AND the lab requisition.'],
  // t294 (K. Williams 2026-10-27): nurse-facing storage — drop FAQ “No,”; keep room-temp meaning.
  storage:['Store at room temperature.']},
 // t228c (K. Williams 2026-10-21, explicit exception to "hospital sources in Details only" for THIS test): community nurses do not use glass
 // slides - the D2350 Vaginitis Initial (BV & yeast) card is built from this C&W eLab page (cardEntry). LifeLabs forwarding to C&W is
 // K. Williams' belief only - not printed on any page, so the card names no lab.
 {id:'cw_elab_bv_yeast', kind:'elab-other-lab', issuer:"Children's & Women's Health Centre of British Columbia - Laboratory", title:'Bacterial Vaginosis & Yeast Screen', docNumber:null, version:null, date:'Last Changed Monday, February 9, 2026', url:'www.elabhandbook.info/phsa',
  issuerNote:'PHSA eLab Handbook public view (C&W laboratory entry); handbook home, not a per-test link',
  scopeNote:'C&W hospital laboratory entry, used for the card by K. Williams (2026-10-21). Which lab receives community samples is not printed on any page.',
  dictIds:['vaginitis_initial'],
  cardEntry:{displayName:'Vaginitis - initial (BV & yeast)', specimen:'Vagina', container:'Culture swab (clear transport medium)',
   lines:[['Deliver specimen to laboratory immediately'],['If immediate delivery is not available, refrigerate sample','prior to and during transport'],['Specimen is stable at 2-8 C for up to 24 hours']]},
  testMethod:'Gram Stain', alternateNames:'BV Smear', testIncludes:'Microscopic examination for evidence of bacterial vaginosis',
  inquiries:['General: 604-875-2345 x7460','Results: 604-875-2345 x7460'], timeAccepted:'Daily 24 hours',
  requisition:'Med_Services Lab_Req - OUTPATIENT - CW 00051975', turnaround:'1 day',
  specimenRows:[{specimen:'Vagina', container:'Culture swab (clear transport medium)', collection:null}], volume:'Optimal: N/A', volumeMin:'Min: N/A',
  storage:['Deliver specimen to laboratory immediately to the lab. If immediate delivery is not available, refrigerate sample where prior to and during transport. Specimen is stable at 2-8 C for up to 24 hours'],
  tdg:'All samples must be in acceptable sample collection container and properly packaged as per transport Canada, Transport of Dangerous Goods Regulations.',
  shipTo:['CW Department of Pathology Specimen Receiving Room 2J20',"Children's & Women's Health Centre of British Columbia - Laboratory",'4500 Oak Street','Vancouver, BC','V6H 3N1'],
  additionalFiles:['Collection_Device-CLEAR_TRANSPORT_MEDIUM_Culture_S']}
 /* v3.9.5 (2026-12-14): LifeLabs Trichomonas Collection Instructions (PDF supplied by K. Williams; web copy below, linked on every Trichomonas card).
    Card steps / notes per site are in collection-src/entries/trichomonas*.json (checked against this text by the build); here: the shared-specimen wording. */
 ,{id:'ll_doc57718', kind:'guide', issuer:'LifeLabs', issuerBasis:'LifeLabs web address of the PDF (lifelabs.azureedge.net, "LifeLabs-BC" in the file name); no issuer name in the PDF text',
  title:'Trichomonas Collection Instructions', docNumber:'Doc#57718', version:'Ver 2.0', date:null,
  url:'https://lifelabs.azureedge.net/lifelabs-wp-cdn/2020/02/Trichomonas-Collection-Instructions-LifeLabs-BC.pdf',
  dictIds:['trich_cervix','trich_vaginal','trich_urethra','urine_trich'],
  share:['Chlamydia, Gonorrhea and Trichomonas nucleic acid amplification testing can be performed from a single APTIMA swab or urine specimen.']}
]};
G.byDict={};for(const e of G.entries)for(const id of e.dictIds||[])(G.byDict[id]=G.byDict[id]||[]).push(e);
if(typeof module!=='undefined'&&module.exports)module.exports=G;else root.GuideData=G;
})(typeof self!=='undefined'?self:this);
