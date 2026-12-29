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
const AT='<img class="kf" src="../img/ines_kungfu.webp" alt="">À toi !';
const au=new Audio();let run=0,done=null;
function stop(){run++;au.pause();if(done){done();done=null;}}
function one(src){return new Promise(res=>{done=res;const end=()=>{if(done===res)done=null;res();};au.onended=end;au.onerror=end;au.src=src;const p=au.play();if(p)p.catch(end);});}
async function say(...l){stop();const r=run;for(const s of l){if(r!==run)return;typeof s==='number'?await wait(s):await one(s);}}
const F=n=>(window.SND||{})[n]||`../snd/${n}.mp3?s=5`;
let e='min';try{e=localStorage.getItem('syl-ecriture')||'min';}catch(x){}
let d=[],k=0,state='start';
function msg(t){if($('msg').textContent===t)return;$('msg').textContent=t;const f=$('ines');f.classList.remove('talk');void f.offsetWidth;f.classList.add('talk');}
/* pages en deux étapes : 1. je révise la règle, 2. l'entraînement de ninja, avec la leçon YouTube à revoir */
const L=JEU.lec;
const carteLec=()=>L?`<div class="lecs">${L.map(x=>`<a class="lec" href="${x.u}" target="_blank" rel="noopener"><span class="im"><img src="${x.img}" alt=""></span><span><b>Tu veux revoir la leçon du&nbsp;${x.l}&nbsp;?</b><em>Tu peux la regarder autant de fois que tu veux&nbsp;!</em></span></a>`).join('')}</div>`:'';
function etapes(){
  if(!L&&!JEU.et)return;document.body.classList.add('etapes');const un=state==='rappel';
  if(!$('steps')){const d=document.createElement('div');d.className='steps';d.id='steps';d.innerHTML=`<button id="s1"><b>1</b>Je révise la règle</button>${NEXT}<button id="s2"><b>2</b>Entraînement de ninja</button>`;document.querySelector('.ask').before(d);
    $('s1').onclick=()=>{if(state!=='rappel')rappel();};$('s2').onclick=()=>{if(state==='rappel')$('gj').click();};}
  $('s1').toggleAttribute('aria-current',un);$('s2').toggleAttribute('aria-current',!un);$('s1').className=un?'':'ok';$('s1').firstChild.textContent=un?'1':'✓';
}
function paint(){
  etapes();
  document.body.classList.toggle('forme',!!(JEU.m||JEU.a)&&state==='rappel');
  document.body.classList.toggle('enrappel',state==='rappel');
  document.querySelectorAll('#ecr button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===e));
  $('m').className=e==='cur'?'cur':'';
  const s=$('syl');if(s)s.textContent=e==='maj'?d[k].toUpperCase():d[k];
  const n=state==='end'?d.length:k+(state==='lu'?1:0);
  $('fill').style.width=n/d.length*100+'%';$('count').textContent=n+' sur '+d.length;
}
function acts(){
  $('card').classList.toggle('lu',state==='lu');
  $('acts').innerHTML=state==='start'?`<button class="ear go at" id="go">${AT}</button>`:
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
/* rappel de forme (page p et q). La lettre ne fait que rapetisser, jamais l'inverse.
   P : le grand P rapetisse sur la ligne, puis il glisse en dessous, sans changer de taille.
   Q : le grand Q rapetisse, puis la barre oblique glisse à droite et devient la barre du petit q (calé sur la voix). */
const entre=(a,b,t)=>a+(b-a)*t,doux=t=>t<.5?2*t*t:1-(2-2*t)**2/2,part=(t,a,b)=>doux(Math.min(1,Math.max(0,(t-a)/(b-a))));
const FORME={
  p:t=>{const u=part(t,0,.5),v=part(t,.64,.92),x=entre(88,104,u),h=entre(6,46,u)+66*v,b=196+66*v,k=entre(52,42,u),z=entre(222,190,u);
    return[`M${x} ${h}V${b}`,`M${x} ${h}H${z-k}A${k} ${k} 0 0 1 ${z-k} ${h+2*k}H${x}`];},
  q:t=>{const u=part(t,0,.38),w=part(t,.64,1),x=146,a=entre(entre(92,64,u),44,w),b=entre(entre(90,62,u),42,w),y=196-b,g=entre(45,90,w)*Math.PI/180,l=entre(entre(79,76,u),75,w),cx=entre(186,190,w),cy=entre(162,187,w),dx=l*Math.cos(g),dy=l*Math.sin(g);
    return[`M${cx-dx} ${cy-dy}L${cx+dx} ${cy+dy}`,`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`];}};
function rappelForme(){
  const G=JEU.m;
  $('m').innerHTML=`<div class="sc" id="sc">${G.map(g=>`<div class="mo fo" style="--k:${g.k}"><button class="fm" aria-label="Le grand ${g.l.toUpperCase()} devient le petit ${g.l}"><svg viewBox="26 -16 248 298" style="--v:${g.v}"><path class="lg" d="M30 210H270"/><path class="ro"/><path class="ba"/></svg></button><button class="an"><img src="${g.img}" alt=""><p><em>${g.mot[0]}</em>${g.mot.slice(1)}</p></button></div>`).join('')}</div>
  <div class="acts" style="margin-bottom:22px"><button class="ear go" id="er">${PLAY}Regarder</button><button class="ear w" id="gj">${AT}</button></div>${carteLec()}`;
  paint();
  const fm=[...document.querySelectorAll('.fm')],an=[...document.querySelectorAll('.an')];
  const trace=(i,t)=>{const [b,o]=FORME[G[i].l](t);fm[i].querySelectorAll('.ba').forEach(x=>x.setAttribute('d',b));fm[i].querySelectorAll('.ro').forEach(x=>x.setAttribute('d',o));};
  const fini=i=>{trace(i,1);fm[i].classList.remove('va');};
  const passe=(i,ms,r)=>new Promise(res=>{const t0=performance.now();(function pas(n){if(r!==run)return res(false);const t=Math.min(1,Math.max(0,(n-t0)/ms));trace(i,t);t<1?requestAnimationFrame(pas):res(true);})(t0);});
  async function forme(i,r){
    trace(i,0);fm[i].style.visibility='';await wait(700);if(r!==run)return false;
    fm[i].classList.add('va');const voix=one(F(G[i].voix));
    if(!await passe(i,G[i].ms,r))return false;
    await voix;if(r!==run)return false;fm[i].classList.remove('va');await wait(150);return r===run;
  }
  async function animal(i,r){an[i].classList.add('vu');await one(F(G[i].snd));if(r!==run)return false;await wait(400);return r===run;}
  async function tout(){
    stop();const r=run;an.forEach(a=>a.classList.remove('vu'));fm.forEach((f,i)=>{f.classList.remove('va');f.style.visibility=i?'hidden':'';});
    $('er').className='ear w';$('er').innerHTML=SOUND+'Revoir';$('gj').className='ear';$('gj').innerHTML=AT;
    msg('Regarde, la grande lettre devient petite !');
    for(let i=0;i<G.length;i++)if(!await forme(i,r)||!await animal(i,r))return;
    msg('À toi, super ninja !');$('gj').classList.add('go');await one(F('e_pret'));
  }
  trace(0,0);fm[1].style.visibility='hidden';
  const vues=()=>an.forEach((a,j)=>{if(a.classList.contains('vu'))fini(j);});
  $('er').onclick=tout;
  fm.forEach((f,i)=>f.onclick=async()=>{if(!an[i].classList.contains('vu'))return;stop();vues();await forme(i,run);});
  an.forEach((a,i)=>a.onclick=()=>{stop();vues();one(F(G[i].snd));});
  $('gj').onclick=()=>{start(true);show();say(F('p_lire'));};
}
/* rappel b et d : Adem, face à nous, lève les deux pouces (b à gauche, d à droite). La lettre se dessine sur sa main, puis en grand avec l'animal. */
function rappelAdem(){
  const G=JEU.a,ld=(i,x,y,h,r)=>`M${x} ${y}V${y+h}`,rond=(i,x,y,h,r)=>{const c=i?x-r:x+r,b=y+h-r;return`M${x} ${b}a${r} ${r} 0 1 ${i?0:1} ${i?-2*r:2*r} 0a${r} ${r} 0 1 ${i?0:1} ${i?2*r:-2*r} 0`;};
  const lettre=(i,x,y,h,r)=>`<path pathLength="1" d="${ld(i,x,y,h,r)}"/><path pathLength="1" d="${rond(i,x,y,h,r)}"/>`;
  $('m').innerHTML=`<div class="sc ad" id="sc"><div class="ham"><svg viewBox="0 0 622 824" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Adem lève les deux pouces"><image class="rf" href="../img/adem_pouces.webp" width="622" height="824"/><image class="rb" href="../img/adem_b.webp" width="622" height="824"/><image class="rd" href="../img/adem_d.webp" width="622" height="824"/>${G.map((g,i)=>`<g class="tr" style="--k:${g.k}"><circle class="ha" cx="${i?376:240}" cy="578" r="92"/>${lettre(i,i?384:238,512,140,30)}</g>`).join('')}</svg></div>
  ${G.map((g,i)=>`<button class="sd sd${i}" style="--k:${g.k}" aria-label="${g.l} comme ${g.mot}"><svg viewBox="0 0 120 200">${lettre(i,i?96:24,14,172,42)}</svg><span class="an2"><img src="${g.img}" alt=""><p><em>${g.mot[0]}</em>${g.mot.slice(1)}</p></span></button>`).join('')}</div>
  <div class="acts" style="margin-bottom:22px"><button class="ear go" id="er">${PLAY}Regarder</button><button class="ear w" id="gj">${AT}</button></div>${carteLec()}`;
  paint();
  const tr=[...document.querySelectorAll('.tr')],sd=[...document.querySelectorAll('.sd')];
  /* Adem regarde sa main (b ou d), ou l'enfant (rien) */
  const oeil=c=>{$('sc').classList.toggle('vb',c==='b');$('sc').classList.toggle('vd',c==='d');};
  const trait=(i,n)=>[tr[i],sd[i]].forEach(x=>x.querySelectorAll('path')[n].classList.add('ok'));
  /* n = 0 : la barre (le pouce), n = 1 : le rond (les doigts). Pour b, la barre d'abord ; pour d, le rond d'abord. */
  async function cote(i,r){
    const g=G[i],v=one(F(g.snd));let t=0;tr[i].classList.add('main');oeil(g.l);msg(`Regarde ta main ${g.main}.`);
    const suite=[()=>{msg(i?'Les doigts font le rond…':'Le pouce fait la barre…');trait(i,i?1:0);},()=>{msg(i?'… et le pouce fait la barre.':'… et les doigts font le rond.');trait(i,i?0:1);},()=>{tr[i].classList.remove('main');oeil();msg(`C'est la lettre ${g.l.toUpperCase()}, comme ${g.mot} !`);},()=>sd[i].classList.add('vu')];
    for(let k=0;k<4;k++){await wait(g.t[k]-t);if(r!==run)return false;t=g.t[k];suite[k]();}
    await v;await wait(800);return r===run;
  }
  async function tout(){
    stop();const r=run;[...tr,...sd].forEach(x=>{x.classList.remove('vu','main');x.querySelectorAll('path').forEach(p=>p.classList.remove('ok'));});oeil();$('sc').classList.remove('hop');void $('sc').offsetWidth;$('sc').classList.add('hop');
    $('er').className='ear w';$('er').innerHTML=SOUND+'Revoir';$('gj').className='ear';
    msg('Fais comme Adem : lève les pouces et regarde tes doigts !');await wait(400);if(r!==run)return;const v=one(F('p_adem'));await wait(4250);if(r!==run)return;oeil('b');await v;await wait(600);if(r!==run)return;oeil('d');await wait(1100);if(r!==run)return;oeil();await wait(800);if(r!==run)return;
    for(let i=0;i<2;i++)if(!await cote(i,r))return;
    msg('À toi, super ninja !');$('gj').classList.add('go');await one(F('e_pret'));
  }
  $('er').onclick=tout;
  sd.forEach((b,i)=>b.onclick=()=>{if(!b.classList.contains('vu'))return;stop();one(F(G[i].snd));});
  $('gj').onclick=()=>{start(true);show();say(F('p_lire'));};
}
function rappel(){
  stop();state='rappel';msg(JEU.et||'Rappel : regarde et écoute.');
  if(JEU.a)return rappelAdem();if(JEU.m)return rappelForme();
  $('m').innerHTML=`<div class="rap">${JEU.r.map(x=>`<button class="rg" style="--k:${x.k}"><span class="eq"><b>${cas(JEU.l)}</b>${NEXT}<span>${x.v.map(v=>`<i>${cas(v)}</i>`).join('')}</span></span><img src="${x.img}" alt="${x.mot}"><p>${x.txt} <em>${x.son}</em> <br>comme <em>${x.mot[0]}</em>${x.mot.slice(1)}</p></button>`).join('')}</div>
  <div class="acts" style="margin-bottom:22px"><button class="ear w" id="er">${SOUND}Écouter</button><button class="ear" id="gj">${AT}</button></div>`;
  paint();
  if(JEU.r[0].s)return rappelAnime();
  document.querySelectorAll('.rg').forEach((b,i)=>b.onclick=()=>lireRappel([i]));
  $('er').onclick=()=>lireRappel([0,1]);$('gj').onclick=()=>{start(true);show();say(F('p_lire'));};
}
/* rappel animé, comme dans les leçons : la consonne vient de la gauche, la voyelle attend à droite, elles se touchent,
   on entend la syllabe. À gauche ca, co, cu puis le caméléon ; à droite ce, ci, cy puis le cygne. Tout reste visible. */
const VA=600; /* durée du trajet de la consonne, en millisecondes */
function rappelAnime(){
  const G=JEU.r;
  $('m').innerHTML=`<div class="sc" id="sc">${G.map(g=>`<div class="mo" style="--k:${g.k}"><div class="li">${g.s.map(t=>`<button disabled data-t="${t}" aria-label="${t}"></button>`).join('')}</div><button class="an"><img src="${g.img}" alt=""${g.pos?` style="object-position:${g.pos} 40%"`:''}><p><em>${g.mot[0]}</em>${g.mot.slice(1)}</p></button></div>`).join('')}</div>
  <div class="acts" style="margin-bottom:22px"><button class="ear go" id="er">${PLAY}Regarder</button><button class="ear w" id="gj">${AT}</button></div>${carteLec()}`;
  if(L)msg(`La règle du ${L[0].l}`);paint();
  const li=[...document.querySelectorAll('.li button')],an=[...document.querySelectorAll('.an')];
  const eteint=()=>document.querySelectorAll('.duo').forEach(d=>d.classList.remove('va','lu'));
  /* place les deux lettres : la voyelle à droite de la ligne, la consonne tout à gauche */
  function pose(b){
    const t=b.dataset.t;b.innerHTML=`<div class="duo"><span class="co">${cas(t[0])}</span><span>${cas(t[1])}</span></div>`;
    const d=b.firstChild,marge=Math.max(0,(b.clientWidth-d.offsetWidth)/2-2);
    d.style.transition='none';d.style.left=marge+'px';void d.offsetWidth;d.style.transition='';d.loin=marge*2;d.firstChild.style.transform=`translateX(${-d.loin}px)`;return d;
  }
  async function rencontre(b,r){
    eteint();const d=pose(b),c=d.firstChild;await wait(250);if(r!==run)return false;
    d.classList.add('va');c.style.transform='';
    c.animate([{transform:`translateX(${-d.loin}px)`},{transform:'none'}],{duration:VA,easing:'ease-in-out'});
    await wait(VA+20);if(r!==run)return false;
    d.classList.add('lu');d.style.left='0px';b.disabled=false;
    await one(F('s_'+son(b.dataset.t)));if(r!==run)return false;
    await wait(350);if(r===run)eteint();return r===run;
  }
  async function animal(i,r){an[i].classList.add('vu');await one(F(G[i].snd));if(r!==run)return false;await wait(400);return r===run;}
  /* si l'enfant touche une syllabe pendant l'animation, les lettres en chemin sont réunies */
  const range=()=>document.querySelectorAll('.duo .co').forEach(c=>{c.getAnimations().forEach(a=>a.cancel());c.style.transform='';c.parentNode.style.left='0px';});
  /* la lettre fait deux sons (chaque bulle apparaît quand Inès dit le son), puis on regarde la lettre qui vient après */
  async function deuxSons(r){
    const l=JEU.l,s=JEU.sons,x=document.createElement('div');x.className='dx';
    x.innerHTML=`<i style="--k:${G[0].k}">${s[0]}</i><div class="dl"><b>${cas(l)}</b><u>?</u></div><i style="--k:${G[1].k}">${s[1]}</i>`;$('sc').append(x);
    const [g,d]=x.querySelectorAll('i'),b=x.querySelector('b'),u=x.querySelector('u'),ok=()=>r===run;
    msg(`La lettre ${L[0].l} fait deux sons : « ${s[0]} » ou « ${s[1]} » !`);await wait(400);if(!ok())return false;
    let v=one(F(JEU.dsn));await wait(JEU.t[0]);if(!ok())return false;g.classList.add('vu');await wait(JEU.t[1]-JEU.t[0]);if(!ok())return false;d.classList.add('vu');await v;await wait(500);if(!ok())return false;
    msg('Regarde la lettre qui vient après !');x.classList.add('b');await one(F('d_apres'));await wait(400);if(!ok())return false;
    /* « Quand G est suivi de a, o ou u, on chante g. Et quand il est suivi de e, i ou y, il chante j. » : tout reste visible */
    x.className='dx c';x.innerHTML=G.map((q,n)=>`<div class="dh" style="--k:${q.k}"><p><b>${cas(l)}</b><span>${q.v.map(y=>`<u>${cas(y)}</u>`).join('')}</span></p><i>${s[n]}</i></div>`).join('');
    for(let n=0;n<2;n++){
      const h=x.children[n],[a,o,w]=G[n].v,el=[...h.querySelectorAll('u'),h.querySelector('i')];h.classList.add('vu');
      msg(n?`Et quand il est suivi de ${a}, ${o} ou ${w}, il chante « ${s[1]} » !`:`Quand ${L[0].l} est suivi de ${a}, ${o} ou ${w}, on chante « ${s[0]} » !`);
      v=one(F(`q_${l}${n+1}`));let t=0;for(let m=0;m<4;m++){await wait(JEU.tq[n][m]-t);if(!ok())return false;t=JEU.tq[n][m];el[m].classList.add('vu');}
      await v;await wait(700);if(!ok())return false;
    }
    x.remove();return true;
  }
  async function tout(){
    stop();const r=run;document.querySelectorAll('.dx').forEach(x=>x.remove());li.forEach(b=>{b.innerHTML='';b.disabled=true;});an.forEach(a=>a.classList.remove('vu'));
    $('er').className='ear w';$('er').innerHTML=SOUND+'Revoir';$('gj').className='ear';$('gj').innerHTML=AT;
    if(L){msg(`On révise la règle du ${L[0].l} !`);await one(F(JEU.dit));if(r!==run)return;await wait(250);if(r!==run)return;if(JEU.sons&&!await deuxSons(r))return;}
    msg('Regarde, les lettres se rencontrent !');
    for(let i=0,k=0;i<G.length;i++){for(const _ of G[i].s)if(!await rencontre(li[k++],r))return;if(!await animal(i,r))return;}
    msg(L?'À toi, super ninja !':'Tu es prêt ? On joue !');$('gj').classList.add('go');if(L)await one(F('e_pret'));
  }
  pose(li[0]);
  $('er').onclick=tout;
  li.forEach(b=>b.onclick=()=>{stop();range();rencontre(b,run);});
  an.forEach((a,i)=>a.onclick=()=>{stop();range();eteint();one(F(G[i].snd));});
  $('gj').onclick=()=>{start(true);show();say(F('p_lire'));};
}
function start(jeu){
  stop();d=deck();k=0;
  if((JEU.r||JEU.m||JEU.a)&&!jeu)return rappel();
  state='start';
  $('m').innerHTML='<div class="card" id="card"><div class="syl" id="syl" aria-live="polite"></div><div class="acts" id="acts"></div></div>';
  msg('On lit les syllabes ?');paint();acts();
}
function win(){
  state='end';msg('Bravo, super ninja !');const g=['#F43F5E','#F59E0B','#EAB308','#10B981','#3B82F6','#8B5CF6'];
  $('m').innerHTML=`<div class="end"><img src="../../a/img/ines_bravo.jpg" alt="Inès"><div><h2>Tu as gagné !</h2><p>Tu as lu ${d.length} syllabes. Voici ta ceinture <span style="white-space:nowrap">arc-en-ciel</span>.</p>
  <svg class="belt" viewBox="0 0 420 110" role="img" aria-label="Ceinture arc-en-ciel"><defs><linearGradient id="gr">${g.map((c,i)=>`<stop offset="${i/5}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect x="4" y="22" width="412" height="34" rx="12" fill="url(#gr)"/><path d="M200 50l-46 50 32 6 34-50zM220 50l46 50-32 6-34-50z" fill="url(#gr)"/><rect x="186" y="14" width="48" height="50" rx="14" fill="#8B5CF6"/></svg>
  <button class="btn" id="again">Rejouer</button></div></div>${carteLec()}`;
  paint();$('again').onclick=()=>{start(true);show();};
  for(let i=0;i<60;i++){const s=document.createElement('span');s.style.background=g[i%6];s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()+'s';$('party').append(s);setTimeout(()=>s.remove(),4200);}
  scrollTo(0,0);say(F('p_gagne'));
}
document.querySelectorAll('#ecr button').forEach(b=>b.onclick=()=>{e=b.dataset.e;try{localStorage.setItem('syl-ecriture',e);}catch(x){}state==='rappel'?rappel():paint();});
$('restart').onclick=()=>{start(true);show();};
if($('rappel'))$('rappel').onclick=rappel;
start();
