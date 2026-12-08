const $=id=>document.getElementById(id);
const traits=['Compreensão','Convicção','Físico','Foco','Intuição','Presença','Reflexo','Serenidade','Vigor'];
const skills=['Afinidade Animal','Alta Sociedade','Artesanato','Armas Brancas','Armas de Fogo','Atletismo','Briga','Condução','Furto','Furtividade','Investigação','Intimidação','Liderança','Medicina','Percepção','Performance','Perspicácia','Persuasão','Segredos Urbanos','Sociedade dos Becos','Subterfúgio','Sobrevivência','Tecnologia'];
const resistanceNames=['Dano Vermelho','Dano Branco','Dano Negro','Dano Pálido','Cortante','Perfurante','Contundente'];
const resistanceOptions=['Normal','Fraco','Resistente','Aguenta','Imune'];
let state={npcs:[],selected:null,history:[],lastRoll:null,undo:null};
function blankNpc(){return {id:crypto.randomUUID(),name:'Novo NPC',role:'',maxHp:10,hp:10,maxSan:10,san:10,notes:'',armorDesc:'',resistances:Object.fromEntries(resistanceNames.map(x=>[x,'Normal'])),defTrait:'Vigor',defSkill:'Armas Brancas',evaTrait:'Reflexo',evaSkill:'Atletismo',rollTraitLevel:1,rollSkillLevel:0,damageLog:[]}}
function current(){return state.npcs.find(n=>n.id===state.selected)}
function save(){localStorage.setItem('ecos-combate-v1',JSON.stringify(state))}
function addHistory(s){state.history.unshift(new Date().toLocaleTimeString('pt-BR')+' — '+s);state.history=state.history.slice(0,100);renderHistory();save()}
function download(obj,name){const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
function fillSelect(el,items,selected){el.innerHTML=items.map(x=>`<option ${x===selected?'selected':''}>${x}</option>`).join('')}
function initSelects(){
 ['defTrait','evaTrait','rollTrait'].forEach(id=>fillSelect($(id),traits,id==='defTrait'?'Vigor':id==='evaTrait'?'Reflexo':'Foco'));
 ['defSkill','evaSkill','rollSkill'].forEach(id=>fillSelect($(id),skills,id==='defSkill'?'Armas Brancas':id==='evaSkill'?'Atletismo':'Subterfúgio'));
 $('resistances').innerHTML=resistanceNames.map((r,i)=>`<div><label>${r}</label><select data-res="${r}">${resistanceOptions.map(v=>`<option>${v}</option>`).join('')}</select></div>`).join('');
}
function renderList(){
 $('npcList').innerHTML=state.npcs.map(n=>`<button class="npc-card ${n.id===state.selected?'active':''}" data-id="${n.id}"><strong>${esc(n.name||'NPC sem nome')}</strong><small>${esc(n.role||'NPC')} · PV ${n.hp}/${n.maxHp} · PS ${n.san}/${n.maxSan}</small><div class="meter"><span style="width:${n.maxHp?Math.max(0,Math.min(100,n.hp/n.maxHp*100)):0}%"></span></div></button>`).join('')||'<p class="muted">Nenhum NPC cadastrado.</p>';
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>selectNpc(b.dataset.id));
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function selectNpc(id){state.selected=id;render();save()}
function render(){
 renderList();const n=current();$('npcPanel').classList.toggle('hidden',!n);$('emptyState').classList.toggle('hidden',!!n);
 if(!n)return;
 ['npcName','npcRole','maxHp','hp','maxSan','san','npcNotes','armorDesc'].forEach((id,i)=>$(id).value=[n.name,n.role,n.maxHp,n.hp,n.maxSan,n.san,n.notes,n.armorDesc][i]??'');
 $('hpRead').textContent=`${n.hp} / ${n.maxHp}`;$('sanRead').textContent=`${n.san} / ${n.maxSan}`;
 $('hpMeter').style.width=(n.maxHp?Math.max(0,Math.min(100,n.hp/n.maxHp*100)):0)+'%';$('sanMeter').style.width=(n.maxSan?Math.max(0,Math.min(100,n.san/n.maxSan*100)):0)+'%';
 $('resistances').querySelectorAll('[data-res]').forEach(s=>s.value=n.resistances[s.dataset.res]||'Normal');
 ['defTrait','defSkill','evaTrait','evaSkill'].forEach(id=>$(id).value=n[id]);$('rollTraitLevel').value=n.rollTraitLevel??1;$('rollSkillLevel').value=n.rollSkillLevel??0;
 $('damageLog').innerHTML=n.damageLog.length?n.damageLog.slice(0,8).map(x=>`<div>${esc(x)}</div>`).join(''):'<span class="muted">Nenhum dano aplicado nesta ficha.</span>';
}
function renderHistory(){$('history').innerHTML=state.history.length?state.history.map(x=>`<div style="padding:5px 0;border-bottom:1px solid var(--line)">${esc(x)}</div>`).join(''):'Nenhuma ação registrada.'}
function bind(id,key,parse=v=>v){$(id).addEventListener('change',()=>{const n=current();if(!n)return;n[key]=parse($(id).value);save();renderList();if(['hp','maxHp','san','maxSan'].includes(key))render()})}
function bindAll(){
 bind('npcName','name');bind('npcRole','role');bind('maxHp','maxHp',Number);bind('hp','hp',Number);bind('maxSan','maxSan',Number);bind('san','san',Number);bind('npcNotes','notes');bind('armorDesc','armorDesc');
 ['defTrait','defSkill','evaTrait','evaSkill'].forEach(id=>bind(id,id));bind('rollTraitLevel','rollTraitLevel',Number);bind('rollSkillLevel','rollSkillLevel',Number);
 $('resistances').addEventListener('change',e=>{if(e.target.dataset.res){const n=current();if(n){n.resistances[e.target.dataset.res]=e.target.value;save()}}});
}
$('addNpc').onclick=()=>{const n=blankNpc();state.npcs.push(n);state.selected=n.id;addHistory('NPC adicionado: '+n.name);render()};
$('deleteNpc').onclick=()=>{const n=current();if(!n)return;if(!confirm('Excluir '+n.name+'?'))return;state.npcs=state.npcs.filter(x=>x.id!==n.id);state.selected=state.npcs[0]?.id||null;addHistory('NPC excluído: '+n.name);render()};
$('generateCode').onclick=async()=>{const code=JSON.stringify({app:'Ecos da Cidade — Gerenciador de Combate',version:1,npcs:state.npcs,selected:state.selected,history:state.history});$('saveCode').value=code;$('saveCode').focus();$('saveCode').select();try{await navigator.clipboard.writeText(code);$('codeStatus').textContent='Código gerado e copiado.'}catch(e){$('codeStatus').textContent='Código gerado. Copie o conteúdo da caixa.'}};
$('loadCode').onclick=()=>{try{const data=JSON.parse($('saveCode').value.trim());if(!data||!Array.isArray(data.npcs))throw new Error('Código inválido ou incompatível.');state={npcs:data.npcs,selected:data.selected||data.npcs[0]?.id||null,history:data.history||[],lastRoll:null,undo:null};save();render();renderHistory();$('codeStatus').textContent='Código carregado com sucesso.'}catch(e){$('codeStatus').textContent='Não foi possível carregar: '+e.message}};
$('clearCode').onclick=()=>{$('saveCode').value='';$('codeStatus').textContent='Campo de código limpo.'};
function getPool(){const n=current();if(!n)return 0;const helpers=Number($('helpers').value)||0,other=Number($('otherDice').value)||0;const trait=Number($('rollTraitLevel').value)||0,skill=Number($('rollSkillLevel').value)||0;const pool=trait+skill+helpers+other+($('talent').checked?1:0)-($('wounded').checked?2:0)+($('pressure').checked?2:0);return Math.max(0,Math.min(100,pool))}
$('rollBtn').onclick=()=>{if(!current())return;const pool=getPool();if(!pool)return;const dice=Array.from({length:pool},()=>Math.floor(Math.random()*10)+1);const tens=dice.filter(x=>x===10).length;const base=dice.filter(x=>x>=6).length;const crit=tens>=2?2:0;const successes=base+crit;state.lastRoll=successes;const n=current();$('rollResult').innerHTML=`<div class="chips">${dice.map(x=>`<span class="die ${x>=6?'success':''} ${x===10?'ten':''}">${x}</span>`).join('')}</div><p><b>${base} sucessos nos dados</b> + <b class="crit-bonus">${crit} críticos</b> = <b>${successes} sucessos totais</b></p><p class="muted">${dice.length} D10 · ${tens} resultado(s) 10 · ${tens>=2?'<span class="crit-bonus">Crítico ativado (+2 sucessos)</span>':'Sem bônus crítico'}</p>`;addHistory(`${n.name}: rolou ${pool} D10 e obteve ${successes} sucessos`)};
$('clearRoll').onclick=()=>{$('rollResult').innerHTML='<span class="muted">Resultado limpo.</span>';state.lastRoll=null};
$('useRollAttack').onclick=()=>{if(state.lastRoll!==null)$('attackSuccess').value=state.lastRoll};
$('useRollDefense').onclick=()=>{if(state.lastRoll!==null)$('defenseSuccess').value=state.lastRoll};
$('compareBtn').onclick=()=>{const a=Number($('attackSuccess').value),d=Number($('defenseSuccess').value),win=a>=d;$('compareResult').innerHTML=`<b>${win?'Ataque supera a defesa':'Defesa supera o ataque'}</b><p>${a} sucessos contra ${d} sucessos · ${win?'Atacante vence':'Defensor vence'}</p>`;addHistory(`Disputa: ataque ${a} × defesa ${d} — ${win?'atacante venceu':'defensor venceu'}`)};
$('applyDamage').onclick=()=>{const n=current();if(!n)return;const val=Math.max(0,Number($('damageValue').value)||0),target=$('damageTarget').value,old=n[target];n[target]=Math.max(0,old-val);const line=`${$('damageType').value} · ${$('damageForm').value}: ${val} em ${target==='hp'?'PV':'PS'} (${old} → ${n[target]})`;n.damageLog.unshift(line);state.undo={id:n.id,target,old};addHistory(`${n.name}: ${line}`);render()};
$('undoDamage').onclick=()=>{if(!state.undo)return;const n=state.npcs.find(x=>x.id===state.undo.id);if(n){n[state.undo.target]=state.undo.old;n.damageLog.shift();addHistory('Último dano desfeito em '+n.name)}state.undo=null;render()};
try{const saved=localStorage.getItem('ecos-combate-v1');if(saved)state={...state,...JSON.parse(saved)}}catch(e){}
initSelects();bindAll();if(!state.selected&&state.npcs.length)state.selected=state.npcs[0].id;render();renderHistory();
