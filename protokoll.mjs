export const metrics=['Darts','Rest','Finish'];
export const sides=['home','guest'];
export function newProtocol(){
  return {round:'',date:'',time:'',venue:'',teams:Object.fromEntries(sides.map(side=>[side,{club:'',number:'',captain:'',captainPc:'',pc:{}}])),legs:{}};
}
const legKey=(match,side,leg,metric)=>[match,side,leg,metric].join(':');
export function legEntry(data,match,side,leg,metric,value){
  const key=legKey(match,side,leg,metric);
  if(value!==undefined){
    if(value==='')delete data.legs[key];
    else if(/^\d{1,3}$/.test(value)&&Number(value)<=(metric==='Finish'?170:501))data.legs[key]=value;
  }
  return data.legs[key]||'';
}
const teamLabel={home:'Heim',guest:'Gast'};
const slot=(side,n)=>(side==='home'?'H':'G')+(n>4?'E':'')+n;
function el(parent,tag,text='',cls=''){
  const node=parent.ownerDocument.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node;
}
function table(parent,heading,rows,cls=''){
  const t=el(parent,'table','',cls);
  const tr=el(el(t,'thead'),'tr');heading.forEach(label=>{el(tr,'th',label).scope='col'});
  const body=el(t,'tbody');for(const row of rows){const line=el(body,'tr');row.forEach(value=>el(line,'td',value))}
  return t;
}
export function drawProtocol(parent,data,result,lineups,defaults){
  const first=el(parent,'section','','tdsv-sheet');
  el(first,'p','TESTVORSCHAU · 1 / 2','tdsv-kicker');
  el(first,'h1','TDSV-Steeldartliga - Ligaprotokoll');
  table(first,['Runde','Datum','Zeit','Ort'],[[data.round,data.date.split('-').reverse().join('.'),data.time,data.venue]]);
  el(first,'h2','Mannschaften und ursprüngliche Aufstellungen');
  const teamName=side=>data.teams[side].club||defaults[side];
  const [h,g]=sides.map(side=>data.teams[side]);
  table(first,['Angabe','Heim','Gast'],[
    ['Vereinsname',teamName('home'),teamName('guest')],
    ['Vereinsnummer',h.number,g.number]
  ]);
  table(first,['Platz','PC-Nr.','Heim','Platz','PC-Nr.','Gast'],[
    ['MF',h.captainPc,h.captain,'MF',g.captainPc,g.captain],
    ...Array.from({length:6},(_,i)=>{
      const a=lineups.home[i]||'',b=lineups.guest[i]||'';
      return [slot('home',i+1),h.pc[a]||'',a,slot('guest',i+1),g.pc[b]||'',b];
    })
  ]);
  el(first,'h2','Endergebnis');
  table(first,['Wertung',teamName('home'),teamName('guest')],[['Legs',...result.legs],['Sets',...result.sets]]);
  el(first,'p',result.winner?teamName(result.winner)+' gewinnt':'Unentschieden');
  const signatures=el(first,'div','','tdsv-signatures');
  for(const side of sides)el(signatures,'span','Unterschrift '+teamLabel[side]);

  const second=el(parent,'section','','tdsv-sheet tdsv-matches');
  el(second,'p','TESTVORSCHAU · 2 / 2','tdsv-kicker');
  el(second,'h1','TDSV-Steeldartliga - Spielbericht');
  el(second,'p',teamName('home')+' gegen '+teamName('guest'));
  for(const match of result.matches){
    const block=el(second,'section','','tdsv-game');
    el(block,'h2',match.number+'. '+match.homeSlots+' – '+match.guestSlots+' · '+match.legs.join(' : '));
    el(block,'p',match.home+' – '+match.guest);
    const used=match.legs[0]+match.legs[1];
    table(block,['Leg','Darts H','Rest H','Finish H','Darts G','Rest G','Finish G'],
      Array.from({length:5},(_,i)=>[i+1,...sides.flatMap(side=>metrics.map(metric=>i<used?legEntry(data,match.number,side,i+1,metric):'–'))]));
  }
}
