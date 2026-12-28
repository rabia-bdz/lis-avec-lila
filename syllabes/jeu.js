/* Jeu « Les syllabes » : la syllabe s'affiche, l'enfant la lit, « Réponse » la fait lire par Inès.
   Chaque page donne window.JEU={s:[syllabes],n:nombre de fois}. */
const SOUND='<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" style="fill:currentColor"><path d="M8 5v14l11-7z"/></svg>';
const NEXT='<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
/* même son, même fichier : y se lit i, qa se lit ca, qo se lit co, qu se lit cu */
const SAME={cy:'ci',gy:'gi',by:'bi',dy:'di',py:'pi',qa:'ca',qe:'que',qi:'qui',qo:'co',qu:'cu',qy:'qui'},son=s=>SAME[s]||s;
/* désordre, sans deux fois de suite le même son */
function deck(){
  const all=[];for(let k=0;k<JEU.n;k++)all.push(...JEU.s);
  for(let t=0;t<2000;t++){const d=shuffle(all);if(d.every((s,i)=>!i||son(s)!==son(d[i-1])))return d;}
  return shuffle(all);
}
const au=new Audio();let run=0,done=null;
function stop(){run++;au.pause();if(done){done();done=null;}}
function one(src){return new Promise(res=>{done=res;const end=()=>{if(done===res)done=null;res();};au.onended=end;au.onerror=end;au.src=src;const p=au.play();if(p)p.catch(end);});}
async function say(...l){stop();const r=run;for(const s of l){if(r!==run)return;typeof s==='number'?await wait(s):await one(s);}}
const F=n=>`../snd/${n}.mp3`;
let e='min';try{e=localStorage.getItem('syl-ecriture')||'min';}catch(x){}
let d=[],k=0,state='start';
function msg(t){if($('msg').textContent===t)return;$('msg').textContent=t;const f=$('ines');f.classList.remove('talk');void f.offsetWidth;f.classList.add('talk');}
function paint(){
  document.body.classList.toggle('enrappel',state==='rappel');
  document.querySelectorAll('#ecr button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===e));
  $('m').className=e==='cur'?'cur':'';
  const s=$('syl');if(s)s.textContent=e==='maj'?d[k].toUpperCase():d[k];
  const n=state==='end'?d.length:k+(state==='lu'?1:0);
  $('fill').style.width=n/d.length*100+'%';$('count').textContent=n+' sur '+d.length;
}
function acts(){
  $('card').classList.toggle('lu',state==='lu');
  $('acts').innerHTML=state==='start'?`<button class="ear go" id="go">${PLAY}Jouer</button>`:
    state==='lire'?`<button class="ear" id="rep">${SOUND}Réponse</button>`:
    `<button class="ear w" id="re">${SOUND}Réécouter</button><button class="ear" id="nx">${NEXT}${k+1<d.length?'Suivante':'Terminer'}</button>`;
  const on=(id,f)=>{if($(id))$(id).onclick=f;};
  on('go',()=>{show();say(F('p_lire'));});on('rep',answer);on('re',()=>say(F('s_'+son(d[k]))));on('nx',next);
}
function show(){
  stop();state='lire';paint();acts();msg('À toi de lire !');
  const s=$('syl');s.classList.remove('in');void s.offsetWidth;s.classList.add('in');
}
function answer(){state='lu';paint();acts();msg('Écoute la réponse.');say(F('s_'+son(d[k])));}
function next(){k++;k<d.length?show():win();}
/* rappel avant le jeu (pages c et g) : a, o, u d'un côté ; e, i, y de l'autre */
const cas=t=>e==='maj'?t.toUpperCase():t;
async function lireRappel(l){
  stop();const r=run;
  for(const i of l){
    document.querySelectorAll('.rg').forEach((x,j)=>x.classList.toggle('on',j===i));
    await one(F(JEU.r[i].snd));if(r!==run)return;await wait(450);if(r!==run)return;
  }
  document.querySelectorAll('.rg').forEach(x=>x.classList.remove('on'));
}
function rappel(){
  stop();state='rappel';msg('Rappel : regarde et écoute.');
  $('m').innerHTML=`<div class="rap">${JEU.r.map(x=>`<button class="rg" style="--k:${x.k}"><span class="eq"><b>${cas(JEU.l)}</b>${NEXT}<span>${x.v.map(v=>`<i>${cas(v)}</i>`).join('')}</span></span><img src="${x.img}" alt="${x.mot}"><p>${x.txt} <em>${x.son}</em> <br>comme <em>${x.mot[0]}</em>${x.mot.slice(1)}</p></button>`).join('')}</div>
  <div class="acts" style="margin-bottom:22px"><button class="ear w" id="er">${SOUND}Écouter</button><button class="ear" id="gj">${PLAY}Jouer</button></div>`;
  paint();
  if(JEU.r[0].s)return rappelLignes();
  document.querySelectorAll('.rg').forEach((b,i)=>b.onclick=()=>lireRappel([i]));
  $('er').onclick=()=>lireRappel([0,1]);$('gj').onclick=()=>{start(true);show();say(F('p_lire'));};
}
/* rappel en lignes : c → a = ca, c → o = co… puis l'animal ; chaque ligne s'allume quand Inès la lit */
function rappelLignes(){
  document.querySelector('.rap').outerHTML=`<div class="rap rd">${JEU.r.map((x,n)=>`<div class="rg d" style="--k:${x.k}"><div class="add">${x.s.map(t=>`<button class="ad" data-s="s_${son(t)}" aria-label="${JEU.l} et ${t[1]}, ${t}"><b>${cas(t[0])}</b>${NEXT}<span>${cas(t[1])}</span><u>=</u><span class="sy"><i>${cas(t[0])}</i>${cas(t[1])}</span></button>`).join('')}</div><button class="fin" data-s="${x.snd}"><img src="${x.img}" alt="${x.mot}"><p>comme <em>${x.mot[0]}</em>${x.mot.slice(1)}</p></button></div>`).join('')}</div>`;
  const tous=[...document.querySelectorAll('.ad,.fin')];
  const lire=async l=>{stop();const r=run;
    for(const b of l){tous.forEach(x=>x.classList.toggle('on',x===b));await wait(l.length>1?500:0);if(r!==run)return;await one(F(b.dataset.s));if(r!==run)return;await wait(500);if(r!==run)return;}
    tous.forEach(x=>x.classList.remove('on'));};
  tous.forEach(b=>b.onclick=()=>lire([b]));
  $('er').onclick=()=>lire(tous);$('gj').onclick=()=>{start(true);show();say(F('p_lire'));};
}
function start(jeu){
  stop();d=deck();k=0;
  if(JEU.r&&!jeu)return rappel();
  state='start';
  $('m').innerHTML='<div class="card" id="card"><div class="syl" id="syl" aria-live="polite"></div><div class="acts" id="acts"></div></div>';
  msg('On lit les syllabes ?');paint();acts();
}
function win(){
  state='end';msg('Bravo, super ninja !');const g=['#F43F5E','#F59E0B','#EAB308','#10B981','#3B82F6','#8B5CF6'];
  $('m').innerHTML=`<div class="end"><img src="../../a/img/ines_bravo.jpg" alt="Inès"><div><h2>Tu as gagné !</h2><p>Tu as lu ${d.length} syllabes. Voici ta ceinture <span style="white-space:nowrap">arc-en-ciel</span>.</p>
  <svg class="belt" viewBox="0 0 420 110" role="img" aria-label="Ceinture arc-en-ciel"><defs><linearGradient id="gr">${g.map((c,i)=>`<stop offset="${i/5}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect x="4" y="22" width="412" height="34" rx="12" fill="url(#gr)"/><path d="M200 50l-46 50 32 6 34-50zM220 50l46 50-32 6-34-50z" fill="url(#gr)"/><rect x="186" y="14" width="48" height="50" rx="14" fill="#8B5CF6"/></svg>
  <button class="btn" id="again">Rejouer</button></div></div>`;
  paint();$('again').onclick=()=>{start(true);show();};
  for(let i=0;i<60;i++){const s=document.createElement('span');s.style.background=g[i%6];s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()+'s';$('party').append(s);setTimeout(()=>s.remove(),4200);}
  scrollTo(0,0);say(F('p_gagne'));
}
document.querySelectorAll('#ecr button').forEach(b=>b.onclick=()=>{e=b.dataset.e;try{localStorage.setItem('syl-ecriture',e);}catch(x){}state==='rappel'?rappel():paint();});
$('restart').onclick=()=>{start(true);show();};
if($('rappel'))$('rappel').onclick=rappel;
start();
