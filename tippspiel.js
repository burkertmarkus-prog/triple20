(() => {
  'use strict';
  const rounds = [[3,1,2],[3,2,3],[4,3,4],[4,4,5],[5,5,7],[6,6,8],[7,7,9]];
  const labels = ['1. Runde','2. Runde','3. Runde','Achtelfinale','Viertelfinale','Halbfinale','Finale'];
  const flashscoreRoot='https://www.flashscore.at';
  const flashscoreSchedule='/dart/welt/pdc-weltmeisterschaft/begegnungen/';
  const flashscoreMatches=new Map([
    ["cullen-joe|morris-tommy","/spiel/dart/cullen-joe-A5nTHxhe/morris-tommy-27R9WVYE/"],
    ["greg-ritchie|hopp-max","/spiel/dart/hopp-max-O0XAR4zC/ritchie-greg-rJsIBNj6/"],
    ["christian-kist|littler-luke","/spiel/dart/kist-christian-S0zvtm0H/littler-luke-0URN6Xks/"],
    ["david-fidler|de-graaf-jeffrey","/spiel/dart/de-graaf-jeffrey-QihQLWNE/fidler-david-GAeycedM/"],
    ["de-jeffrey-zwaan|scott-williams","/spiel/dart/de-zwaan-jeffrey-OhBeEpuL/williams-scott-rDYjKpwB/"],
    ["cameron-menzies|drayton-jack","/spiel/dart/drayton-jack-tYl99Qkg/menzies-cameron-2NUpDqVt/"],
    ["baysal-kaya|callan-rydz","/spiel/dart/baysal-kaya-EFUxFZYo/rydz-callan-IP3PWXME/"],
    ["den-herik-jamai-van|nijman-wessel","/spiel/dart/nijman-wessel-xCX137Ee/van-den-herik-jamai-S4Ze9nnE/"],
    ["adam-sevada|kuivenhoven-maik","/spiel/dart/kuivenhoven-maik-OOFQaEkA/sevada-adam-KdLKkDsQ/"],
    ["gary-mawson|niels-zonneveld","/spiel/dart/mawson-gary-vDIJoo0e/zonneveld-niels-MeTrr5Fk/"],
    ["beau-greaves|james-wade","/spiel/dart/greaves-beau-SrVLyn8o/wade-james-MRrXjBAB/"],
    ["clemens-gabriel|cuming-mal","/spiel/dart/clemens-gabriel-fNei7lJH/cuming-mal-YL8UgB9l/"],
    ["cheng-kam-weng|ian-white","/spiel/dart/weng-cheng-kam-nV3K0wcc/white-ian-dfSLOM9A/"],
    ["carl-wilson|connor-scutt","/spiel/dart/scuut-connor-Gn5sph7C/wilson-carl-ObgfKh5o/"],
    ["andrew-gilding|lee-lok-yin","/spiel/dart/gilding-andrew-x2eT5hRq/lee-lok-yin-4rlFT0nU/"],
    ["chris-dobey|cor-dekker","/spiel/dart/dekker-cor-EkbuWlzG/dobey-chris-dWj1FjDn/"],
    ["madars-razma|nebrida-paolo","/spiel/dart/nebrida-paolo-A39ZkQkl/razma-madars-lOQ21egl/"],
    ["lukas-wenig|pruim-vicky","/spiel/dart/pruim-vicky-tl338PVg/wenig-lukas-dWKiF6Pi/"],
    ["fred-krueger|gian-van-veen","/spiel/dart/krueger-frederick-Y9pT7rkm/van-veen-gian-jgT1AT29/"],
    ["anderson-gary|der-jurjen-van-velde","/spiel/dart/anderson-gary-MyKZZS6r/van-der-velde-jurjen-xjFXmhJc/"],
    ["coulson-derek|cross-rob","/spiel/dart/coulson-derek-0jT6CIXb/cross-rob-zs8lbtNH/"],
    ["jake-rodriguez-rusty|ross-smith","/spiel/dart/rodriguez-rusty-jake-thd6jtD0/smith-ross-l8mIsYNm/"],
    ["brody-klinge|michael-smith","/spiel/dart/klinge-brody-UoZMGUEF/smith-michael-fuylyQpD/"],
    ["daniel-larsson|hood-justin","/spiel/dart/hood-justin-MRZVHFYR/larsson-daniel-40zsPsC5/"],
    ["andras-borbely|daryl-gurney","/spiel/dart/borbely-andras-8xlqYkE3/gurney-daryl-UBbHHv2p/"],
    ["ryan-searle|sykes-tom","/spiel/dart/searle-ryan-UFF3Eh5C/sykes-tom-jeWTGvxT/"],
    ["charlie-manby|hurrell-james","/spiel/dart/hurrell-james-MyZIvXlC/manby-charlie-bPLltm0n/"],
    ["clayton-jonny|hunt-joe","/spiel/dart/clayton-jonny-tx0y2xRD/hunt-joe-bX9hv4f5/"],
  ]);
  const flashscoreNameKey=name=>String(name).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').split(/[^a-z0-9]+/).filter(Boolean).sort().join('-');
  const add = (parent, tag, value) => {
    const el = document.createElement(tag); if (value != null) el.textContent = value; parent.append(el); return el;
  };
  const input = (parent, label, type, value='') => {
    const box = add(parent,'label',label), el = add(box,'input'); el.type=type; el.value=value; el.required=true; return el;
  };
  function addMatchInfo(parent,match){
    const key=[flashscoreNameKey(match.player_a),flashscoreNameKey(match.player_b)].sort().join('|');
    const path=match.round_no===1?flashscoreMatches.get(key):null;
    const label=path?'Matchinfos':'WM-Spielplan';
    const link=add(parent,'a',label);link.className='t20-tip-player';link.href=flashscoreRoot+(path||flashscoreSchedule);
    link.target='_blank';link.rel='noopener noreferrer';
    link.setAttribute('aria-label',label+' auf Flashscore (neuer Tab)');
    add(link,'span','↗').setAttribute('aria-hidden','true');
  }
  function matchFormat(match){
    const round=labels[match.round_no-1];
    return [round,`Best of ${match.target*2-1} · ${match.target} Sätze zum Sieg`].filter(Boolean).join(' · ');
  }
  const select = (parent, label, options, selected='') => {
    const el=add(add(parent,'label',label),'select');
    for (const [value,name] of options) {const option=add(el,'option',name);option.value=value;}
    if(selected!=='')el.value=selected;
    return el;
  };
  const action=(parent,text,fn)=>{const b=add(parent,'button',text);b.type='button';b.className='secondary';b.onclick=fn;return b;};
  const run=async query=>{const {data,error}=await query;if(error)throw error;return data;};
  const possibilities=target=>Array.from({length:target},(_,i)=>[[target,i],[i,target]]).flat()
    .map(pair=>[pair.join(':'),pair.join(':')]);
  function form(parent,label,save,after,status){
    const f=add(parent,'form');f.className='t20-tip-form';
    const submit=add(f,'button',label);submit.type='submit';submit.className='primary';
    f.onsubmit=async ev=>{ev.preventDefault();submit.disabled=true;
      try{await save();status.textContent='Online gespeichert.';await after();}
      catch(e){status.textContent=e.message||'Nicht gespeichert.';}finally{submit.disabled=false;}
    };return f;
  }
  const prepare=(f,fn)=>{const button=f.firstElementChild;fn(f);f.append(button);};
  function stamp(value){return new Date(value).toLocaleString('de-AT',{timeZone:'Europe/Vienna',dateStyle:'short',timeStyle:'short'});}
  const button=add(document.querySelector('#showLoginBtn').parentElement,'button','WM-Tippspiel');
  button.type='button';button.className='ghost';
  const dialog=add(document.body,'dialog');dialog.id='t20-tip-dialog';
  const header=add(dialog,'header');header.className='t20-tip-header';
  const heading=add(header,'h2','Darts-Tippspiel');heading.id='t20-tip-title';dialog.setAttribute('aria-labelledby',heading.id);
  let canLeave=()=>true;
  action(header,'Schließen',()=>{if(canLeave())dialog.close();});
  dialog.addEventListener('cancel',e=>{if(!canLeave())e.preventDefault();});
  const guide=add(dialog,'section');guide.className='t20-tip-quickstart';
  guide.setAttribute('aria-labelledby','t20-tip-quickstart-title');
  add(guide,'h3','So startest du').id='t20-tip-quickstart-title';
  const steps=add(guide,'ol');
  function guideStep(title,text){
    const item=add(steps,'li');add(item,'strong',title+' ');return add(item,'span',text);
  }
  const bonusStep=guideStep('Bonustipps speichern.','Wähle vier verschiedene Halbfinalisten und einen davon als Weltmeister.');
  const gameStep=guideStep('Spiele tippen.','Wähle das genaue Satzergebnis (z. B. 3:1) und speichere deine Tipps.');
  guideStep('Weitere Sessions tippen.','Du musst nicht alles auf einmal tippen. Jede Session hat ihren eigenen Tippschluss.');
  const guideDeadline=add(guide,'p');guideDeadline.className='t20-tip-quickstart-deadline';
  const bonusShortcut=add(guide,'button');bonusShortcut.type='button';bonusShortcut.className='primary t20-tip-bonus-shortcut';bonusShortcut.hidden=true;
  bonusShortcut.setAttribute('aria-controls','t20-tip-bonus-panel');
  function updateGuide(event,matches=[]){
    const now=Date.now(),first=matches[0]?.closes_at;
    const next=matches.find(m=>m.score_a===null&&Date.parse(m.closes_at)>now)?.closes_at;
    const bonusOpen=!event||Date.parse(event.bonus_closes_at)>now;
    bonusStep.textContent=bonusOpen?'Wähle vier verschiedene Halbfinalisten und einen davon als Weltmeister.':'Die Abgabe der Bonustipps ist geschlossen.';
    const openingFour=next&&next===first&&event?.id==='pdc-wm-2027'&&matches.filter(m=>m.closes_at===first).length===4;
    gameStep.previousElementSibling.textContent=openingFour?'Die ersten vier Spiele tippen. ':'Spiele tippen. ';
    const sameDeadline=bonusOpen&&next&&Date.parse(next)===Date.parse(event?.bonus_closes_at);
    const deadlines=[];
    if(sameDeadline)deadlines.push('Bonus & erste Session: '+stamp(next)+' Uhr MEZ');
    else {
      if(event&&bonusOpen)deadlines.push('Bonustipps bis '+stamp(event.bonus_closes_at)+' Uhr MEZ');
      if(next)deadlines.push('Nächster Tippschluss: '+stamp(next)+' Uhr MEZ');
    }
    guideDeadline.textContent=deadlines.join(' · ');guideDeadline.hidden=!deadlines.length;
  }
  updateGuide();
  const rules=add(dialog,'details');rules.className='t20-tip-bonus';
  add(rules,'summary','Tippregeln & Punkte');
  const ruleList=add(rules,'ul');
  add(ruleList,'li','Du kannst Session für Session tippen. Bis zum angezeigten Tippschluss (MEZ) kannst du deine Tipps ändern. Tipps anderer siehst du erst nach Tippschluss.');
  add(ruleList,'li','Ein falscher Sieger bringt 0 Punkte. Bei richtigem Sieger zählt entweder die Siegerwertung oder die höhere Wertung für das exakte Satzergebnis – nicht beides.');
  add(ruleList,'li','Bonustipp vor WM-Start: Wähle vier verschiedene Halbfinalisten und einen davon als Weltmeister. Es gibt 2 Punkte pro richtigem Halbfinalisten und zusätzlich 5 für den richtigen Weltmeister.');
  add(ruleList,'li','Bei gleicher Gesamtpunktzahl entscheiden die exakten Spieltipps. Sind auch diese gleich, wird der Platz geteilt.');
  const scoring=add(rules,'table');
  const scoringHead=add(add(scoring,'thead'),'tr');
  for(const label of ['Runde','Sieger richtig','Ergebnis exakt'])add(scoringHead,'th',label).scope='col';
  const scoringBody=add(scoring,'tbody');
  rounds.forEach(([,winner,exact],i)=>{
    const row=add(scoringBody,'tr');
    add(row,'th',labels[i]).scope='row';add(row,'td',winner);add(row,'td',exact);
  });
  const status=add(dialog,'p');status.setAttribute('role','status');
  const content=add(dialog,'div');
  let eventId='',generation=0;
  const lastSession=new Map();
  function sortWmSessionMatches(matches){
    // Keep the database deadlines and match IDs; only order the cards within each session.
    const orders=new Map([
      [Date.parse('2026-12-23T13:30:00+01:00'),[2,['Niko Springer','Ryan Joyce','Raymond Smith','Luke Woodhouse']]],
      [Date.parse('2026-12-23T20:00:00+01:00'),[2,['Wessel Nijman','Ryan Searle','Michael van Gerwen','Damon Heta']]],
      [Date.parse('2026-12-30T13:30:00+01:00'),[4,['Alan Soutar','Andrew Gilding','Daryl Gurney']]],
      [Date.parse('2026-12-30T20:00:00+01:00'),[4,['Ross Smith','Luke Humphries','Ryan Joyce']]],
      [Date.parse('2027-01-01T13:30:00+01:00'),[5,['Alan Soutar','Gary Anderson']]],
      [Date.parse('2027-01-01T20:00:00+01:00'),[5,['Luke Humphries','Luke Littler']]]
    ]);
    for(const [deadline,[round,order]] of orders){
      const indices=[];
      matches.forEach((match,index)=>{
        if(match.round_no===round&&Date.parse(match.closes_at)===deadline&&order.includes(match.player_a))indices.push(index);
      });
      const sorted=indices.map(index=>matches[index]).sort((a,b)=>order.indexOf(a.player_a)-order.indexOf(b.player_a));
      indices.forEach((index,i)=>{matches[index]=sorted[i]});
    }
  }
  async function render(){
    const version=++generation;content.replaceChildren();
    bonusShortcut.hidden=true;bonusShortcut.onclick=null;
    updateGuide();
    const cloud=window.T20Cloud, uid=cloud?.user?.id, client=cloud?.client;
    if(!uid||!client||!navigator.onLine){add(content,'p','Zum Tippen bitte online mit deinem Triple20-Konto anmelden.');return;}
    const events=await run(client.from('t20_tip_events').select('*').order('bonus_closes_at',{ascending:false}));
    if(version!==generation||!dialog.open||cloud.user?.id!==uid)return;
    if(!events.length){add(content,'p','Noch kein Tippturnier verfügbar.');return;}
    const event=events.find(e=>e.id===eventId)||events[0];eventId=event.id;
    if(events.length>1)select(content,'Turnier',events.map(e=>[e.id,e.title]),eventId).onchange=e=>{if(!canLeave()){e.target.value=eventId;return;}eventId=e.target.value;void refresh();};
    else add(content,'p',event.title);
    const matches=await run(client.from('t20_tip_matches').select('*').eq('event_id',eventId).order('closes_at').order('id'));
    if(eventId==='pdc-wm-2027')sortWmSessionMatches(matches);
    const [mine,bonus,ranking]=await Promise.all([
      matches.length?run(client.from('t20_tips').select('match_id,sets_a,sets_b').eq('user_id',uid).in('match_id',matches.map(m=>m.id))):[],
      run(client.from('t20_tip_bonus').select('semifinalists,champion').eq('event_id',event.id).eq('user_id',uid).maybeSingle()),
      run(client.rpc('t20_tip_standings_compact',{event_key:event.id}))
    ]);
    if(version!==generation||!dialog.open||cloud.user?.id!==uid)return;
    const manager=['admin','tournament_manager'].includes(cloud.role);
    const tabs=add(content,'nav');tabs.className='t20-tip-tabs';tabs.setAttribute('aria-label','Tippspiel-Bereiche');
    const bonusPanel=add(content,'details'),panel=add(content,'div');bonusPanel.className='t20-tip-bonus';
    bonusPanel.id='t20-tip-bonus-panel';
    add(bonusPanel,'summary',bonus?'Bonustipps gespeichert ✓':'Bonustipps · bis '+stamp(event.bonus_closes_at));
    const ownTips=new Map(mine.map(tip=>[tip.match_id,tip]));
    const drafts=new Map();
    const sessions=[...new Set(matches.map(m=>m.closes_at))];
    let session=sessions.includes(lastSession.get(event.id))?lastSession.get(event.id):sessions.find(t=>Date.parse(t)>Date.now())||sessions.at(-1);
    let active='games',saving=false,onlyOpen=false,showDetails=false;
    canLeave=()=>!saving&&(!drafts.size||window.confirm('Ungespeicherte Spieltipps verwerfen?'));
    const buttons={};
    const viennaDay=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
    const overviewDays=[...new Set(sessions.map(viennaDay))];
    const todayForOverview=viennaDay(Date.now());
    let overviewDay=overviewDays.find(day=>day>=todayForOverview)||overviewDays.at(-1);
    function drawOverview(){
      if(!overviewDay){add(panel,'p','Noch keine Paarungen angelegt.');return;}
      const bar=add(panel,'div');bar.className='t20-tip-session';
      bar.classList.add('t20-tip-day-picker');
      const left=action(bar,'‹',()=>go(overviewDays[overviewDays.indexOf(overviewDay)-1]));left.setAttribute('aria-label','Vorheriger Spieltag');
      const picker=add(bar,'select');picker.setAttribute('aria-label','Spieltag auswählen');
      overviewDays.forEach((day,i)=>{const option=add(picker,'option',`${i+1}. Spieltag`);option.value=day;});
      picker.onchange=()=>go(picker.value);
      const right=action(bar,'›',()=>go(overviewDays[overviewDays.indexOf(overviewDay)+1]));right.setAttribute('aria-label','Nächster Spieltag');
      const section=add(panel,'section');add(section,'p','Tippübersicht wird geladen …');
      let request=0;
      function go(day){
        if(!day)return;
        overviewDay=day;picker.value=day;
        const index=overviewDays.indexOf(day);
        left.disabled=index===0;right.disabled=index===overviewDays.length-1;
        void loadDay(day,++request);
      }
      async function loadDay(current,version){
      section.setAttribute('aria-busy','true');
      try{
        const rows=await run(client.rpc('t20_tip_session_overview_v4',{event_key:event.id,spieltag:current}));
        if(version!==request||!section.isConnected||!dialog.open||cloud.user?.id!==uid)return;
        const previousScroll=dialog.scrollTop;
        section.replaceChildren();
        if(!rows.length){add(section,'p','Noch keine Teilnehmenden.');return;}
        const visible=matches.filter(m=>viennaDay(m.closes_at)===current);
        const view=add(section,'div');view.className='t20-tip-session-table';view.tabIndex=0;
        view.setAttribute('aria-label','Tippübersicht: horizontal scrollbare Matchspalten');
        const table=add(view,'table'),head=add(add(table,'thead'),'tr'),body=add(table,'tbody');
        table.style.setProperty('--tip-match-count',visible.length);
        for(const [label,full] of [['Pos','Position'],['Name','Name'],['P','Spielpunkte dieses Spieltags'],['B','Bonuspunkte dieses Spieltags'],['G','Gesamtpunkte bis zu diesem Spieltag']]){
          const th=add(head,'th',label);th.scope='col';th.title=full;th.setAttribute('aria-label',full);
        }
        for(const m of visible){
          const th=add(head,'th');th.scope='col';
          th.title=`${m.player_a} – ${m.player_b}`;
          const short=name=>String(name).trim().split(/\s+/).at(-1).slice(0,3).toLocaleUpperCase('de-AT');
          for(const name of [m.player_a,m.player_b])add(th,'span',short(name)).setAttribute('aria-label',name);
          add(th,'small',m.score_a===null?'– : –':`${m.score_a}:${m.score_b}`);
        }
        for(const row of rows){
          const tr=add(body,'tr');if(row.is_me)tr.className='t20-tip-me';
          const pos=add(tr,'td',row.place),name=add(tr,'th');name.scope='row';name.title=row.nickname;add(name,'span',row.nickname);
          const change=row.previous_place==null?0:Number(row.previous_place)-Number(row.place);
          if(change){
            const delta=add(pos,'small',change>0?`↑${change}`:`↓${-change}`);
            delta.className=change>0?'t20-tip-up':'t20-tip-down';
            delta.setAttribute('aria-label',`${Math.abs(change)} Plätze ${change>0?'aufgestiegen':'gefallen'}`);
          }
          add(tr,'td',visible.reduce((sum,m)=>sum+Number(row.tips?.[m.id]?.points??0),0));
          add(tr,'td',row.bonus_points);
          add(tr,'td',row.total);
          for(const m of visible){
            const td=add(tr,'td'),tip=row.tips?.[m.id];
            if(tip?.pending){td.textContent='-:-';td.setAttribute('aria-label','Tipp abgegeben, bis zum Tippschluss verborgen');}
            else if(tip){td.append(`${tip.a}:${tip.b}`);if(tip.points!=null)add(td,'sub',tip.points).setAttribute('aria-label',`${tip.points} Punkte`);}
            else td.setAttribute('aria-label','Kein Tipp');
          }
        }
        dialog.scrollTop=previousScroll;
      }catch(error){if(version===request&&section.isConnected)section.textContent='Tippübersicht konnte nicht geladen werden: '+error.message;}
      finally{if(version===request)section.removeAttribute('aria-busy');}
      }
      go(overviewDay);
    }
    function drawRanking(){
      if(!ranking.length){add(panel,'p','Noch keine Tipps.');return;}
      action(panel,showDetails?'Kompakte Rangliste':'Wertungsdetails',()=>{showDetails=!showDetails;draw();});
      const table=add(panel,'table'), header=add(add(table,'thead'),'tr'), body=add(table,'tbody');
      const fields=showDetails?['place','nickname','match_points','bonus_points','exact_hits','total']:['place','nickname','total'];
      (showDetails?['Platz','Name','Spiele','Bonus','Exakt','Gesamt']:['Platz','Name','Gesamt']).forEach(x=>add(header,'th',x));
      for(const row of ranking){const tr=add(body,'tr');if(row.is_me)tr.className='t20-tip-me';for(const k of fields)add(tr,'td',row[k]);}
    }
    function draw(){
      updateGuide(event,matches);updateBonusShortcut();
      panel.replaceChildren();
      Object.entries(buttons).forEach(([key,b])=>b.setAttribute('aria-pressed',String(key===active)));
      bonusPanel.hidden=active!=='games';
      if(active==='ranking'){drawRanking();return;}
      if(active==='overview'){void drawOverview();return;}
      if(active==='admin'){panel.append(adminPanel);return;}
      if(!sessions.length){add(panel,'p','Noch keine Paarungen angelegt.');return;}
      const ownRank=ranking.find(r=>r.is_me);
      if(ownRank)add(panel,'p',`Dein Platz: ${ownRank.place} · ${ownRank.total} Punkte`);
      const bar=add(panel,'div');bar.className='t20-tip-session';
      const i=sessions.indexOf(session);
      function go(next){session=next;lastSession.set(event.id,next);draw();}
      const prev=action(bar,'‹',()=>go(sessions[i-1]));prev.disabled=i===0||saving;prev.setAttribute('aria-label','Vorherige Session');
      const picker=select(bar,'Session · Tippschluss (MEZ)',sessions.map(x=>[x,stamp(x)+' Uhr']),session);
      picker.disabled=saving;picker.onchange=()=>go(picker.value);
      const next=action(bar,'›',()=>go(sessions[i+1]));next.disabled=i===sessions.length-1||saving;next.setAttribute('aria-label','Nächste Session');
      const visible=matches.filter(m=>m.closes_at===session);
      const closed=m=>Date.now()>=Date.parse(m.closes_at)||m.score_a!==null;
      const savedCount=visible.filter(m=>ownTips.has(m.id)).length;
      const oneFormat=visible.length>0&&visible.every(m=>matchFormat(m)===matchFormat(visible[0]));
      add(panel,'p',`${visible.length} Spiele · ${savedCount} gespeichert · Tippschluss zum Sessionbeginn`).className='t20-tip-desktop';
      const mobileSummary=add(panel,'div');mobileSummary.className='t20-tip-mobile-summary';
      if(oneFormat)add(mobileSummary,'span',matchFormat(visible[0]));
      add(mobileSummary,'strong',`${savedCount}/${visible.length} gespeichert`);
      const filter=add(bar,'label','Nur ungetippte');const check=add(filter,'input');check.type='checkbox';check.checked=onlyOpen;
      check.onchange=()=>{onlyOpen=check.checked;draw();};
      const savedBar=add(panel,'div');savedBar.className='t20-tip-save';
      const savedStatus=add(savedBar,'span');savedStatus.setAttribute('role','status');
      const save=action(savedBar,'Tipps speichern',async()=>{
        if(saving||!drafts.size)return;
        saving=true;save.disabled=true;
        const batch=[...drafts].map(([id,value])=>{const [sets_a,sets_b]=value.split(':').map(Number);return{match_id:id,user_id:uid,sets_a,sets_b};});
        const outcomes=await Promise.allSettled(batch.map(async row=>{
          const written=await run(client.from('t20_tips').upsert(row).select('match_id,sets_a,sets_b').single());
          ownTips.set(row.match_id,written);
          if(drafts.get(row.match_id)===`${row.sets_a}:${row.sets_b}`)drafts.delete(row.match_id);
        }));
        saving=false;draw();
        const failed=outcomes.filter(x=>x.status==='rejected');
        status.textContent=failed.length?`${batch.length-failed.length} gespeichert, ${failed.length} nicht gespeichert: ${failed[0].reason.message}`:`${batch.length} Tipps online gespeichert.`;
      });
      const dirty=()=>{savedBar.hidden=!drafts.size;save.disabled=saving||!drafts.size;savedStatus.textContent=`${drafts.size} nicht gespeichert`;};
      const list=add(panel,'div');list.className='t20-tip-matches';
      for(const m of visible.filter(m=>!onlyOpen||!closed(m)&&(!ownTips.has(m.id)||drafts.has(m.id)))){
        const row=add(list,'div');row.className='t20-tip-row';
        const tip=ownTips.get(m.id),current=tip?`${tip.sets_a}:${tip.sets_b}`:'';
        const pairing=add(row,'div'), names=add(pairing,'strong');pairing.className='t20-tip-pairing';
        names.textContent=`${m.player_a} – ${m.player_b}`;
        if(event.id==='pdc-wm-2027'){add(pairing,'br');addMatchInfo(pairing,m);}
        add(pairing,'small',matchFormat(m)).className=oneFormat?'t20-tip-match-format t20-tip-desktop':'t20-tip-match-format';
        if(!closed(m)){
          const field=select(row,'Satztipp',[['','– : –'],...possibilities(m.target)],drafts.get(m.id)||current);
          field.setAttribute('aria-label',`Satztipp: ${m.player_a} gegen ${m.player_b}`);
          field.parentElement.className='t20-tip-pick';
          const hint=add(row,'small');hint.className='t20-tip-desktop';
          const badge=add(pairing,'small');badge.className='t20-tip-mobile-badge';badge.setAttribute('role','status');
          const mark=()=>{
            const draft=drafts.has(m.id);
            hint.textContent=draft?'Nicht gespeichert':current?'Gespeichert ✓':'Offen';
            badge.textContent=draft?'Entwurf':current?'✓ Gespeichert':'';
            badge.dataset.state=draft?'draft':current?'saved':'open';
          };
          field.onchange=()=>{if(!field.value||field.value===current){drafts.delete(m.id);field.value=current;}else drafts.set(m.id,field.value);mark();dirty();};
          mark();
        }else{
          add(row,'span',tip?'Dein Tipp: '+current:'Kein Tipp');
          let points=0;
          if(tip&&m.score_a!==null)points=tip.sets_a===m.score_a&&tip.sets_b===m.score_b?m.exact_points:
            (tip.sets_a>tip.sets_b)===(m.score_a>m.score_b)?m.winner_points:0;
          add(row,'small',m.score_a===null?'Geschlossen':`${m.score_a}:${m.score_b} · ${points} Pkt.`);
          action(row,'Alle Tipps',async ev=>{
            const b=ev.currentTarget;b.disabled=true;
            try{
              const rows=await run(client.rpc('t20_tip_match_overview',{match_key:m.id}));
              add(row,'p',rows.length?rows.map(t=>`${t.nickname}: ${t.sets_a}:${t.sets_b}`).join(' · '):'Keine sichtbaren Tipps.').className='t20-tip-match-overview';
            }catch(e){status.textContent=e.message;b.disabled=false;}
          });
        }
      }
      panel.append(savedBar);dirty();
    }
    const adminPanel=document.createElement('div');
    for(const [key,label] of [['games','Spiele & Tipps'],['ranking','Rangliste'],['overview','Tippübersicht'],...(manager?[['admin','Verwaltung']]:[])]){
      buttons[key]=action(tabs,label,()=>{active=key;draw();});
    }
    const players=[...new Set(matches.filter(m=>m.round_no===1).flatMap(m=>[m.player_a,m.player_b]))].sort((a,b)=>a.localeCompare(b,'de'));
    let bonusSaved=!!bonus;
    function updateBonusShortcut(){
      const open=Date.now()<Date.parse(event.bonus_closes_at);
      bonusShortcut.hidden=!(open&&players.length>=4)&&!bonusSaved;
      bonusShortcut.textContent=open&&players.length>=4?(bonusSaved?'Bonustipps ändern ✓':'Bonustipps abgeben'):'Meine Bonustipps ansehen';
      bonusShortcut.setAttribute('aria-expanded',String(!bonusPanel.hidden&&bonusPanel.open&&active==='games'));
    }
    bonusPanel.addEventListener('toggle',updateBonusShortcut);
    bonusShortcut.onclick=()=>{
      active='games';draw();bonusPanel.open=true;updateBonusShortcut();
      bonusPanel.querySelector('summary').focus({preventScroll:true});
      bonusPanel.scrollIntoView({block:'start'});
    };
    add(bonusPanel,'p','2 Punkte je richtigem Halbfinalisten, 5 für den Weltmeister. Schluss: '+stamp(event.bonus_closes_at));
    const savedBonusText=add(bonusPanel,'p');savedBonusText.hidden=!bonus;
    function showSavedBonus(value){savedBonusText.textContent=`Dein Tipp: ${value.semifinalists.join(', ')} · Weltmeister: ${value.champion}`;savedBonusText.hidden=false;}
    if(bonus)showSavedBonus(bonus);
    if(players.length>=4&&Date.now()<Date.parse(event.bonus_closes_at)){
      let semifinalists,champion;
      let submittedBonus;
      const f=form(bonusPanel,'Bonus speichern',()=>{
        submittedBonus={event_id:event.id,user_id:uid,semifinalists:semifinalists.map(x=>x.value),champion:champion.value};
        return run(client.from('t20_tip_bonus').upsert(submittedBonus));
      },async()=>{bonusSaved=true;showSavedBonus(submittedBonus);bonusPanel.querySelector('summary').textContent='Bonustipps gespeichert ✓';bonusPanel.open=false;updateBonusShortcut();},status);
      prepare(f,slot=>{const options=[['','Bitte wählen'],...players.map(x=>[x,x])];
        semifinalists=Array.from({length:4},(_,i)=>select(slot,`Halbfinalist ${i+1}`,options,bonus?.semifinalists[i]));
        champion=select(slot,'Weltmeister',options,bonus?.champion);
      });
    }
    const adminDays=new Map();
    if(manager){
      for(const [index,day] of overviewDays.entries()){
        const group=add(adminPanel,'details');
        group.className='t20-tip-admin-day';
        group.open=day===overviewDay;
        const date=day.split('-').reverse().join('.');
        add(group,'summary',`${index+1}. Spieltag · ${date}`);
        adminDays.set(day,group);
      }
      if(!adminDays.size)add(adminPanel,'p','Noch keine Paarungen angelegt.');
    }
    if(manager)for(const m of matches){
      const pairing=`${m.player_a} – ${m.player_b}`;
      let choice,submitted;
      const f=form(adminDays.get(viennaDay(m.closes_at)),'Speichern',()=>{
        submitted=choice.value.split(':').map(Number);
        const [score_a,score_b]=submitted;
        return run(client.from('t20_tip_matches').update({score_a,score_b}).eq('id',m.id).select('id').single());
      },async()=>{[m.score_a,m.score_b]=submitted;status.textContent=`${pairing}: ${submitted.join(':')} online gespeichert.`;},status);
      f.classList.add('t20-tip-admin-row');
      f.lastElementChild.setAttribute('aria-label',`Ergebnis speichern: ${pairing}`);
      prepare(f,slot=>{
        const match=add(slot,'div');match.className='t20-tip-admin-match';
        add(match,'strong',pairing);add(match,'small',stamp(m.closes_at));
        choice=add(slot,'select');
        choice.setAttribute('aria-label',`Offizielles Ergebnis: ${pairing}`);
        for(const [value,label] of [['','Ergebnis'],...possibilities(m.target)])add(choice,'option',label).value=value;
        choice.value=m.score_a===null?'':`${m.score_a}:${m.score_b}`;
        choice.required=true;
      });
    }
    if(manager){
      add(adminPanel,'h3','Paarung anlegen');let a,b,round,deadline;
      const f=form(adminPanel,'Paarung speichern',()=>{
        const round_no=Number(round.value),[target,winner_points,exact_points]=rounds[round_no-1];
        return run(client.from('t20_tip_matches').insert({event_id:event.id,round_no,target,winner_points,exact_points,
          player_a:a.value.trim(),player_b:b.value.trim(),closes_at:deadline.value.trim()}).select('id').single());
      },refresh,status);
      prepare(f,slot=>{
        round=select(slot,'Runde',labels.map((label,i)=>[i+1,label]));
        a=input(slot,'Spieler A','text');b=input(slot,'Spieler B','text');
        deadline=input(slot,'Tippschluss mit Zeitzone','text');deadline.placeholder='2026-12-11T20:00:00+01:00';
        deadline.pattern='[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(Z|[+-][0-9]{2}:[0-9]{2})';
      });
    }
    draw();
  }
  async function refresh(){try{await render();}catch(e){status.textContent=e.message||'Tippspiel konnte nicht geladen werden.';}}
  const open=()=>{if(dialog.open)return;canLeave=()=>true;status.textContent='';dialog.showModal();void refresh();};
  button.onclick=open;
  document.querySelector('#publicFeatureStory')?.addEventListener('click',event=>{if(event.target.closest('[data-t20-tip-open]'))open();});
})();
