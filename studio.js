import {actions,groups,groupFor} from './catalog.js';
import {createScreening} from './screening.js';
const byId=id=>document.getElementById(id);
const photo=byId('photo'), mount=byId('viewport'), message=byId('status'), live=byId('cueText');
const shots={
  flight:['Full flight pose','The complete Memory Splicer with two trails of amber film.'],
  helmet:['Iris helmet','Camera housing and layered mechanical shutter.'],
  reel:['Film magazine','Perforated metal reel, wound stock and magazine.'],
  suit:['Silver pressure suit','Red seam tape, woven fabric and the MONUMENTAL patch.'],
  film:['Archive film','Amber frames and perforated edges on two strips.']
};
const small=matchMedia('(max-width:560px)');
const active=new Set();
let chosen='flight',mode='studio',runtime=null,loading=null,automatic=false,running=false,pinned=false,group='gestures';
function setPhoto(){
  const asset=actions[chosen]?'study-'+chosen:chosen;
  const mobile=chosen==='flight'?'flight-mobile':asset;
  const img=name=>'./assets/'+name+(actions[chosen]?'.webp':'-stage.webp');
  byId('phonePhoto').srcset=img(mobile);photo.src=img(asset);
  photo.alt=actions[chosen]?.detail??shots[chosen][1];
  byId('fullImage').href='./assets/'+(small.matches?mobile:asset)+'.webp';
}
small.addEventListener('change',setPhoto);
function note(label){message.textContent=label;message.hidden=!label;}
function markButtons(){
  byId('inspectPrint').hidden=!(group==='fieldkit'&&chosen==='loupe'&&active.has('loupe'));
  for(const button of byId('choices').querySelectorAll('button')){
    const on=active.has(button.dataset.action);
    button.setAttribute('aria-pressed',String(on));
    button.querySelector('.keymark').textContent=on?'●':'▷';
  }
}
function showGroup(id){
  group=id;
  for(const button of byId('groups').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.group===id));
  byId('choices').replaceChildren(...groups[id].ids.map(key=>{
    const button=document.createElement('button');button.type='button';button.dataset.action=key;
    const title=document.createElement('strong'),sub=document.createElement('small'),names=document.createElement('span'),mark=document.createElement('span');
    title.textContent=actions[key].title;sub.textContent=actions[key].summary;
    names.append(title,sub);mark.className='keymark';mark.setAttribute('aria-hidden','true');
    button.append(names,mark);button.addEventListener('click',()=>perform(key));return button;
  }));
  markButtons();
}
function paint(){
  const orbit=mode==='orbit', ready=orbit&&!!runtime;
  for(const [id,on] of [['studio',!orbit],['orbit',orbit]]){
    byId(id).setAttribute('aria-pressed',String(on));byId(id).classList.toggle('active',on);
  }
  photo.hidden=ready;mount.hidden=!ready;byId('fullImage').hidden=ready;
  for(const id of ['spin','reset','pinToggle'])byId(id).hidden=!ready;
  byId('transport').hidden=!ready||!runtime.hasTransport;
  byId('transport').setAttribute('aria-pressed',String(running));
  byId('transport').textContent=running?'Pause film':'Run film';
  byId('spin').setAttribute('aria-pressed',String(automatic));
  byId('pins').hidden=!ready||!pinned;
  byId('pinToggle').setAttribute('aria-pressed',String(pinned));
  byId('pinToggle').textContent=pinned?'Hide hotspots':'Show hotspots';
  byId('hint').textContent=ready?'Drag to orbit · Scroll or pinch to zoom':orbit?'Loading 3D':'Studio still';
  byId('caption').textContent=actions[chosen]?.title??shots[chosen][0];
  byId('timeline').hidden=!ready||!actions[chosen];
  for(const b of document.querySelectorAll('[data-shot]')){
    const selected=b.dataset.shot===chosen;
    b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
  }
  byId('choices').toggleAttribute('inert',orbit&&!runtime);
}
function frame(id,animate=true){
  chosen=id;pinned=false;if(mode==='studio'||!runtime)setPhoto();
  if(mode==='orbit'&&runtime)runtime.setShot(id,animate);
  paint();markButtons();
}
function perform(id){
  if(mode==='orbit'&&!runtime)return;
  const next=!active.has(id);
  if(groupFor(id)==='gestures')groups.gestures.ids.forEach(key=>active.delete(key));
  if(next)active.add(id);else active.delete(id);
  if(mode==='orbit'){
    if(next||groupFor(id)!=='gestures')screening.foley(id);
    automatic=false;runtime.spin(false);
    runtime.perform(id,next);
    // When closing an independently open mechanism, show the part being operated.
    frame(id);
    live.textContent=next?actions[id].detail:groupFor(id)==='gestures'?'Returning to the flight pose.':'Returning to the stowed position.';
  }else{
    active.clear();if(next)active.add(id);
    note('');frame(next?id:'flight',false);
    live.textContent=next?'Studio still · '+actions[id].title:'Full flight pose.';
  }
  markButtons();
}
function neutral(){
  active.clear();running=false;automatic=false;pinned=false;
  runtime?.resetPerformer();runtime?.spin(false);
  frame('flight');markButtons();live.textContent='Back in the flight pose.';
}
function finish(id){
  active.delete(id);markButtons();
  if(chosen===id)live.textContent='Greeting complete. Select Wave hello to play it again.';
}
function still(){
  if(screening.active)screening.close(false);
  mode='studio';pinned=false;automatic=false;running=false;
  runtime?.spin(false);runtime?.resetPerformer();runtime?.show(false);active.clear();
  if(actions[chosen])active.add(chosen);
  markButtons();note('');setPhoto();paint();
  live.textContent='Select a gesture or mechanism to see its studio still.';
}
async function orbit(){
  if(mode==='orbit'&&runtime)return;
  mode='orbit';active.clear();markButtons();paint();note('Opening 3D model…');
  try{
    if(!loading)loading=import('./assets/orbit.js').then(({createStudio})=>createStudio(mount,p=>{
      if(mode==='orbit')note('Opening 3D model · '+p+'%');
    },()=>{still();byId('orbit').disabled=true;note('3D graphics paused. The studio stills and the short film are available.');},finish,byId('pins'),(id,fraction)=>{
      if(chosen!==id)return;
      const value=String(Math.round(fraction*100));const scrub=byId('scrub');
      if(scrub.value!==value)scrub.value=value;
      if(byId('percent').value!==value+'%')byId('percent').value=value+'%';
    }));
    runtime=await loading;
    if(screening.active){runtime.show(false);return;}
    if(mode==='orbit'){
      if(actions[chosen]){active.add(chosen);runtime.perform(chosen,true);}
      note('');paint();runtime.show(true);runtime.setShot(chosen,false);markButtons();
      live.textContent=actions[chosen]?.detail??'Select a gesture to see him move.';
    }else runtime.show(false);
  }catch(error){
    loading=null;still();note('3D is unavailable here. Select any action to see its studio still.');console.warn(error);
  }
}
for(const b of document.querySelectorAll('[data-group]'))b.addEventListener('click',()=>showGroup(b.dataset.group));
for(const b of document.querySelectorAll('[data-pin]'))b.addEventListener('click',()=>{
  const k=b.dataset.pin;showGroup(k);
  const first=groups[k].ids[0];if(active.has(first)){frame(first);markButtons();}else perform(first);
});
for(const b of document.querySelectorAll('[data-shot]'))b.addEventListener('click',()=>{frame(b.dataset.shot);live.textContent=shots[chosen][0];});
byId('pinToggle').addEventListener('click',()=>{
  const show=!pinned;
  if(show){frame('flight');automatic=false;runtime.spin(false);}
  pinned=show;paint();runtime.refresh();
});
byId('transport').addEventListener('click',()=>{running=!running;if(running)screening.foley('reel');runtime.runFilm(running);paint();});
byId('spin').addEventListener('click',()=>{automatic=!automatic;runtime.spin(automatic);paint();});
byId('reset').addEventListener('click',()=>{automatic=false;pinned=false;runtime.spin(false);runtime.setShot(chosen,false);runtime.focus();paint();});
byId('scrub').addEventListener('input',event=>{
  if(!runtime||!actions[chosen])return;
  const fraction=Number(event.target.value)/100;
  if(groupFor(chosen)==='gestures')groups.gestures.ids.forEach(key=>active.delete(key));
  if(fraction)active.add(chosen);else active.delete(chosen);
  runtime.seek(chosen,fraction);markButtons();byId('percent').value=event.target.value+'%';
  live.textContent='Holding the selected frame.';
});
byId('neutral').addEventListener('click',neutral);byId('studio').addEventListener('click',still);byId('orbit').addEventListener('click',orbit);
byId('inspectPrint').addEventListener('click',()=>{
  const img=byId('archivePlate');if(!img.hasAttribute('src'))img.src='./assets/reference-room-1926.webp';
  byId('printDialog').showModal();
});
byId('printDialog').addEventListener('click',event=>{if(event.target===byId('printDialog'))byId('printDialog').close();});
async function openLink(){
  const id=location.hash.slice(1);
  if(screening.active)screening.close(false);
  if(id==='stills'){still();return;}
  await orbit();
  if(location.hash.slice(1)!==id)return;
  if(id==='premiere'){screening.open();return;}
  if(!Object.hasOwn(actions,id))return;
  showGroup(groupFor(id));
  if(!active.has(id))perform(id);else frame(id,false);
}
let reviewState;
const screening=createScreening({
  begin(){
    const uses3D=mode==='orbit'&&!!runtime&&!byId('orbit').disabled;
    reviewState={chosen,mode,pinned,automatic,message:message.textContent,view:uses3D?runtime.captureView():null};
    pinned=false;automatic=false;
    if(uses3D)runtime.spin(false);
    note('');paint();
    return uses3D;
  },
  draw(time,staticShot){runtime?.filmFrame(time,staticShot);},
  still(id){chosen=id;setPhoto();photo.hidden=false;mount.hidden=true;},
  end(){
    const saved=reviewState;if(!saved)return;
    chosen=saved.chosen;mode=saved.mode;pinned=saved.pinned;automatic=saved.automatic;
    if(runtime){
      if(saved.view){runtime.endFilm();runtime.restoreView(saved.view);runtime.spin(automatic);}
      else if(mode==='orbit')runtime.setShot(chosen,false);
      runtime.show(mode==='orbit');
    }
    reviewState=null;setPhoto();note(runtime&&mode==='orbit'?'':saved.message);paint();
  }
});
showGroup(group);setPhoto();paint();openLink();window.addEventListener('hashchange',openLink);
