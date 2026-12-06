import {duration,shotAt} from './score.js';

const el=id=>document.getElementById(id);
const timecode=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

export function createScreening(callbacks){
  const button=el('playCut'),panel=el('screening'),toggle=el('cutToggle'),range=el('cutProgress');
  const audioButton=el('audioToggle'),score=new Audio();
  score.preload='none';score.src='./assets/sound/score.m4a';score.volume=.78;
  let session=false,playing=false,sound=false,time=0,last=0,raf=0,currentShot=-1,lastLabel='',lastTenth=-1;
  let selectedStill=null,sample=null,filmVideo=null,fallback=false;
  const filenames={wave:'cloth',wonder:'cloth',brace:'cloth',heart:'cloth',iris:'iris',focus:'focus',
    filter:'iris',slate:'slate',loupe:'loupe',antenna:'focus',reel:'reel'};
  function quiet(){sample?.pause();sample=null;}
  function foley(cue){
    if(!sound||session||document.hidden||!filenames[cue])return;
    quiet();sample=new Audio('./assets/sound/'+filenames[cue]+'.m4a');sample.volume=.53;sample.play().catch(()=>{});
  }
  function toggleSound(){
    sound=!sound;audioButton.setAttribute('aria-pressed',String(sound));
    audioButton.textContent=sound?'Sound on':'Sound off';
    if(session)syncMedia(true);else if(sound)foley('focus');else quiet();
  }
  function syncMedia(seek=false){
    const enableScore=sound&&session&&playing&&!document.hidden;
    if(seek||Math.abs(score.currentTime-time)>.32){try{score.currentTime=time;}catch{}}
    if(enableScore&&score.paused)score.play().catch(()=>{});
    if(!enableScore&&!score.paused)score.pause();
    if(!filmVideo)return;
    if(seek||(!filmVideo.seeking&&Math.abs(filmVideo.currentTime-time)>.58)){try{filmVideo.currentTime=time;}catch{}}
    if(playing&&filmVideo.paused)filmVideo.play().catch(()=>{});
    if(!playing&&!filmVideo.paused)filmVideo.pause();
  }
  function frame(force=false){
    const {index,shot}=shotAt(time),changed=currentShot!==index;
    if(!fallback) {
      if(!reduced.matches||changed||force){
        // Reduced motion uses hold frames, keeping the edit and all three story beats.
        const poseTime=reduced.matches?Math.min(duration,shot.at+2.4):time;
        callbacks.draw(poseTime,reduced.matches);
      }
    }else if(selectedStill!==shot.still&&(!filmVideo||filmVideo.hidden)){
      callbacks.still(shot.still);selectedStill=shot.still;
    }
    currentShot=index;
    if(shot.title!==lastLabel){el('cutTitle').textContent=shot.title;lastLabel=shot.title;}
    const tenth=Math.floor(time*10);
    if(force||lastTenth!==tenth){
      range.value=String(time/duration*100);range.setAttribute('aria-valuetext',timecode(time)+' of '+timecode(duration));
      el('cutTime').textContent=timecode(time)+' / '+timecode(duration);lastTenth=tenth;
    }
  }
  function tick(now){
    raf=0;if(!playing||!session)return;
    time=Math.min(duration,time+Math.max(0,(now-last)/1000));last=now;
    frame();
    if(time>=duration){setPlaying(false);return;}
    raf=requestAnimationFrame(tick);
  }
  function setPlaying(value){
    if(raf){cancelAnimationFrame(raf);raf=0;}
    if(value&&time>=duration){time=0;currentShot=-1;frame(true);}
    playing=value;last=performance.now();toggle.textContent=value?'Pause':time>=duration?'Replay':'Resume';
    syncMedia(true);
    if(value)raf=requestAnimationFrame(tick);
  }
  function attachVideo(){
    const video=document.createElement('video');
    video.muted=true;video.playsInline=true;video.preload='metadata';video.className='fallback-film';
    video.setAttribute('aria-hidden','true');video.hidden=true;
    video.addEventListener('loadeddata',()=>{if(!session||filmVideo!==video)return;video.hidden=false;syncMedia(true);},{once:true});
    video.addEventListener('error',()=>{video.remove();if(filmVideo===video)filmVideo=null;},{once:true});
    filmVideo=video;el('stage').append(video);video.src='./assets/memory-splicer-short.mp4';
  }
  function open(){
    if(session)return;
    session=true;time=0;lastTenth=-1;currentShot=-1;lastLabel='';selectedStill=null;quiet();
    fallback=!callbacks.begin();
    document.body.classList.add('is-screening');panel.hidden=false;
    if(fallback&&!reduced.matches)attachVideo();
    frame(true);setPlaying(true);toggle.focus({preventScroll:true});
    panel.closest('.exhibit')?.scrollIntoView({block:'start',behavior:'instant'});
  }
  function close(focus=true){
    if(!session)return;
    setPlaying(false);score.pause();
    if(filmVideo){const video=filmVideo;filmVideo=null;video.pause();video.removeAttribute('src');video.load();video.remove();}
    session=false;document.body.classList.remove('is-screening');panel.hidden=true;
    callbacks.end();if(focus)button.focus({preventScroll:true});
  }
  function scrub(){if(!session)return;time=Number(range.value)*duration/100;last=performance.now();frame(true);syncMedia(true);
    if(time>=duration)setPlaying(false);else if(!playing)toggle.textContent='Resume';}
  button.addEventListener('click',open);toggle.addEventListener('click',()=>setPlaying(!playing));
  range.addEventListener('input',scrub);el('cutExit').addEventListener('click',()=>close());
  audioButton.addEventListener('click',toggleSound);
  document.addEventListener('keydown',event=>{
    if(!session)return;
    if(event.key==='Escape'){event.preventDefault();close();}
    if(event.code==='Space'&&event.target===document.body){event.preventDefault();setPlaying(!playing);}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){quiet();if(session&&playing)setPlaying(false);}});
  reduced.addEventListener('change',()=>{if(session){close(false);}});
  return {open,close,foley,get active(){return session;}};
}
