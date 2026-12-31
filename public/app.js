const $ = s => document.querySelector(s);
const messagesEl=$("#messages"), welcome=$("#welcome"), promptEl=$("#prompt"), historyEl=$("#history");
const state={mode:"general",messages:[],chats:JSON.parse(localStorage.getItem("xenn-chats")||"[]"),activeId:null,busy:false};
const modeNames={general:"AI Assistant",study:"Study room",writing:"Writing studio",coding:"Code lab",creative:"Creative space"};
const modeChips={general:"General",study:"Study",writing:"Writing",coding:"Coding",creative:"Creative"};
let toastTimer;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function save(){localStorage.setItem("xenn-chats",JSON.stringify(state.chats.slice(0,30)))}
function newChat(){stop();$("#sidebar").classList.remove("open");state.messages=[];state.activeId=null;messagesEl.innerHTML="";welcome.hidden=false;renderHistory();promptEl.focus()}
function renderHistory(){historyEl.innerHTML="";state.chats.slice(0,12).forEach(c=>{const b=document.createElement("button");b.className="history-item";b.textContent=c.title||"New conversation";b.onclick=()=>loadChat(c.id);historyEl.append(b)})}
function loadChat(id){const c=state.chats.find(x=>x.id===id);if(!c)return;stop();state.activeId=id;state.messages=c.messages;state.mode=c.mode||"general";setMode(state.mode);renderMessages();welcome.hidden=true;$("#sidebar").classList.remove("open")}
function setMode(mode){state.mode=mode;$("#modeLabel").textContent=modeNames[mode]||modeNames.general;$("#modeChip").textContent=modeChips[mode]||"General";document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode))}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function formatInline(text){let safe=escapeHTML(text);const codes=[];safe=safe.replace(/`([^`\n]+)`/g,(_,c)=>`\u0000${codes.push(c)-1}\u0000`);safe=safe.replace(/^#{1,6} (.*)$/gm,"<b>$1</b>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*(?!\s)([^*\n]+?)\*/g,"<i>$1</i>").replace(/\u0000(\d+)\u0000/g,(_,i)=>`<code>${codes[i]}</code>`);return safe.split(/\n{2,}/).filter(p=>p.trim()).map(p=>`<p>${p.trim().replace(/\n/g,"<br>")}</p>`).join("")}
function formatText(text){return String(text).split(/^[ \t]*```[^\n]*$/m).map((part,i)=>i%2?`<div class="code-block"><button type="button" class="copy-code">Salin</button><pre><code>${escapeHTML(part.replace(/^\n|\n$/g,""))}</code></pre></div>`:formatInline(part)).join("")}
async function copyText(text){try{await navigator.clipboard.writeText(text);toast("Tersalin")}catch{toast("Gagal menyalin")}}
function addActions(){messagesEl.querySelectorAll(".msg-actions").forEach(e=>e.remove());const nodes=[...messagesEl.children];state.messages.forEach((m,i)=>{if(m.role!=="assistant"||!nodes[i])return;const bar=document.createElement("div");bar.className="msg-actions";const add=(label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;bar.append(b)};add("Salin",()=>copyText(m.content));if(i===state.messages.length-1)add("Buat ulang",regenerate);nodes[i].querySelector(".bubble").append(bar)})}
function addMessage(role,content){const wrap=document.createElement("div");wrap.className=`message ${role}`;const av=document.createElement("div");av.className="message-avatar";av.textContent=role==="assistant"?"✳":"Y";const bubble=document.createElement("div");bubble.className="bubble";bubble.innerHTML=formatText(content);wrap.append(av,bubble);messagesEl.append(wrap);return bubble}
function renderMessages(){messagesEl.innerHTML="";state.messages.forEach(m=>addMessage(m.role,m.content));addActions();messagesEl.scrollTop=messagesEl.scrollHeight}
function persistChat(){if(!state.messages.length)return;if(!state.activeId)state.activeId=String(Date.now());const title=state.messages.find(m=>m.role==="user")?.content.slice(0,42)||"New conversation";const item={id:state.activeId,title,messages:state.messages,mode:state.mode,updated:Date.now()};state.chats=[item,...state.chats.filter(c=>c.id!==item.id)].slice(0,30);save();renderHistory()}
let controller=null;
function setBusy(busy){state.busy=busy;const b=$("#sendBtn");b.textContent=busy?"■":"↑";b.setAttribute("aria-label",busy?"Hentikan jawaban":"Kirim pesan")}
function stop(){if(controller){controller.abort();controller=null}setBusy(false)}
function send(text){const content=(text??promptEl.value).trim();if(!content||state.busy)return;promptEl.value="";promptEl.style.height="auto";welcome.hidden=true;state.messages.push({role:"user",content});addMessage("user",content);persistChat();reply()}
function regenerate(){if(state.busy||state.messages.at(-1)?.role!=="assistant")return;const old=state.messages.pop();renderMessages();reply(old)}
async function reply(old){const chat=state.messages,id=state.activeId,mode=state.mode,ctrl=controller=new AbortController();setBusy(true);addActions();const bubble=addMessage("assistant","");bubble.innerHTML='<div class="typing"><i></i><i></i><i></i></div>';const wrap=bubble.parentElement,box=$("#conversation");wrap.scrollIntoView({block:"end"});let answer="",error=null;
try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:chat.slice(-30),mode}),signal:ctrl.signal});if(!r.ok){const data=await r.json().catch(()=>({}));throw new Error(data.error||"Permintaan gagal")}const reader=r.body.getReader(),decoder=new TextDecoder();for(;;){const {done,value}=await reader.read();if(done)break;answer+=decoder.decode(value,{stream:true});const atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<80;bubble.innerHTML=formatText(answer);if(atBottom)wrap.scrollIntoView({block:"end"})}if(!answer)throw new Error("Belum ada jawaban.")}catch(e){if(e.name!=="AbortError")error=e}
const result=answer?{role:"assistant",content:answer}:old;if(result){chat.push(result);const item=state.chats.find(c=>c.id===id);if(item){item.messages=chat;item.updated=Date.now();save()}}
if(controller===ctrl){controller=null;setBusy(false)}
if(state.messages!==chat)return;
if(result)renderMessages();else wrap.remove();
if(error){addMessage("assistant",`**Jawaban gagal dimuat.**\n\n${error.message}`);toast("Koneksi AI bermasalah")}}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();state.busy?stop():send()});
promptEl.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
promptEl.addEventListener("input",()=>{promptEl.style.height="auto";promptEl.style.height=Math.min(promptEl.scrollHeight,180)+"px"});
$("#newChat").onclick=newChat;
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);$("#sidebar").classList.remove("open");if(state.messages.length===0)welcome.hidden=false});
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>send(b.dataset.prompt));
$("#themeToggle").onclick=()=>{document.documentElement.classList.toggle("light");localStorage.setItem("xenn-theme",document.documentElement.classList.contains("light")?"light":"dark");$("#themeToggle").textContent=document.documentElement.classList.contains("light")?"☾":"☼"};
if(localStorage.getItem("xenn-theme")==="light"){document.documentElement.classList.add("light");$("#themeToggle").textContent="☾"}
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
$("#clearHistory").onclick=()=>{if(confirm("Hapus semua riwayat percakapan di perangkat ini?")){newChat();state.chats=[];save();renderHistory();toast("Riwayat dihapus")}};
renderHistory();
fetch("/api/status").then(r=>r.json()).then(d=>{$("#modelName").textContent=d.configured?d.model:"API belum diatur"}).catch(()=>{$("#modelName").textContent="Offline"});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .then(() => console.log("XennAI PWA aktif"))
      .catch((error) =>
        console.error("PWA gagal aktif:", error)
      );
  });
}

messagesEl.addEventListener("click",e=>{const b=e.target.closest(".copy-code");if(b)copyText(b.parentElement.querySelector("code").textContent)});
// Geser ke kiri buat nutup menu
(()=>{
  const side=$("#sidebar");
  let x=null,y=0;
  document.addEventListener("touchstart",e=>{
    x=side.classList.contains("open")?e.touches[0].clientX:null;
    y=e.touches[0].clientY;
  },{passive:true});
  document.addEventListener("touchend",e=>{
    if(x===null)return;
    const dx=e.changedTouches[0].clientX-x;
    const dy=e.changedTouches[0].clientY-y;
    if(dx<-60&&Math.abs(dx)>Math.abs(dy))side.classList.remove("open");
    x=null;
  },{passive:true});
})();
// Pencet di luar menu buat nutup
document.addEventListener("click",e=>{
  const side=$("#sidebar");
  if(!side.classList.contains("open")||side.contains(e.target)||e.target.closest("#menuBtn"))return;
  e.preventDefault();
  e.stopPropagation();
  side.classList.remove("open");
},true);
