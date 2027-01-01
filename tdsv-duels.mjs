import {newProtocol,legEntry,metrics,sides} from './protokoll.mjs';
const slots=[[[1],[1]],[[2],[2]],[[3],[3]],[[4],[4]],[[1,2],[3,4]],[[3,4],[1,2]],[[1,4],[2,3]],[[2,3],[1,4]],[[1],[2]],[[2],[1]],[[3],[4]],[[4],[3]]];
const label={home:'Heim',guest:'Gast'};
const table='triple20_tdsv_duels';
export function newTdsV(){
  return {...newProtocol(),phase:'home',initial:{},active:{},scores:[],swaps:[]};
}
export function fixtures(d){
  if(!['revealed','completed'].includes(d.phase))return[];
  return slots.map(([h,g],i)=>{
    const side=(key,nums)=>nums.map(n=>d.active[key][n-1]).join(' + ');
    const score=d.scores[i];
    return {number:i+1,home:score?.homeNames??side('home',h),guest:score?.guestNames??side('guest',g),
      homeSlots:h.map(n=>'H'+n).join(' + '),guestSlots:g.map(n=>'G'+n).join(' + '),legs:score?[score.home,score.guest]:null};
  });
}
export function swapTdsV(d,side,starter,reserve){
  if(d.phase!=='revealed'||![4,6,8].includes(d.scores.length)||!sides.includes(side)||
     ![0,1,2,3].includes(starter)||![4,5].includes(reserve)||!d.active[side][reserve])return false;
  const l=d.active[side];d.swaps.push({side,after:d.scores.length,slot:starter+1,out:l[starter],in:l[reserve]});
  l[starter]=l[reserve];l[reserve]='';return true;
}
export function scoreTdsV(d,index,h,g){
  if(!['revealed','completed'].includes(d.phase)||!Number.isInteger(index)||index<0||index>=12||index>d.scores.length||
     !Number.isInteger(h)||!Number.isInteger(g)||Math.max(h,g)!==3||Math.min(h,g)<0||Math.min(h,g)>2)return false;
  const m=fixtures(d)[index];d.scores[index]={home:h,guest:g,homeNames:m.home,guestNames:m.guest};
  if(d.scores.length===12)d.phase='completed';return true;
}
export function outcome(d){
  const result={legs:[0,0],sets:[0,0],matches:fixtures(d),winner:null};
  for(const s of d.scores){result.legs[0]+=s.home;result.legs[1]+=s.guest;result.sets[s.home>s.guest?0:1]++}
  if(result.sets[0]!==result.sets[1])result.winner=result.sets[0]>result.sets[1]?'home':'guest';
  return result;
}
function node(parent,tag,text=''){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function button(parent,text,action){const b=node(parent,'button',text);b.type='button';b.className='secondary';b.onclick=action;return b}
function field(parent,text,value='',type='text'){
  const l=node(parent,'label',text),i=node(l,'input');i.type=type;i.value=value;i.maxLength=80;return i;
}
function cloud(){const c=window.T20Cloud;if(!c?.isAdmin||!c.user||!c.client)throw Error('Anmeldung als Turnierleitung erforderlich.');return c.client}

export async function openTdsv(panel){
  panel.hidden=false;panel.replaceChildren();
  const heading=node(panel,'h2','TDSV-Steeldart · 12 feste Spiele');
  node(panel,'p','Die Aufstellungen und PC-Nummern bleiben im geschützten Bereich. Bitte das Gerät bei der Aufstellung nacheinander an Heim und Gast übergeben.');
  const status=node(panel,'p');status.setAttribute('role','status');
  const controls=node(panel,'div'),body=node(panel,'div');
  let stored=null,busy=false;
  const message=e=>status.textContent=e?.message||String(e);
  const run=fn=>async()=>{
    if(busy)return;busy=true;panel.setAttribute('aria-busy','true');status.textContent='';
    try{await fn()}catch(e){message(e)}finally{busy=false;panel.removeAttribute('aria-busy')}
  };
  async function save(next){
    const db=cloud();
    const request=stored?db.from(table).update({data:next,revision:stored.revision+1,updated_at:new Date().toISOString()}).eq('id',stored.id).eq('revision',stored.revision):db.from(table).insert({data:next});
    const {data,error}=await request.select('id,revision,data').maybeSingle();
    if(error)throw error;
    if(!data)throw Error('Das Duell wurde auf einem anderen Gerät bearbeitet. Bitte in der Liste neu öffnen.');
    stored=data;render();status.textContent='Online gespeichert.';panel.dispatchEvent(new Event('tdsv-saved'));
  }
  async function list(){
    stored=null;body.replaceChildren();
    const {data,error}=await cloud().from(table).select('id,data,revision').order('updated_at',{ascending:false}).limit(40);
    if(error)throw error;
    for(const d of data??[]){
      if(d.data.phase==='discarded')continue;
      const {teams,date,phase}=d.data;
      // Vor der Freigabe nicht einmal Mannschaftsdetails in der Auswahl anzeigen.
      button(body,['revealed','completed'].includes(phase)?
        (date||'')+' · '+teams.home.club+' – '+teams.guest.club+(phase==='completed'?' · abgeschlossen':''):
        'Verdeckte Aufstellung · '+d.id.slice(0,8),run(async()=>{stored=d;render()}));
    }
    if(!body.childElementCount)node(body,'p','Noch keine TDSV-Duelle im neuen Format.');
  }
  button(controls,'Neues TDSV-Duell',run(async()=>{stored=null;render(newTdsV())}));
  button(controls,'Gespeicherte TDSV-Duelle',run(list));
  function render(draft){
    if(!panel.isConnected)return;
    body.replaceChildren();
    const d=draft??stored?.data;if(!d)return;
    const next=()=>structuredClone(d);
    if(['home','guest'].includes(d.phase)){
      const side=d.phase,key=label[side],team=d.teams[side];
      node(body,'h3',key+'aufstellung');
      if(side==='guest')node(body,'p','Die bestätigte Heimaufstellung bleibt verdeckt.');
      const fields=node(body,'div');fields.className='grid';
      const matchFields=side==='home'?[['round','Runde','text'],['date','Datum','date'],['time','Uhrzeit','time'],['venue','Ort','text']].map(([k,l,t])=>[k,field(fields,l,d[k],t)]):[];
      const teamFields=[['club','Verein'],['number','Vereinsnummer'],['captain','Mannschaftsführer'],['captainPc','PC-Nr. des MF']].map(([k,l])=>[k,field(fields,l,team[k])]);
      const slots=Array.from({length:6},(_,i)=>[field(fields,i<4?'Startplatz '+(i+1):'Ersatz '+(i-3)),field(fields,'PC-Nr. Platz '+(i+1))]);
      button(body,key+'aufstellung bestätigen',run(async()=>{
        const n=next(),names=slots.map(([f])=>f.value.trim()),club=teamFields[0][1].value.trim();
        if(!club||names.slice(0,4).some(v=>!v)||new Set(names.filter(Boolean).map(v=>v.toLocaleLowerCase('de'))).size!==names.filter(Boolean).length)throw Error('Verein und vier unterschiedliche Starter sind erforderlich.');
        for(const [k,f] of matchFields)n[k]=f.value.trim();
        for(const [k,f] of teamFields)n.teams[side][k]=f.value.trim();
        n.teams[side].pc=Object.fromEntries(names.flatMap((name,i)=>name?[[name,slots[i][1].value.trim()]]:[]));
        n.initial[side]=names;n.active[side]=[...names];n.phase=side==='home'?'guest':'ready';await save(n);
      }));
      return;
    }
    if(d.phase==='ready'){
      node(body,'p','Beide Aufstellungen sind bestätigt. Erst durch Aufdecken wird der Ergebnisstand öffentlich.');
      button(body,'Aufstellungen aufdecken',run(async()=>{const n=next();n.phase='revealed';await save(n)}));return;
    }
    const result=outcome(d);
    node(body,'h3',d.teams.home.club+' – '+d.teams.guest.club);
    node(body,'p',d.scores.length+'/12 · Sets '+result.sets.join(':')+' · Legs '+result.legs.join(':')+
      (d.phase==='completed'?(result.winner?' · Sieger: '+d.teams[result.winner].club:' · Unentschieden'):''));
    node(body,'p','Pro Leg: Darts = geworfene Pfeile, Rest = Punkte am Legende, Finish = ausgecheckte Punkte des Siegers. Im Doppel zählt je Team.');
    if(d.phase==='revealed'&&[4,6,8].includes(d.scores.length)){
      const swaps=node(body,'details');node(swaps,'summary','Ersatzspieler einwechseln');
      for(const side of sides){
        const box=node(swaps,'div');node(box,'p',label[side]);const out=node(box,'select'),into=node(box,'select');
        d.active[side].forEach((name,i)=>{if(name)node(i<4?out:into,'option',name).value=String(i)});
        const change=button(box,'Wechsel speichern',run(async()=>{const n=next();if(!swapTdsV(n,side,+out.value,+into.value))throw Error('Kein zulässiger Wechsel.');await save(n)}));
        change.disabled=!into.options.length;
      }
    }
    for(const m of result.matches){
      const card=node(body,'details');node(card,'summary',m.number+'. '+m.home+' – '+m.guest+(m.legs?' · '+m.legs.join(':'):''));
      if(m.number>d.scores.length+1)continue;
      const score=node(card,'select');
      for(const value of ['','3:0','3:1','3:2','2:3','1:3','0:3'])node(score,'option',value||'Ergebnis auswählen').value=value;
      score.value=m.legs?.join(':')||'';
      const entries=[];
      const legBox=node(card,'div');
      const build=()=>{
        legBox.replaceChildren();entries.length=0;
        const length=score.value?score.value.split(':').reduce((a,b)=>a+Number(b),0):0;
        for(let l=1;l<=length;l++){
          node(legBox,'h4','Leg '+l);const grid=node(legBox,'div');grid.className='grid';
          for(const side of sides)for(const metric of metrics){
            const input=field(grid,label[side]+' · '+metric,legEntry(d,m.number,side,l,metric));input.inputMode='numeric';input.maxLength=3;
            entries.push([side,l,metric,input]);
          }
        }
      };
      score.onchange=build;build();
      button(card,'Spiel speichern',run(async()=>{
        const n=next();
        if(!score.value||!scoreTdsV(n,m.number-1,...score.value.split(':').map(Number)))throw Error('Bitte ein gültiges Ergebnis wählen.');
        for(const [side,l,metric,input] of entries){
          const value=input.value.trim();
          if(legEntry(n,m.number,side,l,metric,value)!==value)throw Error('Ungültiger Wert für '+metric+' in Leg '+l+'.');
        }
        for(const side of sides)for(let l=entries.length/6+1;l<=5;l++)for(const metric of metrics)legEntry(n,m.number,side,l,metric,'');
        await save(n);
      }));
    }
    if(d.phase==='completed'){
      button(body,'TDSV-Original als PDF speichern',run(async()=>{
        const {makeOriginal}=await import('./tdsv/original.mjs');
        const bytes=await makeOriginal(d,result,d.initial,{},undefined,{test:false});
        const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
        const a=node(body,'a');a.href=url;a.download='TDSV-Ligaprotokoll'+(d.date?'-'+d.date:'')+'.pdf';a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      }));
      const mail=node(body,'a','Mailentwurf öffnen (PDF manuell anhängen)');
      mail.href='mailto:?subject='+encodeURIComponent('TDSV-Ligaprotokoll · '+d.teams.home.club+' – '+d.teams.guest.club);
    }
    if(d.phase==='revealed')button(body,'Duell verwerfen',run(async()=>{
      if(confirm('Duell verwerfen? Der öffentliche Ergebnisstand verschwindet.')){const n=next();n.phase='discarded';await save(n);await list()}
    }));
  }
  await run(list)();heading.scrollIntoView({block:'nearest'});
}
