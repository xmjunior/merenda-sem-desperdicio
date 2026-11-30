import {residualActions,attendanceLabel,exampleWeekTie,nextServiceDate,comparisonMoney,exampleWeek,validateWeek,compareWeek,serviceDates,weeklyCSV,weeklyJSON,parseWeeklyJSON} from './weekly-engine.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:3}),kg=n=>fmt(n)+' kg',money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const dateLabel=d=>d.split('-').reverse().join('/'),weekday=d=>new Date(d+'T12:00:00Z').toLocaleDateString('pt-BR',{weekday:'short',timeZone:'UTC'});
const number=v=>v.trim()===''?NaN:Number(v);
let state=exampleWeek(),comparison=null,compared=false,selectedDay=0;
try{const saved=localStorage.getItem('merenda-week-v2');if(saved){state=parseWeeklyJSON(saved);$('week-status').textContent='Semana recuperada deste dispositivo. Compare os cenários para revisar o plano.';}}catch{$('week-status').textContent='Plano salvo indisponível ou inválido. Exemplo carregado; importe um backup válido se necessário.';}
function renderDays(){
 $('days-grid').innerHTML=state.days.map((d,n)=>`<article class="day-input"><h3>${esc(weekday(d.date))}</h3><p class="date-label">${dateLabel(d.date)}</p><label>Histórico de refeições<input data-day="${n}" data-field="history" aria-label="Histórico do dia ${n+1}" value="${esc(d.history.join(', '))}" inputmode="numeric"></label><label>Presença confirmada<input data-day="${n}" data-field="confirmed" aria-label="Presença confirmada do dia ${n+1}" type="number" min="0" max="10000" step="1" placeholder="Opcional" value="${d.confirmed??''}"></label><div class="day-estimate"><strong id="estimate-${n}">—</strong><span id="estimate-mode-${n}">refeições estimadas</span></div></article>`).join('');
}
function renderInventory(){
 const opened=new Set([...document.querySelectorAll('.stock-item[open]')].map(el=>Number(el.dataset.item)));
 $('week-inventory').innerHTML=state.items.map((i,n)=>`<details class="stock-item" data-item="${n}" ${opened.has(n)||n===0?'open':''}><summary><strong id="item-name-${n}">${esc(i.name)}</strong><span class="stock-summary" id="stock-summary-${n}"></span><span class="stock-warning" id="stock-warning-${n}" hidden></span></summary><div class="stock-body"><div class="stock-parameters"><label>Ingrediente<input aria-label="Nome do ingrediente semanal ${n+1}" data-field="name" maxlength="80" value="${esc(i.name)}"></label><label>Porção crua (g)<input aria-label="Porção semanal de ${esc(i.name)}" data-field="grams" type="number" min="0.1" max="2000" step="0.1" value="${i.grams}"></label><label>Preço por kg (R$)<input aria-label="Preço semanal de ${esc(i.name)}" data-field="price" type="number" min="0" max="10000" step="0.01" value="${i.price}"></label><label>Embalagem (kg)<input aria-label="Embalagem semanal de ${esc(i.name)}" data-field="pack" type="number" min="0.001" max="1000" step="0.001" value="${i.pack}"></label><label>Validade da compra (dias)<input aria-label="Validade de novas compras de ${esc(i.name)}" data-field="purchaseShelfDays" type="number" min="0" max="365" step="1" value="${i.purchaseShelfDays}"></label></div><p class="hint">Lotes na ordem de entrada, do mais antigo para o mais recente. Validade da compra: dias após a aquisição; use 0 para consumir somente no dia.</p>${i.lots.map((l,m)=>`<div class="week-lot" data-lot="${m}"><label>Lote<input aria-label="Identificação do lote ${m+1} de ${esc(i.name)}" value="${esc(l.id)}" readonly></label><label>Quantidade (kg)<input aria-label="Quantidade do lote ${l.id} de ${esc(i.name)}" data-field="kg" type="number" min="0" max="10000" step="0.001" value="${l.kg}"></label><label>Validade<input aria-label="Validade do lote ${l.id} de ${esc(i.name)}" data-field="expiry" type="date" value="${l.expiry}"></label><span class="lot-note" id="lot-note-${n}-${m}"></span><button class="remove" data-action="remove-lot" aria-label="Remover lote ${l.id} de ${esc(i.name)}">Remover</button></div>`).join('')}<div class="actions"><button class="add-lot" data-action="add-lot">Adicionar lote de ${esc(i.name)}</button><button class="remove" data-action="remove-item">Remover ingrediente ${esc(i.name)}</button></div></div></details>`).join('');
}
function refreshFields(){
 $('start-date').value=state.days[0].date;$('week-students').value=state.students;$('week-buffer').value=state.buffer;renderDays();renderInventory();calculate();
}
function invalidate(errors){
 comparison=null;$('week-error').textContent=errors.join(' ');
 for(const id of ['optimize-week','weekly-csv','weekly-print','save-week','export-week'])$(id).disabled=true;
 $('comparison-result').hidden=true;$('baseline-only').hidden=true;$('day-ledger').replaceChildren();$('balance-table').replaceChildren();$('day-summary').textContent='Corrija os campos destacados para gerar um plano válido.';$('total-meals').textContent='—';
 for(let n=0;n<5;n++)$('estimate-'+n).textContent='—';
 $('risk-summary').textContent='Corrija os dados para conferir o estoque e as validades.';$('risk-list').replaceChildren();$('residual-list').replaceChildren();$('residual-summary').textContent='Corrija os dados para gerar ações válidas.';
}
function calculate(){
 state.students=number($('week-students').value);state.buffer=number($('week-buffer').value);
 const errors=validateWeek(state);if(errors.length){invalidate(errors);return false;}
 comparison=compareWeek(state);$('week-error').textContent='';for(const id of ['optimize-week','weekly-csv','weekly-print','save-week','export-week'])$(id).disabled=false;
 $('total-meals').textContent=fmt(comparison.optimized.totalMeals);
 comparison.optimized.days.forEach((d,n)=>{$('estimate-'+n).textContent=d.meals;$('estimate-mode-'+n).textContent=attendanceLabel(state.days[n].confirmed);});
 state.items.forEach((i,n)=>{
  $('item-name-'+n).textContent=i.name;$('stock-summary-'+n).textContent=kg(i.lots.reduce((s,l)=>s+l.kg,0))+' · '+i.lots.length+' lote(s)';
  const exp=i.lots.filter(l=>l.kg>0&&l.expiry<nextServiceDate(state.days.at(-1).date)).length;
  $('stock-warning-'+n).hidden=!exp;$('stock-warning-'+n).textContent=exp+' lote(s) com alerta';
  i.lots.forEach((l,m)=>{const el=$(`lot-note-${n}-${m}`),expired=l.expiry<state.days[0].date;el.textContent=expired?'Já vencido · excluir':l.expiry<nextServiceDate(state.days.at(-1).date)?'Vence antes do próximo serviço':'Válido após a semana';el.classList.toggle('expired',expired);});
 });
 const near=comparison.alerts.filter(a=>a.type==='near'),expired=comparison.optimized.alreadyExpired;
 $('risk-summary').textContent=`${kg(near.reduce((n,a)=>n+a.kg,0))} em lotes que vencem antes do próximo serviço (${dateLabel(comparison.optimized.nextServiceDate)}). ${kg(expired)} já vencidos no início, excluídos de ambos os planos.`;
 $('risk-list').innerHTML=comparison.alerts.map(a=>`<div class="risk-chip ${a.type==='expired'?'expired':''}"><strong>${esc(a.item)} · ${esc(a.lotId)} · ${kg(a.kg)}</strong>${a.type==='expired'?'Vencido em ':'Vence em '}${dateLabel(a.expiry)}</div>`).join('')||'<p>Nenhum lote informado vence até o fim da semana.</p>';
 $('baseline-only').hidden=compared;$('comparison-result').hidden=!compared;$('initial-loss').textContent=kg(comparison.baseline.projectedLoss);$('initial-cost').textContent=money(comparison.baseline.cost);
 if(compared)renderComparison();renderActions();renderDay();return true;
}
function renderActions(){
 const actions=residualActions(comparison.optimized);
 $('residual-summary').textContent=actions.length?`${actions.length} lote(s) com ${kg(actions.reduce((n,a)=>n+a.residualKg,0))} de perda residual projetada mesmo com FEFO. Revisão humana necessária; nenhuma ação é aplicada automaticamente.`:'Nenhuma perda residual projetada em lotes válidos neste cenário FEFO. Lotes já vencidos continuam excluídos; resultado não é garantia de impacto real.';
 $('residual-list').innerHTML=actions.map(a=>`<article class="explanation"><h3>${esc(a.ingredient)} · ${a.source==='purchase'?'Compra prevista':'Estoque'} ${esc(a.lotId)}</h3><p><strong>${kg(a.residualKg)} residuais projetados</strong> · validade ${dateLabel(a.expiry)}</p><p>Último serviço aproveitável: <strong>${a.lastService?dateLabel(a.lastService):'Nenhum com demanda dentro da validade'}</strong></p><p>${esc(a.suggestion)}</p><small>${esc(a.safety)}</small></article>`).join('');
}
function renderComparison(){
 const {baseline:b,optimized:p}=comparison;
 $('baseline-loss').textContent=kg(b.projectedLoss);$('proposed-loss').textContent=kg(p.projectedLoss);$('loss-reduction').textContent=kg(comparison.lossReduction);
 $('loss-caption').textContent=comparison.lossReduction>0?'Redução projetada no cenário demonstrado; não medida em campo':comparison.lossReduction===0?'Sem diferença de perdas entre as duas ordens neste cenário':'A proposta aumenta perdas neste cenário: revise as hipóteses antes de usar';
 const scale=Math.max(b.projectedLoss,p.projectedLoss,1);$('baseline-bar').style.width=(100*b.projectedLoss/scale)+'%';$('proposed-bar').style.width=(100*p.projectedLoss/scale)+'%';
 $('baseline-purchase').textContent=money(b.cost);$('proposed-purchase').textContent=money(p.cost);$('cost-difference').textContent=comparisonMoney(comparison.costReduction);
 $('comparison-context').textContent=`Ambos atendem ${fmt(p.totalMeals)} refeições e consomem ${kg(p.used)}. ${kg(p.alreadyExpired)} já vencidos ficam fora da redução. Diferença de compra = referência menos proposta; valores negativos indicam aumento de compra.`;
 const messages=comparison.alerts.filter(a=>a.type==='near').map(a=>{const item=state.items.find(i=>i.id===a.itemId);const old=comparison.baseline.items.find(i=>i.id===item.id).lots.find(l=>l.id===a.lotId&&l.source==='initial');return `<article class="explanation"><strong>${esc(a.item)} · lote ${esc(a.lotId)}</strong><span>Separar ${kg(a.used)} até ${dateLabel(a.expiry)}. Perda projetada deste lote: ${kg(old.expired)} na referência, ${kg(a.loss)} na proposta.${a.loss>0?' Demanda insuficiente para usar tudo: sinalize o saldo ao responsável antes do vencimento.':''}</span></article>`;});
 $('explanations').innerHTML=messages.join('')||'<article class="explanation"><strong>Sem lotes próximos de vencer</strong><span>A ordem pode não mudar o resultado. O inventário continua compartilhado e as compras respeitam embalagens inteiras.</span></article>';
}
function renderDay(){
 if(!comparison)return;const p=compared?comparison.optimized:comparison.baseline;const day=p.days[selectedDay];
 $('output-title').textContent=compared?'Plano proposto por dia':'Plano inicial por dia';
 $('day-tabs').innerHTML=p.days.map((d,n)=>`<button class="day-tab" data-select-day="${n}" aria-pressed="${n===selectedDay}">${esc(weekday(d.date))} ${dateLabel(d.date).slice(0,5)}</button>`).join('');
 const purchase=p.items.reduce((n,i)=>n+i.ledger[selectedDay].cost,0);
 $('day-summary').textContent=`${dateLabel(day.date)} · ${day.meals} refeições ${state.days[selectedDay].confirmed!==null?'confirmadas':'estimadas, a confirmar'} · compras do dia: ${money(purchase)} · ${compared?'prioridade por validade':'ordem de entrada'}`;
 $('day-ledger').innerHTML=p.items.map(i=>{const d=i.ledger[selectedDay];return `<tr><td>${esc(i.name)}<small>Preparar ${kg(d.required)}</small></td><td>${d.allocations.map(a=>`<span class="allocation">${a.source==='purchase'?'Compra':'Estoque'} <strong>${esc(a.lotId)}</strong>: ${kg(a.kg)}<small>Validade ${dateLabel(a.expiry)}</small></span>`).join('')||'Sem preparo neste dia'}</td><td>${kg(d.bought)}<small>${d.packages} embalagem(ns) de ${kg(i.pack)}</small><small>${money(d.cost)}</small></td><td>${kg(d.closing)}</td></tr>`;}).join('');
 $('balance-table').innerHTML=p.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${kg(i.initial)} + ${kg(i.bought)}</td><td>${kg(i.used)}</td><td>${kg(i.expired)}</td><td>${kg(i.remaining)}</td><td class="balance-ok">${Math.abs(i.balanceError)<1e-7?'Confere':'Revisar'}</td></tr>`).join('');
}
for(const id of ['week-students','week-buffer'])$(id).addEventListener('input',calculate);
$('start-date').addEventListener('change',()=>{const value=$('start-date').value;if(!value||value<'2000-01-01'||value>'2099-12-31'){state.days[0].date='';invalidate(['Informe uma data inicial de 2000 a 2099.']);return;}const dates=serviceDates(value);state.days.forEach((d,n)=>d.date=dates[n]);$('start-date').value=dates[0];renderDays();calculate();});
$('days-grid').addEventListener('input',e=>{const n=Number(e.target.dataset.day),f=e.target.dataset.field;if(!f)return;state.days[n][f]=f==='history'?e.target.value.split(',').map(number):e.target.value===''?null:Number(e.target.value);calculate();});
$('week-inventory').addEventListener('input',e=>{const f=e.target.dataset.field;if(!f)return;const n=Number(e.target.closest('[data-item]').dataset.item),lot=e.target.closest('[data-lot]');const obj=lot?state.items[n].lots[Number(lot.dataset.lot)]:state.items[n];obj[f]=['name','expiry'].includes(f)?e.target.value:number(e.target.value);calculate();});
$('week-inventory').addEventListener('click',e=>{const action=e.target.dataset.action;if(!action)return;const n=Number(e.target.closest('[data-item]').dataset.item);if(action==='remove-item'){if(state.items.length===1){$('week-error').textContent='Mantenha pelo menos um ingrediente.';return;}state.items.splice(n,1);}else if(action==='remove-lot'){state.items[n].lots.splice(Number(e.target.closest('[data-lot]').dataset.lot),1);}else if(action==='add-lot'){if(state.items[n].lots.length>=30)return;let k=1;while(state.items[n].lots.some(l=>l.id==='L'+k))k++;state.items[n].lots.push({id:'L'+k,kg:0,expiry:state.days.at(-1).date});}renderInventory();calculate();});
$('add-week-item').addEventListener('click',()=>{if(state.items.length>=30){$('week-error').textContent='Limite de 30 ingredientes.';return;}let k=1;while(state.items.some(i=>i.id==='item'+k))k++;state.items.push({id:'item'+k,name:'Novo ingrediente',grams:50,price:0,pack:1,purchaseShelfDays:7,lots:[]});renderInventory();calculate();});
$('optimize-week').addEventListener('click',()=>{if(!calculate())return;compared=true;calculate();$('week-status').textContent='Comparação calculada com os mesmos dados. Revise o plano por dia antes de usar.';});
$('day-tabs').addEventListener('click',e=>{if(e.target.dataset.selectDay===undefined)return;selectedDay=Number(e.target.dataset.selectDay);renderDay();});
$('week-tie').addEventListener('click',()=>{state=exampleWeekTie();compared=false;selectedDay=0;refreshFields();$('week-status').textContent='Exemplo de empate: entrada segue validade; lote B2 tem 40 kg, acima da demanda antes de vencer. Compare e confira as ações residuais.';});
$('week-example').addEventListener('click',()=>{state=exampleWeek();compared=false;selectedDay=0;refreshFields();$('week-status').textContent='Exemplo fictício carregado. O plano salvo só muda se você clicar em Salvar semana.';});
function download(data,type,name){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('weekly-csv').addEventListener('click',()=>{if(calculate()){download(weeklyCSV(state,comparison),'text/csv;charset=utf-8',`merenda-comparacao-${state.days[0].date}.csv`);$('week-status').textContent='CSV gerado com ambos os cenários, cinco dias e retiradas por lote.';}});
$('weekly-print').addEventListener('click',()=>{if(calculate())window.print();});
$('save-week').addEventListener('click',()=>{if(!calculate())return;try{localStorage.setItem('merenda-week-v2',weeklyJSON(state));$('week-status').textContent='Semana salva neste dispositivo. Exporte também o JSON para uma cópia independente.';}catch{$('week-status').textContent='Armazenamento local indisponível. Use Exportar plano JSON.';}});
$('export-week').addEventListener('click',()=>{if(calculate())download(weeklyJSON(state),'application/json',`merenda-semana-${state.days[0].date}.json`);});
$('import-week').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>250000)throw new Error('Limite de 250 KB.');const next=parseWeeklyJSON(await file.text());state=next;compared=false;selectedDay=0;refreshFields();$('week-status').textContent='Semana importada e validada. Compare e salve para manter neste dispositivo.';}catch(err){$('week-error').textContent='Importação recusada: '+err.message;}finally{e.target.value='';}});
refreshFields();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
