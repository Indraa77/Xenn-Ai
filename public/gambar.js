// Perintah gambar. Gambar cuma disimpan di memori, tidak di localStorage.
(()=>{
const images=new Map();
const baseReply=reply, baseRender=renderMessages;
const show=(bubble,src)=>{
  const img=document.createElement("img");img.src=src;img.alt="Gambar buatan AI";img.style.cssText="max-width:100%;border-radius:12px;display:block";
  const a=document.createElement("a");a.href=src;a.download="xenn-gambar.jpg";a.textContent="⬇ Download";a.style.color="inherit";
  bubble.append(img,a);
};
renderMessages=function(){
  baseRender();
  state.messages.forEach((m,i)=>{const src=images.get(m);const b=messagesEl.children[i]?.querySelector(".bubble");if(src&&b)show(b,src)});
};
reply=async function(old){
  const chat=state.messages,id=state.activeId,last=chat.at(-1)?.content||"";
  const match=last.match(/^\/gambar(?:\s+([\s\S]*))?$/i)||(state.mode!=="coding"&&last.match(/^(?:(?:tolong|coba)\s+)?(?:(?:buat(?:in|kan)?|bikin(?:in)?)\s+(?:(?:gue|gw|aku)\s+)?gambar|gambar(?:in|kan))\s+([\s\S]+)/i));
  if(!match)return baseReply(old);
  const ctrl=controller=new AbortController();setBusy(true);
  const bubble=addMessage("assistant","Lagi digambar, tunggu bentar...");
  bubble.parentElement.scrollIntoView({block:"end"});
  let result=old,src=old&&images.get(old),error=null;
  try{
    const r=await fetch("/api/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:match[1]||""}),signal:ctrl.signal});
    const data=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(data.error||"Gagal bikin gambar");
    result={role:"assistant",content:`Gambar: ${match[1]}`};
    src=`data:image/jpeg;base64,${data.image}`;
  }catch(e){if(e.name!=="AbortError")error=e}
  if(result){if(src)images.set(result,src);chat.push(result);const item=state.chats.find(c=>c.id===id);if(item){item.messages=chat;save()}}
  if(controller===ctrl){controller=null;setBusy(false)}
  if(state.messages!==chat)return;
  renderMessages();
  if(error)addMessage("assistant",`**Gambar gagal dibuat.**\n\n${error.message}`);
  messagesEl.lastElementChild?.scrollIntoView({block:"end"});
};
})();
