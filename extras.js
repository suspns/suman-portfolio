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
   ['HTML','html5','HTML gives this portfolio its structure, from project previews to navigation.'],
   ['CSS','css3','CSS adapts the layout to different screens and powers the light and dark themes.'],
   ['JavaScript','javascript','JavaScript controls the interactive demos, ambient audio and animated star field.'],
   ['TypeScript','typescript','I use TypeScript to build the interactive map editor in Atlasloom.'],
   ['Python','python','HolyChat uses Python and Flask to handle sessions and messaging on the server.'],
   ['Java','java','Tapwing uses Java to manage voice sessions, interpret commands and display floating controls.'],
   ['SQL','sql','I use SQL to organize conversation records in my messaging projects.'],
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
   img.alt='';img.width=26;img.height=26;img.src='assets/tech/'+icon+'.svg';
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
 // Display only approved project summaries. GitHub supplies live public metadata.
 const catalog=[
  ['maple-pond','Feed the koi, dive underwater and change the weather in an interactive voxel garden.','JavaScript','javascript','maple-pond'],
  ['relay-chat','Direct messages and group chats built with Flask and Socket.IO.','Python','python','relay'],
  ['atlasloom','Turn a favorite place into a custom map poster, wallpaper or video.','TypeScript','typescript','atlasloom'],
  ['tapwing','Control music and launch Android apps with offline voice commands.','Java','java','tapwing'],
  ['holychat','A messaging pilot with encrypted chats and file sharing.','Python','python','holychat'],
  ['animehub-web','Browse an anime catalog by genre, release and popularity.','TypeScript','typescript','animehub'],
  ['paper-itihas','Short films about Indian history told through paper art and animation.','Film','film','itihas'],
  ['suman-portfolio','The site you’re exploring, with interactive demos and a light and dark theme.','JavaScript','javascript','home']
 ];
 const repoList=q('#repos'),filters=[...document.querySelectorAll('[data-visibility]')];
 let selected='all',publicRepos=null;
 const icon=id=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   const use=document.createElementNS(svg.namespaceURI,'use');
   use.setAttribute('href','#repo-'+id);svg.setAttribute('aria-hidden','true');svg.append(use);return svg;
 };
 function filterRepos(){
   for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.visibility===selected));
   for(const card of repoList.children)card.hidden=selected!=='all'&&card.dataset.access!==selected;
   repoList.dataset.view=selected;
 }
 for(const b of filters)b.onclick=()=>{selected=b.dataset.visibility;filterRepos()};
 function renderRepos(){
   const known=new Set(catalog.map(r=>r[0]));
   const live=new Map((publicRepos||[]).map(r=>[r.name,r]));
   const rows=catalog.concat([...live.values()].filter(r=>!known.has(r.name)).map(r=>[r.name,r.description||'Open this project on GitHub.',r.language||'Code','code']));
   const cards=document.createDocumentFragment();
   let openCount=0;
   for(const [name,summary,language,logo,project] of rows){
     const repo=live.get(name);
     const open=publicRepos===null?name==='relay-chat':!!repo;
     if(open)openCount++;
     const access=open?'public':'private';
     const card=el('li');card.className='repo-card';card.dataset.access=access;
     const top=el('div');top.className='repo-top';
     const tech=el('span');tech.className='repo-logo';
     if(logo==='film'||logo==='code')tech.append(icon(logo));
     else {const img=el('img');img.alt='';img.src='assets/tech/'+logo+'.svg';tech.append(img)}
     const badge=el('span',open?'Public':'Private');badge.className='repo-badge';badge.prepend(icon(open?'world':'lock'));
     top.append(tech,el('strong',name),badge);
     const bar=el('div');bar.className='repo-meta';
     bar.append(el('span',language));
     if(open&&repo){const stars=repo.stars??repo.stargazers_count??0;const stat=el('span',String(stars));stat.prepend(icon('star'));stat.setAttribute('aria-label',stars+' stars');bar.append(stat)}
     let action;
     if(open){
       action=link(profile+'/'+encodeURIComponent(name),'View code');action.append(icon('arrow'));
       action.setAttribute('aria-label','Open '+name+' on GitHub');
     }else if(project==='home'){
       action=el('a','Back to top');action.href='#home';
     }else if(project){
       action=el('button','View project');action.onclick=()=>q('#'+project+' h3 button').click();
       action.setAttribute('aria-label','View '+name+' project');
     }
     if(action)bar.append(action);
     card.append(top,el('p',summary),bar);cards.append(card)
   }
   const counts={all:rows.length,public:openCount,private:rows.length-openCount};
   for(const b of filters){const n=counts[b.dataset.visibility];b.querySelector('span').textContent=n;b.disabled=!n}
   if(!counts[selected])selected='all';
   repoList.replaceChildren(cards);filterRepos()
 }
 renderRepos();
 async function github(){
   q('#calendar').append(link(profile,'View contribution history on GitHub'));
   try{
     const res=await fetch('https://api.github.com/users/suspns/repos?type=owner&sort=pushed&per_page=100',{signal:AbortSignal.timeout(7000)});
     if(!res.ok)return;
     const data=await res.json();
     if(Array.isArray(data)){publicRepos=data.filter(r=>!r.private&&typeof r.name==='string');renderRepos()}
   }catch{}
 }
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();github()}},{rootMargin:'300px'});io.observe(q('.activity'));
});
