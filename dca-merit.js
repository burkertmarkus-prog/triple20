(function(root){
  'use strict';
  const modes=new Set(['knockout','double','swiss','roundrobin']);
  const weeks=52*7*86400000;
  const ordinal=date=>/^\d{4}-\d{2}-\d{2}$/.test(date||'')?Date.parse(date+'T00:00:00Z'):NaN;
  const points=(n,rank)=>Math.round(10+90*((n-rank)/(n-1))**1.5);
  const compare=(a,b)=>b.points-a.points||a.best.reduce((cmp,p,i)=>cmp||((b.best[i]||0)-p),0)
    ||b.best.slice(a.best.length).reduce((cmp,p)=>cmp||p,0);
  function rank(records,day){
    const now=ordinal(day),players=new Map(),events=new Set();
    for(const t of records){
      const date=ordinal(t.date),marked=ordinal(t.dcaMerit?.announcedOn),n=t.participantCount;
      if(!(date>now-weeks&&date<=now&&marked<=date)||t.dcaMerit?.version!==1||!t.scheduledEventId||events.has(t.scheduledEventId)||
        t.planned||t.endedEarly||['cancelled','shortened'].includes(t.status)||!modes.has(t.mode)||!t.winner||!Number.isInteger(n)||n<6||
        t.results?.length!==n||!t.matches?.length||t.matches.some(m=>m.b!=='Freilos'&&(m.sa==null||m.sb==null)))continue;
      const names=new Set(t.players||[]),keys=t.results.map(r=>r.profileId||t.playerProfileIds?.[r.name]||t.id+':'+r.name);
      if(names.size!==n||new Set(keys).size!==n||new Set(t.results.map(r=>r.name)).size!==n||
        t.results.some(r=>!names.has(r.name)||!Number.isInteger(r.rank)||r.rank<1||r.rank>n))continue;
      events.add(t.scheduledEventId);
      t.results.forEach((result,i)=>{
        const row=players.get(keys[i])||{name:result.name,scores:[]};
        row.name=result.name;row.scores.push(points(n,result.rank));players.set(keys[i],row);
      });
    }
    const rows=[...players.values()].map(({name,scores})=>{
      const best=scores.sort((a,b)=>b-a).slice(0,16);return{name,best,count:scores.length,points:best.reduce((a,b)=>a+b,0)};
    }).sort((a,b)=>compare(a,b)||a.name.localeCompare(b.name,'de'));
    rows.forEach((row,i)=>row.rank=i&&compare(row,rows[i-1])===0?rows[i-1].rank:i+1);
    return rows;
  }
  root.DcaMerit={rank,points};
})(globalThis);
