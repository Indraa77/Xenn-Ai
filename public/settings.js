// Menu Pengaturan Xenn AI
(()=>{
const DEF={name:"",about:"",tone:"default",length:"default",lang:"auto",custom:"",font:"12",enter:true};
let cfg={...DEF};
try{cfg={...DEF,...JSON.parse(localStorage.getItem("xenn-settings")||"{}")}}catch{}

document.head.insertAdjacentHTML("beforeend",`<style>
#settings{width:min(440px,92vw);max-height:86vh;overflow:auto;border:1px solid var(--line);border-radius:18px;background:var(--panel);color:var(--text);padding:20px}
#settings::backdrop{background:#0009}
#settings h2{margin:0 0 6px;font:800 20px Manrope,sans-serif}
#settings label{display:block;font-size:13px;margin-top:14px}
#settings :is(input[type=text],select,textarea){display:block;width:100%;margin-top:6px;font:inherit;font-size:16px;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:9px}
#settings .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
#settings .row button,#openSettings{font:inherit;font-size:13px;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:10px 13px}
#openSettings{width:100%;margin-bottom:10px;text-align:left}
body .bubble{font-size:var(--chat-font,12px)}
</style>`);

const opt=list=>list.map(([v,t])=>`<option value="${v}">${t}</option>`).join("");
document.body.insertAdjacentHTML("beforeend",`<dialog id="settings"><h2>Pengaturan</h2>
<label>Nama panggilanmu<input type="text" data-k="name" maxlength="40"></label>
<label>Tentang kamu<textarea data-k="about" rows="2" maxlength="500" placeholder="Misal: pelajar SMA, lagi belajar JavaScript"></textarea></label>
<label>Kepribadian AI<select data-k="tone">${opt([["default","Bawaan"],["santai","Santai, kayak teman"],["formal","Formal"],["lucu","Humoris"],["tegas","Blak-blakan"],["semangat","Penyemangat"]])}</select></label>
<label>Panjang jawaban<select data-k="length">${opt([["default","Bawaan"],["short","Singkat"],["long","Detail"]])}</select></label>
<label>Bahasa jawaban<select data-k="lang">${opt([["auto","Ikuti pesanku"],["id","Indonesia"],["en","English"]])}</select></label>
<label>Instruksi khusus<textarea data-k="custom" rows="3" maxlength="1000" placeholder="Misal: selalu kasih contoh"></textarea></label>
<label>Ukuran teks chat<select data-k="font">${opt([["12","Kecil"],["14","Sedang"],["16","Besar"]])}</select></label>
<label><input type="checkbox" data-k="enter"> Tekan Enter untuk mengirim</label>
<div class="row"><button type="button" data-a="save">Simpan</button><button type="button" data-a="close">Batal</button></div>
<div class="row"><button type="button" data-a="export">Ekspor chat</button><button type="button" data-a="clear">Hapus semua chat</button></div>
</dialog>`);

const dlg=$("#settings"),fields=[...dlg.querySelectorAll("[data-k]")];
const apply=()=>document.body.style.setProperty("--chat-font",cfg.font+"px");

const open=document.createElement("button");
open.id="openSettings";open.type="button";open.textContent="⚙ Pengaturan";
$(".sidebar-bottom").prepend(open);
open.onclick=()=>{fields.forEach(f=>f.type==="checkbox"?f.checked=cfg[f.dataset.k]:f.value=cfg[f.dataset.k]);$("#sidebar").classList.remove("open");dlg.showModal()};

dlg.addEventListener("click",e=>{
 const a=e.target.dataset.a;if(!a)return;
 if(a==="save"){
  fields.forEach(f=>cfg[f.dataset.k]=f.type==="checkbox"?f.checked:f.value.trim());
  try{localStorage.setItem("xenn-settings",JSON.stringify(cfg));toast("Pengaturan disimpan")}catch{toast("Gagal menyimpan")}
  apply();dlg.close();
 }
 if(a==="close")dlg.close();
 if(a==="clear"){dlg.close();$("#clearHistory").click()}
 if(a==="export"){
  const text=state.chats.map(c=>`# ${c.title}\n\n`+c.messages.map(m=>`**${m.role==="user"?"Kamu":"Xenn"}:** ${m.content}`).join("\n\n")).join("\n\n---\n\n");
  if(!text)return toast("Belum ada chat");
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([text],{type:"text/markdown"}));
  link.download="xenn-chat.md";link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 }
});

// Sertakan pengaturan di setiap permintaan chat
const realFetch=window.fetch.bind(window);
window.fetch=(url,options)=>{
 if(url==="/api/chat"&&options?.body){
  const {name,about,tone,length,lang,custom}=cfg;
  options={...options,body:JSON.stringify({...JSON.parse(options.body),settings:{name,about,tone,length,lang,custom}})};
 }
 return realFetch(url,options);
};

// Kalau Enter dimatikan, Enter jadi baris baru
document.addEventListener("keydown",e=>{if(e.target===promptEl&&e.key==="Enter"&&!cfg.enter)e.stopPropagation()},true);
apply();
})();
