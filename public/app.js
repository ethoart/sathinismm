'use strict';
const $=s=>document.getElementById(s), two=x=>String(x).padStart(2,'0'), clock=x=>Math.floor(x/60)+':'+two(Math.floor(x%60)), film=$('film');
const key='sathini-materials-v1';
let state={};
try {state=JSON.parse(localStorage.getItem(key))||{}} catch(e){}
state.history??={};state.answers??={};state.done??={};
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}};
// Keep each existing viewer in the same chapter when its duration changes.
if(!state.narration3){
 for(const lesson of lessons){
  const pos=state.history[lesson.id];
  if(!Number.isFinite(pos)||pos<=0)continue;
  const start=c=>state.narration2?c.v2Start:c.previousStart;
  const end=state.narration2?lesson.v2End:lesson.previousEnd;
  if(pos>=end){state.history[lesson.id]=0;continue}
  const j=lesson.chapters.findLastIndex(c=>start(c)<=pos);
  if(j<0)continue;
  const ch=lesson.chapters[j],next=lesson.chapters[j+1];
  const fraction=(pos-start(ch))/((next?start(next):end)-start(ch));
  state.history[lesson.id]=ch.t+fraction*((next?.t??lesson.end)-ch.t);
 }
 state.narration3=true;state.narration2=true;save();
}
function requested(){return lessons.find(d=>'#lesson-'+d.id===location.hash)?.id}
let current,loaded=false,tab='parts',lastSec=-1;
const card=(tag,css,t)=>{let a=document.createElement(tag);if(css)a.className=css;if(t!==undefined)a.textContent=t;return a};
function paint(n){
 const g=$('art').getContext('2d'),cx=1072,cy=403;
 const hue=['#67e0c2','#75cdee','#ffad71','#9aacf7'][(current.id-1)%4];
 let bg=g.createRadialGradient(cx,cy,50,cx,cy,930);bg.addColorStop(0,'#174c5b');bg.addColorStop(.5,'#103248');bg.addColorStop(1,'#081c31');g.fillStyle=bg;g.fillRect(0,0,1440,810);
 for(let j=0;j<30;j++)for(let i=0;i<52;i++){g.fillStyle='rgba(153,224,234,.14)';g.beginPath();g.arc(i*29+15,j*29+8,1.5,0,7);g.fill()}
 let particles=[],edges=[],a=.58+(.13*current.id)%1,b=.46+.16*Math.cos(current.id);
 const add=(i,j,k)=>{let x=(i-1)*195,y=(j-1)*195,z=(k-1)*195,rx=x*Math.cos(a)+z*Math.sin(a),rz=z*Math.cos(a)-x*Math.sin(a),ry=y*Math.cos(b)-rz*Math.sin(b),depth=rz*Math.cos(b)+y*Math.sin(b),scale=1150/(1150-depth);return{x:cx+rx*scale,y:cy+ry*scale,z:depth,sz:scale*(i===1&&j===1&&k===1?57:39),color:(i+j+k)%2?hue:'#b5d0e4',i,j,k}}
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)particles.push(add(i,j,k))
 for(let u of particles)for(let v of particles){if(u.z>=v.z||Math.abs(u.i-v.i)+Math.abs(u.j-v.j)+Math.abs(u.k-v.k)!==1)continue;edges.push({u,v,z:(u.z+v.z)*.5})}
 for(let pt of [...particles,...edges].sort((u,v)=>u.z-v.z)){
  g.globalAlpha=Math.min(1,.85+pt.z/880)
  if(pt.u){g.beginPath();g.moveTo(pt.u.x,pt.u.y);g.lineTo(pt.v.x,pt.v.y);g.lineWidth=9;g.strokeStyle='#438099';g.stroke();g.lineWidth=3;g.strokeStyle='#a1d4de';g.stroke();continue}
  let {x,y,sz:s,color}=pt,gr=g.createRadialGradient(x-s*.36,y-s*.43,1,x,y,s);
  gr.addColorStop(0,'#fff');gr.addColorStop(.21,color);gr.addColorStop(.55,color);gr.addColorStop(.91,'#19516b');gr.addColorStop(1,'#83dbdd');
  g.fillStyle=gr;g.beginPath();g.arc(x,y,s,0,2*Math.PI);g.fill()
 }
 g.globalAlpha=1;let fade=g.createLinearGradient(490,0,900,0);fade.addColorStop(0,'#081c31');fade.addColorStop(1,'#081c3100');g.fillStyle=fade;g.fillRect(0,0,900,810)
}
function progress(){
 const count=lessons.filter(l=>state.done[l.id]).length;
 $('ratio').textContent='අවසන් කළ පාඩම්  '+count+' / 17';$('meter').value=count;
}
function list(){
 let q=$('search').value.trim().toLowerCase(),nav=$('list');nav.replaceChildren();let amount=0;
 for(let u of lessons){
  const match=c=>[c.title,c.en,...c.steps,c.si].join(' ').toLowerCase().includes(q);
  let direct=[u.title,u.en,two(u.id),String(u.id)].join(' ').toLowerCase().includes(q),ch=direct?null:u.chapters.find(match);
  if(!direct&&!ch)continue;
  let b=card('button','item'+(u.id===current.id?' chosen':'')+(state.done[u.id]?' done':''));if(u.id===current.id)b.setAttribute('aria-current','page');
  let label=card('span'),desc=card('small',null,(ch?ch.en:u.en)+' · ');desc.append(card('i',null,ch?clock(ch.t):clock(Math.round(u.dur))));label.append(card('b',null,u.title),desc);
  b.append(card('span','number',state.done[u.id]?'✓':two(u.id)),label);
  b.onclick=()=>{if(ch)$('search').value='';openLesson(u.id);if(ch)jump(ch.t)};
  nav.append(b);amount++
 }
 $('count').textContent=q?amount+' / 17':lessons.length+'  ·  '+Math.round(lessons.reduce((sum,l)=>sum+l.dur,0)/60)+' min';
 if(!amount)nav.append(card('p','empty','ගැළපෙන පාඩම් නැහැ. වෙනත් වචනයක් යොදන්න.'));
}
function drawer(on){$('catalog').classList.toggle('open',on);$('menu').setAttribute('aria-expanded',String(on));if(on){window.scrollTo(0,0);$('search').focus({preventScroll:true});reveal()}}
function reveal(){let a=document.querySelector('.chosen'),l=$('list');if(a&&l.clientHeight){let b=a.getBoundingClientRect(),c=l.getBoundingClientRect();if(b.bottom>c.bottom||b.top<c.top)l.scrollTop+=b.top-c.top-l.clientHeight*.28}}
$('menu').onclick=()=>drawer(!$('catalog').classList.contains('open'));
$('search').oninput=list;
function choose(name){
 tab=name;document.querySelectorAll('#tabs button').forEach(b=>{const on=b.dataset.tab===name;b.setAttribute('aria-pressed',String(on));$(b.dataset.tab).hidden=!on})
}
for(let b of document.querySelectorAll('#tabs button'))b.onclick=()=>choose(b.dataset.tab);
function play(){ $('cover').hidden=true;$('err').hidden=true;film.play().catch(e=>{if(e.name!=='AbortError')$('err').textContent='වීඩියෝව ආරම්භ නොවුණොත් Play ඔබන්න. MP4 ගොනුවත් බාගත හැකියි.';if(e.name!=='AbortError')$('err').hidden=false})}
let localMovie='',intent=0;
async function jump(t){
 const id=++intent;
 if(film.getBoundingClientRect().top<0)film.scrollIntoView({block:'center'})
 if(t>0&&!localMovie&&location.protocol!=='file:'&&(!film.seekable.length||film.seekable.end(film.seekable.length-1)<t)){
   const wasPlaying=!film.paused;film.pause();
   try{
    const response=await fetch($('download').href);
    if(!response.ok)throw Error('media unavailable');
    const blob=await response.blob();
    if(id!==intent)return;
    localMovie=URL.createObjectURL(blob);film.src=localMovie;film.load();
   }catch(e){if(id!==intent)return;if(wasPlaying)play()}
 }
 film.currentTime=t;play()
}
function chapters(){
 $('parts').replaceChildren();$('notes').replaceChildren();
 for(let [j,ch] of current.chapters.entries()){
  let a=card('button','chapter'),label=card('span'),t=card('span','time',clock(ch.t)),p=card('span','page','PDF '+two(current.id)+' · '+ch.p);
  label.append(card('b',null,ch.title),card('small',null,ch.en));a.append(t,label,p);a.onclick=()=>jump(ch.t);
  $('parts').append(a);
  let note=card('article','note'),head=card('div','notehead'),btn=card('button','time',clock(ch.t));btn.onclick=()=>jump(ch.t);
  head.append(btn,card('strong',null,ch.title),p.cloneNode(true));let steps=card('div','steps');for(let step of ch.steps)steps.append(card('div',null,step));
  note.append(head,card('p',null,ch.si),steps);
  if(current.id===15&&ch.p==='69–76'){
   const link=card('a','time','ρc, ρa · සංකේත පිළිබඳ මූලාශ්‍රය');link.href='https://assets.publishing.service.gov.uk/media/6380b093d3bf7f153eedbe8e/MASAAG_Paper_124.pdf#page=200';link.target='_blank';link.rel='noopener';note.append(card('p',null,'76 වැනි පිටුවේ සංකේත දෙක මාරු වී ඇත. මෙහි ρc ස්ඵටික කොටසටත් ρa අස්ඵටික කොටසටත් යොදා ඇත.'),link)
  }
  $('notes').append(note)
 }
 let b=card('button','chapter');b.append(card('span','time',clock(current.end)),card('b',null,'English practice · 3 questions'));b.onclick=()=>{film.pause();choose('practice')};$('parts').append(b)
}
function quiz(){
 const el=$('practice'),id=current.id,answered=state.answers[id]||{},n=Object.keys(answered).length,correct=Object.values(answered).filter(v=>v===1).length;
 $('qscore').textContent=n===3?correct+'/3':'3';el.replaceChildren();
 const row=card('div','quizhead'),retry=card('button','retry','නැවත උත්සාහය');retry.onclick=()=>{delete state.answers[id];save();quiz()};
 row.append(card('h2',null,'English practice'),retry);el.append(row);
 current.qs.forEach(([q,a,b,c,why],j)=>{
  let block=card('article','question'),pick=answered[j];block.append(card('h3',null,(j+1)+'. '+q));
  let choices=['',a,b,c],orders=[[2,1,3],[1,3,2],[3,2,1],[1,2,3],[2,3,1],[3,1,2]];
  for(let i of orders[(id*5+j*2+Math.floor(id/3))%6]){
   let btn=card('button','answer',choices[i]);btn.lang='en';btn.id='choice'+j+i;
   if(pick){btn.setAttribute('aria-disabled','true');if(i===1)btn.classList.add('correct');else if(i===pick)btn.classList.add('incorrect')}
   else btn.onclick=()=>{answered[j]=i;state.answers[id]=answered;save();quiz();$(btn.id).focus({preventScroll:true})}
   block.append(btn)
  }
  if(pick){let msg=card('p','feedback');msg.setAttribute('role','status');msg.append(card('strong',null,pick===1?'නිවැරදියි. ':'නිවැරදි පිළිතුර '+a+'. '),document.createTextNode(why));block.append(msg)}
  el.append(block)
 });
 let res=card('p','result',n===3?'ලකුණු '+correct+' / 3':'පිළිතුරු දුන් ගණන '+n+' / 3');res.setAttribute('aria-live','polite');el.append(res);
 if(n===3){
  let next=card('button','quiznext',id<17?'ඊළඟ පාඩම':'පළමු පාඩමට');next.onclick=()=>openLesson(id%17+1);el.append(next)
 }
}
function openLesson(id,initial=false){
 const l=lessons[id-1];if(!l)return;
 if(!initial&&current===l){drawer(false);window.scrollTo(0,0);return}
 intent++;if(localMovie){URL.revokeObjectURL(localMovie);localMovie=''}
 loaded=false;film.pause();current=l;lastSec=-1;state.last=id;save();drawer(false);$('err').hidden=true;
 let src='media/'+two(id)+'.mp4?v=3';film.src=src;film.load();film.playbackRate=state.speed||1;
 $('speed').textContent=film.playbackRate+'×'; $('cover').hidden=false;
 $('title').textContent=l.title;$('sub').textContent=l.en+'  ·  '+l.chapters.length+' chapters';
 $('counter').textContent='පාඩම '+two(id)+' / 17    ·    PDF '+two(id)+'    ·    පිටු '+l.pages;
 $('intro').textContent=l.chapters[0].title;$('label').textContent='MATERIALS   /   '+two(id);$('stamp').textContent=clock(Math.round(l.dur));
 let resume=state.history[id]||0;$('playtext').textContent=resume>2&&resume<l.end?'නැවත බලන්න  '+clock(resume):'පාඩම බලන්න';
 $('download').href=src;$('download').download='Materials-'+two(id)+'.mp4';$('download').title='MP4 · '+(l.size/1000000).toFixed(1)+' MB';
 $('prev').disabled=id===1;$('next').textContent=id===17?'ප්‍රශ්න බලන්න':'ඊළඟ පාඩම';
 document.title=l.title+' · Sathini';if(!initial&&requested()!==id)history.pushState({},'','#lesson-'+id);
 list();reveal();progress();chapters();quiz();choose('parts');paint(id);window.scrollTo(0,0)
}
$('cover').onclick=()=>{let t=state.history[current.id]||0;jump(t>2&&t<current.end?t:0)};
$('prev').onclick=()=>openLesson(current.id-1);
$('next').onclick=()=>{if(current.id===17){film.pause();choose('practice');$('tabs').scrollIntoView()}else openLesson(current.id+1)};
$('back10').onclick=()=>jump(Math.max(0,film.currentTime-10));$('plus10').onclick=()=>jump(Math.min(current.dur-.2,film.currentTime+10));
$('speed').onclick=()=>{let rates=[.75,1,1.25,1.5,1.75,2];film.playbackRate=rates[(rates.indexOf(film.playbackRate)+1)%rates.length];state.speed=film.playbackRate;save();$('speed').textContent=state.speed+'×'};
film.onloadedmetadata=()=>{loaded=true;film.playbackRate=state.speed||1};
film.onplay=()=>{$('cover').hidden=true};
film.onerror=()=>{$('err').textContent='වීඩියෝව විවෘත කිරීමට නොහැකි වුණා. MP4 බොත්තමෙන් බාගත කර බලන්න.';$('err').hidden=false};
film.ontimeupdate=()=>{
 if(!loaded||!current||!$('cover').hidden)return;
 let t=film.currentTime,sec=Math.floor(t),j=t>=current.end?current.chapters.length:current.chapters.findLastIndex(c=>c.t<=t);
 for(let [i,a] of [...$('parts').children].entries())a.classList.toggle('active',i===j);
 if(t>=current.end&&!state.done[current.id]){state.done[current.id]=true;progress();list();save()}
 if(sec!==lastSec){lastSec=sec;state.history[current.id]=sec;save()}
};
film.onended=()=>{state.done[current.id]=true;state.history[current.id]=0;save();list();progress();choose('practice');if(!document.fullscreenElement)$('tabs').scrollIntoView({block:'start'})}
window.onhashchange=()=>openLesson(requested()||1,true);
openLesson(requested()||state.last||1,true);
