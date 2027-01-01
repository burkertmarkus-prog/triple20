import {PDFDocument,StandardFonts,rgb} from './pdf-lib.mjs';
import {legEntry,metrics,sides} from '../protokoll.mjs';

const templates=['aufstellung.pdf','spielbericht.pdf'];
export async function makeOriginal(data,result,lineups,defaults,source,{test=true}={}){
  if(result.matches.length!==12||result.matches.some((m,i)=>m.number!==i+1||!m.legs))throw Error('Alle 12 Ergebnisse werden benötigt.');
  const files=source??await Promise.all(templates.map(async name=>{
    const response=await fetch(new URL(name,import.meta.url));
    if(!response.ok)throw Error('Das TDSV-Originalformular konnte nicht geladen werden.');
    return response.arrayBuffer();
  }));
  const pdf=await PDFDocument.create();
  for(const file of files){
    const template=await PDFDocument.load(file);
    const [page]=await pdf.copyPages(template,[0]);
    pdf.addPage(page);
  }
  const font=await pdf.embedFont(StandardFonts.Helvetica);
  const put=(page,w,h)=> (value,x,y,width=100,size=9,left=false)=>{
    const plain=String(value??'').replace(/\s+/gu,' ').trim();
    if(!plain)return;
    const s=[...plain].map(c=>{try{font.encodeText(c);return c}catch{return '?'}}).join('');
    const sx=page.getWidth()/w,sy=page.getHeight()/h;
    const pt=Math.min(size,width*sx/font.widthOfTextAtSize(s,1));
    page.drawText(s,{font,size:pt,x:x*sx-(left?0:font.widthOfTextAtSize(s,pt)/2),y:page.getHeight()-y*sy-pt*.33,color:rgb(.04,.12,.23)});
  };
  const [cover,report]=pdf.getPages();
  const a=put(cover,1050,743),b=put(report,743,1050);
  [data.round,data.date.split('-').reverse().join('.'),data.time,data.venue].forEach((v,i)=>a(v,586,115+i*16,116,8,true));
  sides.forEach((side,i)=>{
    const t=data.teams[side],pc=i?645:217,name=i?717:290;
    a(t.number,name,229,208,9,true);
    a(t.club||defaults[side],name,253,208,9,true);
    a(t.captainPc,pc,294,118);
    a(t.captain,name,294,208,9,true);
    lineups[side].slice(0,6).forEach((player,j)=>{
      a(player&&t.pc[player],pc,316+j*22,118);
      a(player,name,316+j*22,208,9,true);
    });
    a(result.legs[i],i?612:470,481,54,12);
    a(result.sets[i],i?612:470,539,54,12);
  });
  const borders=[105,172,239,306,373,440,507,586,664,731,797,864,929];
  const columns=[[156,194,232,269,306],[505,543,580,618,656]];
  result.matches.forEach((m,index)=>{
    const top=borders[index],height=borders[index+1]-top;
    const played=m.legs[0]+m.legs[1];
    sides.forEach((side,i)=>{
      b(m.legs[i],i?389:347,top+height*.70,34,10);
      for(let leg=1;leg<=played;leg++){
        metrics.forEach((metric,j)=>b(legEntry(data,m.number,side,leg,metric),columns[i][leg-1],
          top+height*(j===0?.23:j===1?.54:.87),25,7));
      }
    });
  });
  if(test){a('Triple20 · Testvorschau',525,692,230,8);b('Triple20 · Testvorschau',371,963,210,8)}
  pdf.setTitle('TDSV-Ligaprotokoll – Vereinsduell');
  return pdf.save();
}
