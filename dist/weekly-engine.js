// Motor semanal determinista. Mesma demanda e restrições; varia apenas a ordem dos lotes.
export function addDays(date, days) {
  const d=new Date(date+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10);
}
export function serviceDates(start) {
  const dates=[];let day=start;
  while(dates.length<5){const weekday=new Date(day+'T12:00:00Z').getUTCDay();if(weekday!==0&&weekday!==6)dates.push(day);day=addDays(day,1);}
  return dates;
}
// Próximo serviço: calendário útil atual (feriados precisam de revisão humana).
export const nextServiceDate=last=>serviceDates(addDays(last,1))[0];
// Apenas diferenças comparativas: tolerância absoluta de 0,0000001 kg/R$
// e 64 ULPs relativos para somas grandes. Não modifica estoque, consumo ou custo.
export function stableDifference(a,b){const delta=a-b;return Math.abs(delta)<=Math.max(1e-7,64*Number.EPSILON*Math.max(Math.abs(a),Math.abs(b)))?0:delta;}
export const comparisonMoney=n=>(Math.abs(n)<0.005?0:n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const validDate=v=>typeof v==='string'&&v>='2000-01-01'&&v<='2099-12-31'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const numeric=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const ceil=v=>Math.ceil(v-4*Number.EPSILON*Math.max(1,Math.abs(v)));
export function validateWeek(s){
  if(!s||s.schemaVersion!==2)return ['Formato semanal incompatível. Use um plano de versão 2.'];
  const errors=[];
  if(!numeric(s.students,1,10000)||!Number.isInteger(s.students))errors.push('Matrículas: informe um inteiro de 1 a 10.000.');
  if(!numeric(s.buffer,0,50))errors.push('Margem deve estar entre 0% e 50%.');
  if(!Array.isArray(s.days)||s.days.length!==5)errors.push('O plano deve conter exatamente cinco dias de serviço.');
  else {
    const dates=[];
    for(const d of s.days){
      if(!d||!validDate(d.date)){errors.push('Data de serviço inválida (use 2000 a 2099).');continue;}
      dates.push(d.date);
      if(!Array.isArray(d.history)||d.history.length<3||d.history.length>30||d.history.some(v=>!numeric(v,0,s.students)||!Number.isInteger(v)))errors.push('Cada dia precisa de 3 a 30 registros inteiros entre zero e as matrículas.');
      if(d.confirmed!==null&&(!numeric(d.confirmed,0,s.students)||!Number.isInteger(d.confirmed)))errors.push('Presença confirmada deve ser inteira e não superar as matrículas.');
    }
    if(dates.length===5&&dates.some((date,i)=>date!==serviceDates(dates[0])[i]))errors.push('Use cinco dias úteis consecutivos; sábados e domingos são pulados.');
  }
  if(!Array.isArray(s.items)||s.items.length<1||s.items.length>30)errors.push('Informe de 1 a 30 ingredientes.');
  else {
    const ids=new Set();
    for(const i of s.items){
      if(!i||typeof i!=='object'){errors.push('Ingrediente inválido.');continue;}
      if(typeof i.id!=='string'||!/^[a-zA-Z0-9_-]{1,40}$/.test(i.id)||ids.has(i.id))errors.push('Identificador de ingrediente inválido ou repetido.');
      ids.add(i.id);
      if(typeof i.name!=='string'||!i.name.trim()||i.name.length>80)errors.push('Nome de ingrediente inválido.');
      if(!numeric(i.grams,0.1,2000)||!numeric(i.price,0,10000)||!numeric(i.pack,0.001,1000))errors.push('Confira porção, preço e tamanho de embalagem.');
      if(!numeric(i.purchaseShelfDays,0,365)||!Number.isInteger(i.purchaseShelfDays))errors.push('Validade das compras: informe 0 a 365 dias inteiros.');
      if(!Array.isArray(i.lots)||i.lots.length>30)errors.push('Informe até 30 lotes por ingrediente.');
      else {
        const lotIds=new Set();
        for(const l of i.lots){
          if(!l||typeof l.id!=='string'||!/^[a-zA-Z0-9_-]{1,40}$/.test(l.id)||lotIds.has(l.id)||!numeric(l.kg,0,10000)||!validDate(l.expiry))errors.push('Lote inválido: confira identificação, kg e validade.');
          if(l)lotIds.add(l.id);
        }
      }
    }
  }
  return errors;
}
export function forecastDay(s,d){
  const sum=d.history.reduce((a,b)=>a+b,0),average=sum/d.history.length;
  const estimated=Math.min(s.students,ceil(sum*(100+s.buffer)/(d.history.length*100)));
  return {average,estimated,meals:d.confirmed===null?estimated:d.confirmed,confirmed:d.confirmed!==null};
}
export function simulateWeek(s,policy='fefo'){
  const errors=validateWeek(s);if(errors.length)throw new Error(errors.join(' '));
  if(!['fifo','fefo'].includes(policy))throw new Error('Política de estoque inválida.');
  const last=s.days.at(-1).date,first=s.days[0].date,nextService=nextServiceDate(last);
  const items=s.items.map(item=>{
    let order=item.lots.length;
    const lots=item.lots.map((l,n)=>({...l,remaining:l.kg,used:0,expired:0,source:'initial',order:n,number:n+1}));
    const ledger=[],purchases=[],expiryEvents=[];
    const expire=(cutoff,inclusive,date)=>{
      for(const l of lots)if(l.remaining>0&&(inclusive?l.expiry<=cutoff:l.expiry<cutoff)){
        const amount=l.remaining;l.expired+=amount;l.remaining=0;
        expiryEvents.push({date,lotId:l.id,source:l.source,expiry:l.expiry,kg:amount,alreadyExpired:l.source==='initial'&&l.expiry<first});
      }
    };
    for(const [dayIndex,day] of s.days.entries()){
      expire(day.date,false,day.date);
      const f=forecastDay(s,day),required=f.meals*item.grams/1000;
      const opening=lots.reduce((n,l)=>n+l.remaining,0),allocations=[];
      let need=required;
      const eligible=lots.filter(l=>l.remaining>0&&l.expiry>=day.date).sort((a,b)=>policy==='fefo'?a.expiry.localeCompare(b.expiry)||a.order-b.order:a.order-b.order);
      for(const l of eligible){
        const take=Math.min(need,l.remaining);if(take<=0)continue;
        l.remaining=Math.max(0,l.remaining-take);l.used+=take;need=Math.max(0,need-take);
        allocations.push({lotId:l.id,number:l.number,source:l.source,expiry:l.expiry,kg:take});
      }
      let packages=0,bought=0;
      if(need>1e-9){
        packages=ceil(need/item.pack);bought=packages*item.pack;
        const l={id:`purchase-${dayIndex+1}`,kg:bought,remaining:Math.max(0,bought-need),used:need,expired:0,source:'purchase',order:order++,number:dayIndex+1,expiry:addDays(day.date,item.purchaseShelfDays)};
        lots.push(l);purchases.push({date:day.date,lotId:l.id,kg:bought,packages,cost:bought*item.price,expiry:l.expiry});
        allocations.push({lotId:l.id,number:l.number,source:'purchase',expiry:l.expiry,kg:need});need=0;
      }
      ledger.push({date:day.date,meals:f.meals,required,opening,allocations,packages,bought,cost:bought*item.price,closing:lots.reduce((n,l)=>n+l.remaining,0)});
    }
    // Fecha o intervalo até o próximo serviço, sem invalidar lotes que vencem nesse próprio dia.
    expire(nextService,false,nextService);
    const initial=item.lots.reduce((n,l)=>n+l.kg,0),bought=purchases.reduce((n,p)=>n+p.kg,0),used=ledger.reduce((n,d)=>n+d.required,0),expired=expiryEvents.reduce((n,e)=>n+e.kg,0),remaining=lots.reduce((n,l)=>n+l.remaining,0);
    const alreadyExpired=expiryEvents.filter(e=>e.alreadyExpired).reduce((n,e)=>n+e.kg,0);
    return {id:item.id,name:item.name,price:item.price,pack:item.pack,initial,bought,used,expired,alreadyExpired,projectedLoss:expired-alreadyExpired,remaining,cost:purchases.reduce((n,p)=>n+p.cost,0),lots,ledger,purchases,expiryEvents,balanceError:initial+bought-used-expired-remaining};
  });
  return {policy,nextServiceDate:nextService,days:s.days.map(d=>({date:d.date,...forecastDay(s,d)})),items,
    totalMeals:s.days.reduce((n,d)=>n+forecastDay(s,d).meals,0),
    cost:items.reduce((n,i)=>n+i.cost,0),bought:items.reduce((n,i)=>n+i.bought,0),
    projectedLoss:items.reduce((n,i)=>n+i.projectedLoss,0),alreadyExpired:items.reduce((n,i)=>n+i.alreadyExpired,0),
    remaining:items.reduce((n,i)=>n+i.remaining,0),used:items.reduce((n,i)=>n+i.used,0)};
}
export function compareWeek(s){
  const baseline=simulateWeek(s,'fifo'),optimized=simulateWeek(s,'fefo');
  const alerts=[];
  for(const i of s.items)for(const l of i.lots){
    if(l.kg<=0)continue;
    const out=optimized.items.find(x=>x.id===i.id).lots.find(x=>x.id===l.id&&x.source==='initial');
    if(l.expiry<s.days[0].date)alerts.push({itemId:i.id,item:i.name,lotId:l.id,type:'expired',expiry:l.expiry,kg:l.kg,used:0,loss:l.kg});
    else if(l.expiry<optimized.nextServiceDate)alerts.push({itemId:i.id,item:i.name,lotId:l.id,type:'near',expiry:l.expiry,kg:l.kg,used:out.used,loss:out.expired});
  }
  return {baseline,optimized,lossReduction:stableDifference(baseline.projectedLoss,optimized.projectedLoss),costReduction:stableDifference(baseline.cost,optimized.cost),alerts};
}
const safeCell=value=>'"'+(/^[\s]*[=+@-]/.test(String(value))||/^[\t\r\n]/.test(String(value))?"'":'')+String(value).replaceAll('"','""')+'"';
const dec=(v,d=3)=>v.toFixed(d).replace('.',',');
export function weeklyCSV(s,result){
  const rows=[['Cenário','Data','Ingrediente','Refeições','Preparo kg','Compra kg','Embalagens','Compra R$','Separação por lote','Saldo após serviço kg']];
  for(const p of [result.baseline,result.optimized])for(let d=0;d<5;d++)for(const i of p.items){const day=i.ledger[d];rows.push([p.policy==='fefo'?'Proposto FEFO':'Referência FIFO',day.date,i.name,day.meals,dec(day.required),dec(day.bought),day.packages,dec(day.cost,2),day.allocations.map(a=>`${a.source==='initial'?'Estoque':'Compra'} ${a.lotId}: ${dec(a.kg)} kg; validade ${a.expiry}`).join(' | '),dec(day.closing)]);}
  return '\ufeff'+rows.map(row=>row.map(safeCell).join(';')).join('\r\n');
}
export function weeklyJSON(s){const e=validateWeek(s);if(e.length)throw new Error(e.join(' '));return JSON.stringify(s,null,2);}
export function parseWeeklyJSON(text){if(text.length>250000)throw new Error('Arquivo excede 250 KB.');const s=JSON.parse(text);const e=validateWeek(s);if(e.length)throw new Error(e.join(' '));return s;}
export function exampleWeek(){
  const dates=serviceDates('2026-12-01');
  return {schemaVersion:2,students:240,buffer:10,days:dates.map((date,n)=>({date,history:[[180,190,200],[190,200,210],[170,180,190],[200,210,220],[160,170,180]][n],confirmed:null})),items:[
    {id:'arroz',name:'Arroz',grams:60,price:6,pack:5,purchaseShelfDays:30,lots:[{id:'A1',kg:55,expiry:'2026-12-30'},{id:'A2',kg:12,expiry:dates[2]}]},
    {id:'feijao',name:'Feijão',grams:40,price:9,pack:1,purchaseShelfDays:30,lots:[{id:'F1',kg:20,expiry:'2026-12-30'},{id:'F2',kg:3,expiry:dates[0]}]},
    {id:'abobora',name:'Abóbora',grams:80,price:4,pack:1,purchaseShelfDays:3,lots:[{id:'B1',kg:60,expiry:'2026-12-10'},{id:'B2',kg:16,expiry:dates[1]},{id:'B3',kg:3,expiry:'2026-11-29'}]},
    {id:'cenoura',name:'Cenoura',grams:40,price:5,pack:1,purchaseShelfDays:5,lots:[{id:'C1',kg:20,expiry:'2026-12-10'},{id:'C2',kg:10,expiry:dates[1]}]}
  ]};
}

// Read-only interpretation of the FEFO ledger: never reallocates food or changes portions.
export function residualActions(plan){
  return plan.items.flatMap(item=>item.lots.filter(l=>l.expired>1e-7&&l.expiry>=plan.days[0].date).map(l=>{
    const availableFrom=l.source==='purchase'?item.purchases.find(p=>p.lotId===l.id).date:plan.days[0].date;
    const lastService=plan.days.filter(d=>d.meals>0&&d.date>=availableFrom&&d.date<=l.expiry).at(-1)?.date??null;
    return {itemId:item.id,ingredient:item.name,lotId:l.id,source:l.source,residualKg:l.expired,expiry:l.expiry,availableFrom,lastService,
      suggestion:l.source==='purchase'?'Revisar a quantidade/embalagem da compra prevista e a disponibilidade com o responsável, sem reduzir o atendimento planejado.':'Conferir o saldo físico e avisar o responsável escolar antes da validade para avaliar uma destinação permitida pelas regras locais.',
      safety:lastService?'Qualquer aproveitamento depende da aprovação do responsável e das condições de conservação. Não usar após a validade; não alterar cardápio ou porções automaticamente.':'Não há serviço com demanda dentro da validade neste plano. Solicitar orientação ao responsável; não sugerir consumo após o vencimento.'};
  }));
}
export const attendanceLabel=confirmed=>confirmed!==null?'presença confirmada':'estimativa a confirmar';
export function exampleWeekTie(){const s=exampleWeek();s.items.find(i=>i.id==='abobora').lots.find(l=>l.id==='B2').kg=40;s.items.forEach(i=>i.lots.sort((a,b)=>a.expiry.localeCompare(b.expiry)));return s;}
