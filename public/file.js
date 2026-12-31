// Lampirkan foto atau file teks
(()=>{
let file=null;
const photos=new WeakMap();
const input=document.createElement("input");
input.type="file";input.hidden=true;
const btn=document.createElement("button");
btn.type="button";btn.textContent="＋";
btn.style.cssText="background:none;border:0;color:inherit;font-size:20px;max-width:35%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis";
$("#chatForm").prepend(btn,input);
const reset=()=>{file=null;input.value="";btn.textContent="＋"};
btn.onclick=()=>file?reset():input.click();

input.onchange=async()=>{
  const f=input.files[0];
  if(!f)return;
  try{
    if(f.type.startsWith("image/")){
      const img=await createImageBitmap(f);
      const s=Math.min(1,1024/Math.max(img.width,img.height));
      const c=document.createElement("canvas");
      c.width=img.width*s;c.height=img.height*s;
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      file={name:f.name,image:c.toDataURL("image/jpeg",.8)};
    }else{
      const text=f.size<200000?await f.text():"\u0000";
      if(text.includes("\u0000"))throw 0;
      file={name:f.name,text:text.slice(0,12000)};
    }
    btn.textContent="📎 ✕";
  }catch{reset();toast("File ini belum bisa dibaca")}
};

const baseSend=send, baseReply=reply;
send=function(text){
  if(!file||state.busy)return baseSend(text);
  const f=file;reset();
  const note=(text??promptEl.value).trim()||"Tolong cek ini.";
  if(f.text!==undefined)return baseSend(`${note}\n\n📎 ${f.name}\n\`\`\`\n${f.text}\n\`\`\``);
  const nextReply=reply;
  reply=old=>{reply=nextReply;const m=state.messages.at(-1);photos.set(m,{image:f.image,question:note});return nextReply(old)};
  baseSend(`${note}\n\n📎 ${f.name}`);
};
reply=async function(old){
  const chat=state.messages,id=state.activeId,p=photos.get(chat.at(-1));
  if(!p)return baseReply(old);
  const ctrl=controller=new AbortController();setBusy(true);
  addMessage("assistant","Lagi liat fotonya...");
  let result=old,error=null;
  try{
    const r=await fetch("/api/vision",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p),signal:ctrl.signal});
    const data=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(data.error||"Gagal baca foto");
    result={role:"assistant",content:data.answer};
  }catch(e){if(e.name!=="AbortError")error=e}
  if(result){chat.push(result);const item=state.chats.find(c=>c.id===id);if(item){item.messages=chat;save()}}
  if(controller===ctrl){controller=null;setBusy(false)}
  if(state.messages!==chat)return;
  renderMessages();
  if(error)addMessage("assistant",`**Gagal.**\n\n${error.message}`);
};
})();
