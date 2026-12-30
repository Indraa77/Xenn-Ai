const $ = s => document.querySelector(s);
const messagesEl=$("#messages"), welcome=$("#welcome"), promptEl=$("#prompt"), historyEl=$("#history");
const state={mode:"general",messages:[],chats:JSON.parse(localStorage.getItem("xenn-chats")||"[]"),activeId:null,busy:false};
const modeNames={general:"AI Assistant",study:"Study room",writing:"Writing studio",coding:"Code lab",creative:"Creative space"};
const modeChips={general:"General",study:"Study",writing:"Writing",coding:"Coding",creative:"Creative"};
let toastTimer;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function save(){localStorage.setItem("xenn-chats",JSON.stringify(state.chats.slice(0,30)))}
function newChat(){state.messages=[];state.activeId=null;messagesEl.innerHTML="";welcome.hidden=false;renderHistory();promptEl.focus()}
function renderHistory(){historyEl.innerHTML="";state.chats.slice(0,12).forEach(c=>{const b=document.createElement("button");b.className="history-item";b.textContent=c.title||"New conversation";b.onclick=()=>loadChat(c.id);historyEl.append(b)})}
function loadChat(id){const c=state.chats.find(x=>x.id===id);if(!c)return;state.activeId=id;state.messages=c.messages;state.mode=c.mode||"general";setMode(state.mode);renderMessages();welcome.hidden=true;$("#sidebar").classList.remove("open")}
function setMode(mode){state.mode=mode;$("#modeLabel").textContent=modeNames[mode]||modeNames.general;$("#modeChip").textContent=modeChips[mode]||"General";document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode))}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function formatText(text){let safe=escapeHTML(text);safe=safe.replace(/```([\s\S]*?)```/g,(_,c)=>`<pre><code>${c.trim()}</code></pre>`);safe=safe.replace(/`([^`]+)`/g,"<code>$1</code>");safe=safe.replace(/^### (.*)$/gm,"<b>$1</b>").replace(/^## (.*)$/gm,"<b>$1</b>").replace(/\*\*(.*?)\*\*/g,"<b>$1</b>").replace(/\*(.*?)\*/g,"<i>$1</i>");return safe.split(/\n{2,}/).map(p=>p.startsWith("<pre>")?p:`<p>${p.replace(/\n/g,"<br>")}</p>`).join("")}
function addMessage(role,content){const wrap=document.createElement("div");wrap.className=`message ${role}`;const av=document.createElement("div");av.className="message-avatar";av.textContent=role==="assistant"?"✳":"Y";const bubble=document.createElement("div");bubble.className="bubble";bubble.innerHTML=formatText(content);wrap.append(av,bubble);messagesEl.append(wrap);return bubble}
function renderMessages(){messagesEl.innerHTML="";state.messages.forEach(m=>addMessage(m.role,m.content));messagesEl.scrollTop=messagesEl.scrollHeight}
function persistChat(){if(!state.messages.length)return;if(!state.activeId)state.activeId=String(Date.now());const title=state.messages.find(m=>m.role==="user")?.content.slice(0,42)||"New conversation";const item={id:state.activeId,title,messages:state.messages,mode:state.mode,updated:Date.now()};state.chats=[item,...state.chats.filter(c=>c.id!==item.id)].slice(0,30);save();renderHistory()}
async function send(text){const content=(text??promptEl.value).trim();if(!content||state.busy)return;promptEl.value="";promptEl.style.height="auto";welcome.hidden=true;state.messages.push({role:"user",content});addMessage("user",content);persistChat();state.busy=true;$("#sendBtn").disabled=true;const wrap=document.createElement("div");wrap.className="message";wrap.innerHTML='<div class="message-avatar">✳</div><div class="bubble"><div class="typing"><i></i><i></i><i></i></div></div>';messagesEl.append(wrap);wrap.scrollIntoView({block:"end",behavior:"smooth"});
try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:state.messages,mode:state.mode})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Permintaan gagal");wrap.remove();state.messages.push({role:"assistant",content:data.answer});addMessage("assistant",data.answer);persistChat()}catch(e){wrap.remove();addMessage("assistant",`**Belum bisa terhubung.**\n\n${e.message}\n\nPastikan server berjalan dan API key sudah diatur di file .env.`);toast("Koneksi AI belum tersedia")}finally{state.busy=false;$("#sendBtn").disabled=false;messagesEl.lastElementChild?.scrollIntoView({block:"end",behavior:"smooth"})}}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();send()});
promptEl.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
promptEl.addEventListener("input",()=>{promptEl.style.height="auto";promptEl.style.height=Math.min(promptEl.scrollHeight,180)+"px"});
$("#newChat").onclick=newChat;
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);$("#sidebar").classList.remove("open");if(state.messages.length===0)welcome.hidden=false});
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>send(b.dataset.prompt));
$("#themeToggle").onclick=()=>{document.documentElement.classList.toggle("light");localStorage.setItem("xenn-theme",document.documentElement.classList.contains("light")?"light":"dark");$("#themeToggle").textContent=document.documentElement.classList.contains("light")?"☾":"☼"};
if(localStorage.getItem("xenn-theme")==="light"){document.documentElement.classList.add("light");$("#themeToggle").textContent="☾"}
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
$("#clearHistory").onclick=()=>{if(confirm("Hapus semua riwayat percakapan di perangkat ini?")){state.chats=[];save();renderHistory();toast("Riwayat dihapus")}};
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
