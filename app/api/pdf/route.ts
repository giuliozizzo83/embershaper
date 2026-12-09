import { jsPDF } from "jspdf";
// Vite incorpora i font nel bundle server: il PDF resta identico su ogni dispositivo.
// @ts-expect-error Vite trasforma il font in un data URL durante la build.
import arcanaSansRegular from "./fonts/DejaVuSans.ttf?inline";
// @ts-expect-error Vite trasforma il font in un data URL durante la build.
import arcanaSansBold from "./fonts/DejaVuSans-Bold.ttf?inline";
// @ts-expect-error Vite trasforma il font in un data URL durante la build.
import arcanaSerifBold from "./fonts/DejaVuSerif-Bold.ttf?inline";

type Pair = [string, string];
type Row = { title: string; rows: string[] };
type Spell = { name:string; level:number; school?:string; prepared?:boolean };
type Companion = { name:string; kind:string; ac:string; defenseFormula?:string; classFeatures?:string[]; hp:string; currentHp?:string; speed:string; stats:string; size?:string; creatureType?:string; cr?:string; source?:string; skills?:string; senses?:string; traits?:string; actions:string; notes:string };
type Payload = {
  name?:string; classLabel?:string; subclassLabel?:string; totalLevel?:number; identity?:Pair[];
  abilities?:{name:string;short:string;score:number;modifier:string}[];
  combat?:Pair[]; attacks?:{name:string;bonus:string;damage:string}[];
  saves?:{name:string;bonus:string;proficient:boolean}[]; defenseFormula?:string;
  skills?:{name:string;ability?:string;bonus:string;rank:number}[]; sections?:Row[];
  proficiency?:string; passivePerception?:string; inspiration?:boolean;
  hp?:{current:string;maximum:string;temporary:string}; hitDice?:string;
  deathSaves?:{successes:number;failures:number}; equipment?:string; equipmentItems?:string[];
  coins?:Pair[]; background?:{name:string;deity?:string;feature?:string;tools?:string};
  spellcasting?:{className:string;ability:string;save:string;attack:string;selection?:string;selectionLabel?:string}[];
  spellSlots?:number[]; usedSpellSlots?:number[]; pactSpellSlots?:number[]; usedPactSpellSlots?:number[];
  spells?:Spell[]; companions?:Companion[];
};

const clean=(value:unknown,fallback="-")=>typeof value==="string"&&value.trim()?value.trim():fallback;
const list=(value:unknown,max=500)=>Array.isArray(value)?value.slice(0,max).map(v=>clean(v,"")).filter(Boolean):[];

export function makePdf(payload:Payload){
  const doc=new jsPDF({orientation:"portrait",unit:"mm",format:"a4",compress:true});
  const installFont=(filename:string,dataUrl:string,family:string,style:"normal"|"bold")=>{
    const base64=dataUrl.includes(",")?dataUrl.slice(dataUrl.indexOf(",")+1):dataUrl;
    doc.addFileToVFS(filename,base64);
    doc.addFont(filename,family,style);
  };
  installFont("ArcanaSans-Regular.ttf",arcanaSansRegular,"ArcanaSans","normal");
  installFont("ArcanaSans-Bold.ttf",arcanaSansBold,"ArcanaSans","bold");
  installFont("ArcanaSerif-Bold.ttf",arcanaSerifBold,"ArcanaSerif","bold");
  const W=210,H=297,M=12,BOTTOM=286;
  const C={
    ink:[37,30,24] as [number,number,number], muted:[112,100,87] as [number,number,number],
    green:[49,85,66] as [number,number,number], greenDark:[32,60,48] as [number,number,number],
    gold:[180,135,63] as [number,number,number], burgundy:[123,45,56] as [number,number,number],
    parchment:[246,240,228] as [number,number,number], parchmentDark:[233,222,199] as [number,number,number],
    rule:[203,185,149] as [number,number,number], white:[255,255,255] as [number,number,number],
  };
  const name=clean(payload.name,"Personaggio");
  const textColor=(c=C.ink)=>doc.setTextColor(...c);
  const stroke=(c=C.rule,w=.25)=>{doc.setDrawColor(...c);doc.setLineWidth(w);};
  const font=(family:"times"|"helvetica"="helvetica",style:"normal"|"bold"|"italic"="normal",size=8,color=C.ink)=>{
    const resolvedFamily=family==="times"?"ArcanaSerif":"ArcanaSans";
    const resolvedStyle=family==="times"?"bold":style==="bold"?"bold":"normal";
    doc.setFont(resolvedFamily,resolvedStyle);doc.setFontSize(size);doc.setCharSpace(0);textColor(color);
  };
  const fit=(value:unknown,x:number,y:number,w:number,size=8,style:"normal"|"bold"|"italic"="normal",align:"left"|"center"|"right"="left",color=C.ink,family:"times"|"helvetica"="helvetica")=>{
    const s=clean(value);font(family,style,size,color);let actual=size;
    while(actual>5.5&&doc.getTextWidth(s)>w){actual-=.2;doc.setFontSize(actual);}
    doc.text(s,x,y,{align});
  };
  const label=(value:string,x:number,y:number,align:"left"|"center"|"right"="left",color=C.muted)=>{font("helvetica","bold",6.1,color);doc.text(value.toUpperCase(),x,y,{align});};
  const wrapLines=(value:unknown,w:number,size=7,style:"normal"|"bold"|"italic"="normal")=>{font("helvetica",style,size);return doc.splitTextToSize(clean(value),w) as string[];};
  const wrapped=(value:unknown,x:number,y:number,w:number,size=7,_leading=3.5,color=C.ink,max=99,style:"normal"|"bold"|"italic"="normal")=>{
    void _leading;
    const lines=wrapLines(value,w,size,style).slice(0,max);font("helvetica",style,size,color);doc.text(lines,x,y);return lines;
  };
  const diamond=(x:number,y:number,s=5)=>{stroke(C.gold,.55);doc.line(x,y-s,x+s*.72,y);doc.line(x+s*.72,y,x,y+s);doc.line(x,y+s,x-s*.72,y);doc.line(x-s*.72,y,x,y-s);doc.line(x,y-s*.7,x,y+s*.7);doc.line(x-s*.5,y,x+s*.5,y);};
  const shield=(x:number,y:number,s=4,color=C.green)=>{stroke(color,.5);doc.line(x-s*.7,y-s*.55,x,y-s*.9);doc.line(x,y-s*.9,x+s*.7,y-s*.55);doc.line(x+s*.7,y-s*.55,x+s*.55,y+s*.15);doc.line(x+s*.55,y+s*.15,x,y+s*.9);doc.line(x,y+s*.9,x-s*.55,y+s*.15);doc.line(x-s*.55,y+s*.15,x-s*.7,y-s*.55);};
  const heart=(x:number,y:number,s=3.2)=>{doc.setFillColor(...C.burgundy);doc.circle(x-s*.48,y-s*.18,s*.55,"F");doc.circle(x+s*.48,y-s*.18,s*.55,"F");doc.triangle(x-s,y,x+s,y,x,y+s*1.15,"F");};
  const swords=(x:number,y:number,s=3.2)=>{stroke(C.green,.55);doc.line(x-s,y-s,x+s,y+s);doc.line(x-s,y+s,x+s,y-s);doc.circle(x-s*.95,y+s*.95,.55,"S");doc.circle(x+s*.95,y+s*.95,.55,"S");};
  const section=(x:number,y:number,w:number,h:number,title:string,icon?:"shield"|"swords")=>{
    doc.setFillColor(...C.white);stroke(C.rule,.3);doc.roundedRect(x,y,w,h,2.5,2.5,"FD");stroke(C.gold,.75);doc.line(x+4,y+10,x+w-4,y+10);
    if(icon==="shield")shield(x+7,y+5.6,3);if(icon==="swords")swords(x+7,y+5.6,3);
    fit(title.toUpperCase(),x+(icon?13:5),y+7.2,w-(icon?18:10),9.2,"bold","left",C.greenDark,"times");
  };
  const header=(title:string,page:number,subtitle="")=>{
    doc.setFillColor(...C.white);doc.rect(0,0,W,H,"F");doc.setFillColor(...C.greenDark);doc.rect(0,0,W,8,"F");doc.setFillColor(...C.gold);doc.rect(0,8,W,1.2,"F");
    diamond(16,18,4.8);fit("EMBERSHAPER",25,18,90,15,"bold","left",C.greenDark,"times");fit("SCHEDA PERSONAGGIO - D&D 5e",25,22.3,90,6.2,"normal","left",C.muted);
    fit(title.toUpperCase(),W-M,18,W/2,8,"bold","right",C.greenDark,"times");fit("ESPORTAZIONE - PAGINA "+page,W-M,22.3,70,5.8,"normal","right",C.muted);
    if(subtitle)fit(subtitle,25,27,110,6.1,"italic","left",C.muted);
  };
  const footer=()=>{stroke(C.rule,.3);doc.line(M,H-9,W-M,H-9);fit(name+" - "+clean(payload.classLabel),M,H-5.7,120,5.8,"normal","left",C.muted);fit("EmberShaper - pagina "+doc.getNumberOfPages(),W-M,H-5.7,70,5.8,"normal","right",C.muted);};
  const identity=(key:string)=>clean((payload.identity||[]).find(v=>v?.[0]===key)?.[1]);
  const rows=(title:string)=>(payload.sections||[]).find(s=>s.title===title)?.rows||[];
  const combat=(key:string)=>clean((payload.combat||[]).find(v=>v?.[0]===key)?.[1]);
  const drawCircle=(x:number,y:number,on:boolean,expert=false)=>{doc.setFillColor(...(on?C.green:C.white));stroke(C.green,.4);doc.circle(x,y,1.25,on?"FD":"S");if(expert)doc.circle(x,y,2,"S");};
  const statCell=(x:number,y:number,w:number,title:string,value:string,icon?: "shield"|"heart",accent=C.green)=>{
    doc.setFillColor(...C.parchment);stroke(C.rule,.35);doc.roundedRect(x,y,w,18,2,2,"FD");
    if(icon==="shield")shield(x+6,y+9,3.2,accent);if(icon==="heart")heart(x+6,y+9,3.1);
    fit(title.toUpperCase(),x+(icon?12:4),y+6.2,icon?w-15:w-8,5.8,"bold","left",C.muted);fit(value,icon?x+12:x+w/2,y+14.5,icon?w-15:w-6,13,"bold",icon?"left":"center",accent,"times");
  };

  header("Scheda principale",1);
  fit(name,M,36,90,23,"bold","left",C.ink,"times");
  fit([identity("Specie"),identity("Background"),identity("Giocatore")].filter(v=>v!=="-").join("  -  "),M,42,110,7.6,"normal","left",C.muted);
  fit(clean(payload.classLabel),W-M,35,78,10,"bold","right",C.greenDark,"times");
  fit([clean(payload.subclassLabel,"") ,"LIVELLO "+(payload.totalLevel||"-")].filter(Boolean).join(" - "),W-M,41,78,7,"bold","right",C.burgundy);
  const statY=47,gap=2.2,usable=W-M*2,widths=[30,37,26,29,29,0];widths[5]=usable-widths.slice(0,5).reduce((a,b)=>a+b,0)-gap*5;
  let sx=M;statCell(sx,statY,widths[0],"Classe armatura",combat("Classe Armatura"),"shield",C.green);sx+=widths[0]+gap;
  statCell(sx,statY,widths[1],"Punti ferita",clean(payload.hp?.current)+" / "+clean(payload.hp?.maximum),"heart",C.burgundy);sx+=widths[1]+gap;
  statCell(sx,statY,widths[2],"Iniziativa",combat("Iniziativa"));sx+=widths[2]+gap;
  statCell(sx,statY,widths[3],"Velocità",combat("Velocità"));sx+=widths[3]+gap;
  statCell(sx,statY,widths[4],"Competenza",clean(payload.proficiency));sx+=widths[4]+gap;
  statCell(sx,statY,widths[5],"Percezione",clean(payload.passivePerception));

  const top=70,leftX=M,leftW=42,midX=57,midW=62,rightX=122,rightW=W-M-rightX;
  section(leftX,top,leftW,147,"Caratteristiche");
  (payload.abilities||[]).slice(0,6).forEach((a,i)=>{const col=i%2,row=Math.floor(i/2),x=leftX+2+col*19.5,y=top+14+row*24.5,w=18,h=22;doc.setFillColor(...C.parchment);stroke(C.rule,.35);doc.roundedRect(x,y,w,h,2,2,"FD");doc.setFillColor(...C.gold);doc.rect(x,y,w,1.2,"F");label(a.short,x+w/2,y+6,"center");fit(String(a.score),x+w/2,y+15,w-4,15,"bold","center",C.ink,"times");doc.setFillColor(...C.green);doc.circle(x+w/2,y+18.1,3.4,"F");fit(a.modifier,x+w/2,y+20.2,6,7.2,"bold","center",C.white);});
  label("Ispirazione",leftX+4,top+91);stroke(C.burgundy,.5);doc.setFillColor(...C.burgundy);doc.circle(leftX+34,top+89.5,3.2,payload.inspiration?"FD":"S");
  label("Bonus competenza",leftX+4,top+103);fit(clean(payload.proficiency),leftX+37,top+104,12,12,"bold","right",C.green,"times");
  label("Percezione passiva",leftX+4,top+115);fit(clean(payload.passivePerception),leftX+37,top+116,12,12,"bold","right",C.green,"times");
  label("Formula difesa",leftX+4,top+128);wrapped(payload.defenseFormula,leftX+4,top+134,leftW-8,6.4,3.1,C.muted,4);

  section(midX,top,midW,55,"Tiri salvezza","shield");
  (payload.saves||[]).slice(0,6).forEach((s,i)=>{const y=top+16+i*6.2;drawCircle(midX+6,y-1.1,s.proficient);fit(s.name,midX+10,y,37,6.9,s.proficient?"bold":"normal");fit(s.bonus,midX+midW-5,y,11,7,"bold","right",C.greenDark);});
  section(midX,top+59,midW,88,"Abilità");
  const skills=payload.skills||[];const skillStep=Math.min(5.85,72/Math.max(1,skills.length));
  skills.slice(0,20).forEach((s,i)=>{const y=top+75+i*skillStep;drawCircle(midX+5.5,y-1.1,s.rank>0,s.rank===2);fit(s.name+(s.ability?" ("+s.ability+")":""),midX+9,y,42,6.2,s.rank>0?"bold":"normal");fit(s.bonus,midX+midW-4,y,9,6.7,"bold","right",C.greenDark);});

  section(rightX,top,rightW,70,"Combattimento","swords");
  label("Attacco",rightX+5,top+16);label("Bonus",rightX+39,top+16);label("Danno / tipo",rightX+52,top+16);
  (payload.attacks||[]).slice(0,5).forEach((a,i)=>{const y=top+23+i*9.7;if(i%2===0){doc.setFillColor(...C.parchment);doc.roundedRect(rightX+3,y-4.8,rightW-6,8,1,1,"F");}fit(a.name,rightX+5,y,32,6.4,"bold");fit(a.bonus,rightX+40,y,11,6.4,"bold","left",C.green);const dl=wrapLines(a.damage,rightW-57,5.9);font("helvetica","normal",5.9);doc.text(dl.slice(0,2),rightX+52,y);});
  section(rightX,top+74,rightW,36,"Risorse");
  const resourceRows=rows("Risorse");(resourceRows.length?resourceRows:["Nessuna risorsa registrata"]).slice(0,4).forEach((r,i)=>{fit(r.split("·")[0],rightX+5,top+90+i*6.5,rightW-10,6.5,i===0?"bold":"normal");});
  section(rightX,top+114,rightW,33,"Stato e recupero");
  const status:Pair[]=[["PF temporanei",clean(payload.hp?.temporary)],["Dadi vita disponibili",clean(payload.hitDice)],["Tiri contro morte",(payload.deathSaves?.successes||0)+" successi / "+(payload.deathSaves?.failures||0)+" fallimenti"]];
  status.forEach(([k,v],i)=>{fit(k,rightX+5,top+130+i*6.5,36,6.4);fit(v,rightX+38,top+130+i*6.5,rightW-43,6.3,"bold","left",C.greenDark);});

  section(M,223,W-M*2,54,"Competenze, lingue ed effetti");
  const prof=rows("Competenze e lingue"),effects=rows("Effetti temporanei"),col1=61,col2=54,inner=M+5;
  stroke(C.parchmentDark,.3);doc.line(inner+col1,237,inner+col1,271);doc.line(inner+col1+col2,237,inner+col1+col2,271);
  label("Armi e armature",inner,239);wrapped(prof.find(r=>r.startsWith("Competenze:"))?.replace(/^Competenze:\s*/,"")||"-",inner,246,col1-5,6.3,3.3,C.ink,7);
  label("Strumenti e lingue",inner+col1+5,239);wrapped([payload.background?.tools,prof.find(r=>r.startsWith("Lingue:"))?.replace(/^Lingue:\s*/,"")].filter(Boolean).join(". "),inner+col1+5,246,col2-10,6.3,3.3,C.ink,7);
  label("Effetti attivi",inner+col1+col2+5,239);fit(effects.length?effects.length+" effetto/i attivo/i":"Nessun effetto attivo",inner+col1+col2+5,247,52,8,"bold","left",effects.length?C.burgundy:C.greenDark,"times");wrapped(effects.join(". ")||"Nessuna concentrazione o condizione temporanea.",inner+col1+col2+5,254,W-M-5-(inner+col1+col2),6.1,3.2,C.muted,6);
  footer();

  const detailsPage=(continuation=false)=>{doc.addPage();header(continuation?"Dettagli - continuazione":"Inventario, capacità e tratti",doc.getNumberOfPages());if(!continuation){fit("Dettagli di "+name,M,36,100,19,"bold","left",C.ink,"times");fit("Contenuti completi organizzati per consultazione e stampa",M,42,120,7.1,"normal","left",C.muted);}};
  detailsPage();
  const colGap=5,colW=(W-M*2-colGap)/2,startY=48;
  let flow={col:0,x:M,y:startY};
  const nextCol=()=>{if(flow.col===0){flow={col:1,x:M+colW+colGap,y:startY};}else{footer();detailsPage(true);flow={col:0,x:M,y:34};}};
  const estimate=(items:string[])=>{let h=15;items.forEach(item=>h+=wrapLines(item,colW-10,6.7).length*3.25+2.4);return Math.max(24,h);};
  const block=(title:string,items:string[],forceNext=false)=>{
    const safe=items.length?items:["-"],needed=estimate(safe),fresh=flow.col===0?startY:startY;
    if(forceNext&&flow.col===0)nextCol();if(flow.y+needed>BOTTOM&&needed<=BOTTOM-fresh)nextCol();
    if(needed<=BOTTOM-flow.y){section(flow.x,flow.y,colW,needed,title);let y=flow.y+16;safe.forEach(item=>{const lines=wrapLines(item,colW-10,6.7);font("helvetica","normal",6.7);doc.text(lines,flow.x+5,y);y+=lines.length*3.25+2.4;stroke(C.parchmentDark,.2);doc.line(flow.x+5,y-1.4,flow.x+colW-5,y-1.4);});flow.y+=needed+5;return;}
    const remaining=[...safe];let continued=false;
    while(remaining.length){const available=BOTTOM-flow.y;if(available<25){nextCol();continue;}const picked:string[]=[];let used=15;while(remaining.length){const rh=wrapLines(remaining[0],colW-10,6.7).length*3.25+2.4;if(used+rh>available)break;picked.push(remaining.shift()!);used+=rh;}if(!picked.length){picked.push(remaining.shift()!);used=Math.min(available,estimate(picked));}section(flow.x,flow.y,colW,used,continued?title+" - continua":title);let y=flow.y+16;picked.forEach(item=>{const lines=wrapLines(item,colW-10,6.7);font("helvetica","normal",6.7);doc.text(lines,flow.x+5,y);y+=lines.length*3.25+2.4;});flow.y+=used+5;continued=true;if(remaining.length)nextCol();}
  };
  const equipment=list(payload.equipmentItems).length?list(payload.equipmentItems):clean(payload.equipment).split(/\s*[;\n]\s*/).filter(Boolean);
  block("Inventario",equipment);
  block("Monete e valute",[(payload.coins||[]).map(([k,v])=>k+" "+clean(v,"0")).join("     ")]);
  const personality=rows("Personalità");
  block("Background e personalità",[clean(payload.background?.name,identity("Background"))+" - "+clean(payload.background?.feature,"Privilegio non indicato"),"Divinità: "+clean(payload.background?.deity,"—"),"Strumenti: "+clean(payload.background?.tools,"Nessuno"),...personality]);
  const notes=rows("Equipaggiamento e note").filter(r=>r.startsWith("Note:")).map(r=>r.replace(/^Note:\s*/,""));block("Note",notes);
  if(flow.col===0)nextCol();
  const excluded=new Set(["Personalità","Competenze e lingue","Equipaggiamento e note","Incantesimi preparati","Forme e compagni","Effetti temporanei","Risorse"]);
  (payload.sections||[]).filter(s=>!excluded.has(s.title)&&list(s.rows).length).forEach(s=>block(s.title,list(s.rows)));
  const extraAttacks=(payload.attacks||[]).slice(5).map(a=>a.name+" ("+a.bonus+"): "+a.damage);if(extraAttacks.length)block("Attacchi aggiuntivi",extraAttacks);
  if(resourceRows.length>4)block("Risorse - continuazione",resourceRows.slice(4));if(effects.length)block("Effetti attivi",effects);footer();

  const hasMagic=(payload.spellcasting||[]).length>0||(payload.spells||[]).length>0||(payload.spellSlots||[]).some(Boolean)||(payload.pactSpellSlots||[]).some(Boolean);
  if(hasMagic){
    doc.addPage();header("Scheda degli incantesimi",doc.getNumberOfPages());fit("Grimorio di "+name,M,36,100,20,"bold","left",C.ink,"times");fit("Incantesimi preparati, slot disponibili e livelli di magia",M,42,130,7.2,"normal","left",C.muted);
    const cast=(payload.spellcasting||[])[0],summary:Pair[]=[["Classe da incantatore",clean(cast?.className)],["Caratteristica",clean(cast?.ability)],["CD tiro salvezza",clean(cast?.save)],["Bonus attacco",clean(cast?.attack)],["Preparati",clean(cast?.selection)]];
    const sumGap=2,sumW=(W-M*2-sumGap*4)/5;summary.forEach(([k,v],i)=>{const x=M+i*(sumW+sumGap);doc.setFillColor(...C.parchment);stroke(C.rule,.35);doc.roundedRect(x,48,sumW,18,2,2,"FD");label(k,x+3,54);fit(v,x+3,62,sumW-6,10.5,"bold","left",i===2?C.burgundy:C.greenDark,"times");});
    const pact=payload.pactSpellSlots||[],pactUsed=payload.usedPactSpellSlots||[];let spellTop=72;if(pact.some(Boolean)){const lvl=pact.findIndex(Boolean)+1,total=pact[lvl-1]||0,used=Math.min(total,pactUsed[lvl-1]||0);doc.setFillColor(...C.parchment);stroke(C.burgundy,.4);doc.roundedRect(M,69,W-M*2,9,1.5,1.5,"FD");fit("Slot del Patto - livello "+lvl+": "+(total-used)+"/"+total+" disponibili",M+4,75,W-M*2-8,6.7,"bold","left",C.burgundy);spellTop=83;}
    const sg=4,sw=(W-M*2-sg*2)/3,groups=[[0,1,2],[3,4,5],[6,7,8,9]],heights=[[45,76,76],[63,63,71],[47,47,47,47]],overflow:Spell[]=[];
    const spellBox=(x:number,y:number,w:number,h:number,level:number)=>{
      doc.setFillColor(...C.white);stroke(C.rule,.3);doc.roundedRect(x,y,w,h,2.2,2.2,"FD");doc.setFillColor(...C.parchment);doc.roundedRect(x+2,y+2,w-4,10,1.5,1.5,"F");
      doc.setFillColor(...C.greenDark);doc.triangle(x+3,y+3,x+11,y+7,x+3,y+12,"F");fit(String(level),x+6,y+9,5,7.5,"bold","center",C.white,"times");fit(level===0?"TRUCCHETTI":"LIVELLO "+level,x+14,y+9,w-28,7.2,"bold","left",C.greenDark,"times");
      if(level>0){const total=payload.spellSlots?.[level-1]||0,used=Math.min(total,payload.usedSpellSlots?.[level-1]||0);fit("DISP. "+(total-used)+"/"+total,x+w-4,y+9,18,5.8,"bold","right",C.burgundy);for(let i=0;i<Math.min(total,6);i++){doc.setFillColor(...(i<used?C.burgundy:C.white));stroke(C.burgundy,.3);doc.circle(x+w-5-i*4,y+16,1.25,i<used?"FD":"S");}}
      let sy=y+(level>0?22:18);(payload.spells||[]).filter(s=>s.level===level).forEach(s=>{const rh=s.school?7:5.2;if(sy+rh>y+h-3){overflow.push(s);return;}drawCircle(x+5,sy-1,s.prepared!==false);fit(s.name,x+9,sy,w-14,6.4,s.prepared===false?"normal":"bold");if(s.school)fit(s.school,x+9,sy+3,w-14,5.4,"italic","left",C.muted);sy+=rh;});if(!(payload.spells||[]).some(s=>s.level===level))fit("Nessun incantesimo",x+9,sy,w-14,6,"italic","left",C.muted);
    };
    groups.forEach((levels,col)=>{let y=spellTop;const x=M+col*(sw+sg);levels.forEach((level,i)=>{spellBox(x,y,sw,heights[col][i],level);y+=heights[col][i]+sg;});});
    fit("Cerchio pieno: preparato o sempre disponibile. Cerchio bordeaux: slot consumato.",M,282,150,5.8,"normal","left",C.muted);footer();
    if(overflow.length){doc.addPage();header("Incantesimi - continuazione",doc.getNumberOfPages());let y=35,last=-1;overflow.forEach(s=>{if(y>278){footer();doc.addPage();header("Incantesimi - continuazione",doc.getNumberOfPages());y=35;last=-1;}if(s.level!==last){fit(s.level===0?"Trucchetti":"Livello "+s.level,M,y,80,10,"bold","left",C.greenDark,"times");stroke(C.gold,.6);doc.line(M,y+2,W-M,y+2);y+=9;last=s.level;}drawCircle(M+2,y-1,s.prepared!==false);fit(s.name,M+7,y,85,7,"bold");fit(s.school||"",M+100,y,95,6.2,"italic","left",C.muted);y+=7;});footer();}
  }

  (payload.companions||[]).forEach((c,index)=>{
    doc.addPage();header(clean(c.kind,"Forma o compagno"),doc.getNumberOfPages());fit(clean(c.name,"Creatura"),M,37,105,22,"bold","left",C.ink,"times");fit([c.size,c.creatureType,c.cr?"GS "+c.cr:"",c.source].filter(Boolean).join(" - "),M,43,105,7,"italic","left",C.muted);
    const hp=c.currentHp?c.currentHp+" / "+clean(c.hp):clean(c.hp),cw=27,cg=2;statCell(116,31,cw,"CA",clean(c.ac),undefined,C.burgundy);statCell(116+cw+cg,31,cw,"PF",hp);statCell(116+(cw+cg)*2,31,38,"Velocità",clean(c.speed));
    section(M,58,W-M*2,31,"Caratteristiche");fit(clean(c.stats),W/2,78,W-M*2-12,9.5,"bold","center",C.greenDark,"times");
    const half=(W-M*2-5)/2;section(M,94,half,56,"Abilità e sensi");wrapped(clean(c.skills)+"\n"+clean(c.senses),M+5,110,half-10,7.2,4,C.ink,10);
    section(M+half+5,94,half,56,"Tratti");wrapped(c.traits,M+half+10,110,half-10,7.2,4,C.ink,10);
    section(M,155,W-M*2,58,"Azioni e attacchi");wrapped(c.actions,M+5,171,W-M*2-10,7.3,4,C.ink,10);
    const noteText=[c.defenseFormula?"CA effettiva: "+c.defenseFormula:"",...list(c.classFeatures).map(v=>"- "+v),clean(c.notes,"")].filter(Boolean).join("\n")||"Nessuna nota inserita";
    section(M,218,W-M*2,58,"Note");wrapped(noteText,M+5,234,W-M*2-10,7.1,4,C.ink,10);
    fit((index+1)+" di "+(payload.companions||[]).length,W-M-5,272,30,6,"bold","right",C.muted);footer();
    const overflowBlocks:[string,string[]][]=[],actionLines=wrapLines(c.actions,W-M*2-10,7.3),noteLines=wrapLines(noteText,W-M*2-10,7.1);if(actionLines.length>10)overflowBlocks.push(["Azioni e attacchi",actionLines.slice(10)]);if(noteLines.length>10)overflowBlocks.push(["Note",noteLines.slice(10)]);
    if(overflowBlocks.length){doc.addPage();header(clean(c.kind,"Creatura")+" - continuazione",doc.getNumberOfPages(),clean(c.name));let y=35;overflowBlocks.forEach(([title,lines])=>{const h=Math.min(230,18+lines.length*4);section(M,y,W-M*2,h,title);font("helvetica","normal",7.2);doc.text(lines,M+5,y+16);y+=h+6;});footer();}
  });
  return doc.output("arraybuffer");
}

export async function POST(request:Request){
  try{const form=await request.formData();const raw=form.get("payload");if(typeof raw!=="string"||raw.length>500000)return new Response("Payload non valido",{status:400});const payload=JSON.parse(raw) as Payload;const pdf=makePdf(payload);const safe=clean(payload.name,"personaggio").replace(/[^a-zA-Z0-9_-]+/g,"-");return new Response(pdf,{headers:{"Content-Type":"application/pdf","Content-Disposition":"inline; filename="+safe+"-scheda.pdf","Cache-Control":"no-store"}});}catch{return new Response("Impossibile creare il PDF",{status:500});}
}
