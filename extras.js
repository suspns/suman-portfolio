document.addEventListener('DOMContentLoaded',()=>{
 const root=document.documentElement,q=s=>document.querySelector(s),modal=q('dialog'),body=q('.detail');
 const el=(tag,txt='')=>{const n=document.createElement(tag);n.textContent=txt;return n};
 const mode=q('#theme');
 function label(){const light=root.dataset.theme==='light';mode.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');q('meta[name=theme-color]').content=light?'#f8f8ff':'#06060d'}
 label();mode.onclick=()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';label();try{localStorage.theme=root.dataset.theme}catch{}}
 try{if(sessionStorage.introShown)q('#splash').remove();sessionStorage.introShown='1'}catch{}
 function show(title){
   const section=el('section'),heading=el('h2',title);heading.id='project-title';section.append(heading);body.replaceChildren(section);modal.showModal();modal.scrollTop=0;return section
 }
 q('.avatar').onclick=()=>{const s=show('Suman Mandal');const img=el('img');img.src='assets/sm.svg';img.className='headshot';img.alt='SM monogram';s.before(img)}
 const stack=[
   ['HTML','html5','HTML gives this portfolio its structure, from project previews to the contact form.'],
   ['CSS','css3','CSS adapts the layout to different screens and powers the light and dark themes.'],
   ['JavaScript','javascript','JavaScript controls the interactive demos, ambient audio and animated star field.'],
   ['TypeScript','typescript','TypeScript powers the server routes that load GitHub activity and handle project enquiries.'],
   ['Python','python','HolyChat uses Python and Flask to handle sessions and messaging on the server.'],
   ['Java','java','Tapwing uses Java to manage voice sessions, interpret commands and display floating controls.'],
   ['SQL','sql','SQL stores contact form submissions and retrieves messages for the private inbox.'],
   ['Bash','bash','Bash scripts build the Tapwing APK and run tests for voice commands.'],
   ['Groovy','groovy','Tapwing uses Groovy in its Gradle build files to configure Android versions and dependencies.'],
   ['Android','android','Tapwing uses Android intents and media controls to launch apps and manage playback.'],
   ['Vosk','vosk','Tapwing uses Vosk for on-device speech recognition in hands-free mode.'],
   ['Capacitor','capacitor','Capacitor packages HolyChat’s web interface for Android.']
 ];
 const group=q('#stack'),explain=q('#explain');
 function selectTool(button,info){
   for(const item of group.children)item.setAttribute('aria-pressed',String(item===button));
   explain.textContent=info
 }
 for(const [name,icon,info] of stack){
   const b=el('button'),img=el('img');
   img.alt='';img.width=26;img.height=26;img.src='/assets/tech/'+icon+'.svg';
   b.type='button';b.setAttribute('aria-controls','explain');b.append(img,name);
   b.onclick=()=>selectTool(b,info);
   group.append(b)
 }
 selectTool(group.firstElementChild,stack[0][2]);
 body.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.closest('.try'))for(const entry of b.parentNode.children)entry.setAttribute('aria-pressed',String(entry===b));
   if(b.dataset.color)body.querySelector('.map').dataset.color=b.dataset.color;
   if(b.dataset.demo){body.querySelector('.try output').textContent='Demo · '+b.dataset.demo;body.querySelector('.phone b').textContent=b.dataset.demo}
   if(b.dataset.screen){const panel=body.querySelector('.chat');panel.classList.add('single');panel.querySelector('img:last-child').style.objectPosition=b.dataset.screen}
   if(b.id==='apk')downloadApp(b,body.querySelector('#progress'));
 });
 async function downloadApp(b,status){
  b.disabled=true;const chunks=[];const controller=new AbortController();
  const cancel=()=>controller.abort();modal.addEventListener('close',cancel,{once:true});
  try{
   for(let i=0;i<5;i++){
     status.textContent='Preparing Tapwing · '+i*20+'%';
     const res=await fetch('download/tapwing.'+i,{signal:controller.signal});
     if(!res.ok)throw Error();
     const data=await res.blob();if(data.size!==(i===4?18560819:20000000))throw Error();chunks.push(data);
   }
   const apk=new Blob(chunks,{type:'application/vnd.android.package-archive'});
   status.textContent='Checking file…';
   const hash=await crypto.subtle.digest('SHA-256',await apk.arrayBuffer());
   if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!=='cfbaadec14ed9bd1f54f1e6394fe46899b5aaab3db73b1a1a2a9fe9637b771b9')throw Error();
   if(controller.signal.aborted)return;
   const a=el('a');a.href=URL.createObjectURL(apk);a.download='Tapwing-0.3.apk';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),120000);
   status.textContent='File verified. Check your downloads.';
  }catch{status.textContent='Download interrupted. Try again or contact me for a copy.'}
  finally{b.disabled=false;modal.removeEventListener('close',cancel)}
 }
 const link=(href,text)=>{const a=el('a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
 const profile='https://github.com/suspns';
 async function github(){
   let data={};
   const cal=q('#calendar'),repos=q('#repos');
   cal.append(link(profile,'View contribution history on GitHub'));
   if(!data.projects){try{const res=await fetch('https://api.github.com/users/suspns/repos?sort=pushed&per_page=6',{signal:AbortSignal.timeout(7000)});if(res.ok)data.projects=await res.json()}catch{}}
   if(Array.isArray(data.projects)){
     repos.replaceChildren();
     if(!data.projects.length)repos.append(link(profile+'?tab=repositories','No public repositories yet · Visit GitHub'));
     for(const repo of data.projects.slice(0,6)){
       const a=link(profile+'/'+encodeURIComponent(repo.name),'');a.append(el('b',repo.name),el('small',[repo.language,repo.fork?'Fork':'', (repo.stars??repo.stargazers_count??0)+' stars'].filter(Boolean).join(' · ')));repos.append(a)
     }
   }
 }
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();github()}},{rootMargin:'300px'});io.observe(q('.activity'));
});
