// Código original produzido para Hack Brasil em 30/11/2026. Sem dependências.
export function validate(s) {
  const errors=[];
  const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
  if(!s||s.version!==1) return ['Arquivo de plano incompatível.'];
  if(!date(s.date)) errors.push('Informe uma data válida para o preparo.');
  if(!number(s.students,1,10000)||!Number.isInteger(s.students)) errors.push('Matrículas: informe um inteiro de 1 a 10.000.');
  if(!number(s.buffer,0,50)) errors.push('Margem: informe de 0% a 50%.');
  if(!Array.isArray(s.attendance)||s.attendance.length<3||s.attendance.length>30||s.attendance.some(v=>!number(v,0,s.students)||!Number.isInteger(v))) errors.push('Informe de 3 a 30 registros de refeições servidas, entre zero e as matrículas.');
  if(s.confirmed!==null&&(!number(s.confirmed,0,s.students)||!Number.isInteger(s.confirmed))) errors.push('Presença confirmada deve ser um inteiro entre zero e as matrículas.');
  if(!Array.isArray(s.items)||s.items.length<1||s.items.length>30) errors.push('O plano precisa ter de 1 a 30 ingredientes.');
  else for(const i of s.items){
    if(!i||typeof i!=='object'){errors.push('Ingrediente inválido.');continue;}
    if(typeof i.name!=='string'||!i.name.trim()||i.name.length>80) errors.push('Nome do ingrediente inválido.');
    if(!number(i.grams,0.1,2000)||!number(i.price,0,10000)||!number(i.pack,0.001,1000)) errors.push('Confira porção, preço e embalagem de '+String(i.name).slice(0,80)+'.');
    if(!Array.isArray(i.lots)||i.lots.length>30||i.lots.some(l=>!l||!number(l.kg,0,10000)||!date(l.expiry))) errors.push('Confira quantidade e validade dos lotes de '+String(i.name).slice(0,80)+'.');
  }
  return errors;
}
export function plan(s){
  const errors=validate(s);if(errors.length)throw new Error(errors.join(' '));
  const average=s.attendance.reduce((a,b)=>a+b,0)/s.attendance.length;
  const projected=s.attendance.reduce((a,b)=>a+b,0)*(100+s.buffer)/(s.attendance.length*100);
  // Remove apenas ruído numérico junto de inteiros, preservando o arredondamento para cima.
  const forecast=Math.min(s.students,Math.ceil(projected-4*Number.EPSILON*Math.max(1,projected)));
  const meals=s.confirmed===null?forecast:s.confirmed;
  const items=s.items.map(i=>{
    const required=meals*i.grams/1000;
    let remaining=required, used=0, expired=0;
    const lots=i.lots.map((l,index)=>({...l,lotNumber:index+1})).sort((a,b)=>a.expiry.localeCompare(b.expiry)).map(l=>{
      const valid=l.expiry>=s.date;
      const take=valid?Math.min(remaining,l.kg):0;
      if(valid){remaining=Math.max(0,remaining-take);used+=take;}else expired+=l.kg;
      return {...l,valid,used:take,left:l.kg-take};
    });
    const packages=Math.ceil(Math.max(0,remaining-1e-9)/i.pack);
    const buy=packages*i.pack;
    const baselinePackages=Math.ceil((s.students*i.grams/1000-1e-9)/i.pack);
    return {...i,lots,required,used,expired,packages,buy,cost:buy*i.price,baselineCost:baselinePackages*i.pack*i.price,surplus:Math.max(0,buy-remaining)};
  });
  return {average,forecast,meals,items,forecastOnly:s.confirmed===null,
    cost:items.reduce((a,i)=>a+i.cost,0),baselineCost:items.reduce((a,i)=>a+i.baselineCost,0),
    stockUsed:items.reduce((a,i)=>a+i.used,0),expired:items.reduce((a,i)=>a+i.expired,0),
    preparationReduction:items.reduce((a,i)=>a+(s.students-meals)*i.grams/1000,0),
    warnings:[...(s.confirmed===null?['Estimativa pelo histórico: confirme a presença antes de reduzir o preparo.']:[]),...(Math.max(...s.attendance)-Math.min(...s.attendance)>s.students*.2?['Histórico variável: a média pode subestimar dias de maior presença.']:[]),...(Math.max(...s.attendance)>meals?['O plano está abaixo do maior registro recente. Confira eventos e demanda antes de aprovar.']:[])]};
}
export const example=()=>({version:1,date:'2026-12-01',students:240,buffer:10,confirmed:null,attendance:[182,196,188,204,190],items:[
  {name:'Arroz',grams:60,price:6,pack:5,lots:[{kg:8,expiry:'2026-12-15'},{kg:2,expiry:'2026-12-02'}]},
  {name:'Feijão',grams:40,price:9,pack:1,lots:[{kg:4,expiry:'2026-12-08'}]},
  {name:'Abóbora',grams:80,price:4,pack:1,lots:[{kg:6,expiry:'2026-12-01'},{kg:3,expiry:'2026-11-29'}]},
  {name:'Cenoura',grams:40,price:5,pack:1,lots:[{kg:3,expiry:'2026-12-03'}]}
]});
export function csv(s,p){
 const decimal=(v,digits)=>v.toFixed(digits).replace('.',',');
 const cell=v=>'"'+String(v).replaceAll('"','""')+'"';
 const rows=[['Data','Ingrediente','Preparo (kg)','Estoque utilizado (kg)','Lotes vencidos (kg)','Embalagens','Compra (kg)','Custo estimado (R$)'],...p.items.map(i=>[s.date,i.name,decimal(i.required,3),decimal(i.used,3),decimal(i.expired,3),i.packages,decimal(i.buy,3),decimal(i.cost,2)])];
 // Neutraliza fórmulas de planilhas quando o nome é fornecido pelo usuário.
 return '\ufeff'+rows.map(r=>r.map(v=>cell(/^[=+@\-\t\r]/.test(String(v))?"'"+v:v)).join(';')).join('\r\n');
}
