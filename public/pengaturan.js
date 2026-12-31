// Ubah dialog Pengaturan jadi halaman penuh berisi daftar menu
(()=>{
const dlg=$("#settings");
document.head.insertAdjacentHTML("beforeend",`<style>
dialog#settings{width:100%;max-width:none;height:100dvh;max-height:none;margin:0;border:0;border-radius:0;padding:16px;background:var(--bg)}
#settings .head{display:flex;align-items:center;gap:14px;margin-bottom:20px}
#settings .head button{width:44px;height:44px;border:0;border-radius:50%;background:var(--panel);color:var(--text);font-size:20px}
#settings .list{background:var(--panel);border-radius:24px;overflow:hidden}
#settings details+details{border-top:1px solid var(--line)}
#settings summary{list-style:none;display:flex;gap:14px;padding:18px;font-size:16px}
#settings summary::after{content:"›";margin-left:auto;color:var(--muted)}
#settings details[open] summary::after{content:"⌄"}
#settings .isi{padding:0 18px 18px}
#settings .row button{width:auto}
</style>`);

const label=k=>dlg.querySelector(`[data-k="${k}"]`).closest("label");
const btn=a=>dlg.querySelector(`[data-a="${a}"]`);
const groups=[
  ["👤","Profil",[label("name"),label("about")]],
  ["💬","Kepribadian",[label("tone"),label("length"),label("lang"),label("custom")]],
  ["⚙️","Umum",[label("font"),label("enter")]],
  ["🧠","Memori",[]],
  ["🗂️","Riwayat dan data",[btn("export"),btn("clear")]]
];
const head=document.createElement("div");head.className="head";
const back=btn("close");back.textContent="←";
head.append(back,Object.assign(document.createElement("h2"),{textContent:"Pengaturan"}));
const list=document.createElement("div");list.className="list";
let memory;
for(const [icon,title,nodes] of groups){
  const d=document.createElement("details");
  d.innerHTML=`<summary><span>${icon}</span>${title}</summary><div class="isi"></div>`;
  const isi=d.lastChild;isi.append(...nodes);
  if(title==="Memori")memory=isi;
  if(title.startsWith("Riwayat"))isi.className="isi row";
  list.append(d);
}
const save=btn("save");
const footer=document.createElement("div");footer.className="row";footer.append(save);
dlg.replaceChildren(head,list,footer);

const showMemory=()=>{
  let items=[];
  try{items=JSON.parse(localStorage.getItem("xenn-memori"))||[]}catch{}
  memory.textContent=items.length?items.map(x=>"• "+x).join("\n"):"Belum ada yang diingat.";
  memory.style.whiteSpace="pre-line";
  const del=document.createElement("button");del.type="button";del.textContent="Hapus memori";
  del.style.display="block";del.style.marginTop="12px";
  del.onclick=()=>{localStorage.setItem("xenn-memori","[]");localStorage.setItem("xenn-memori-reset",Date.now());showMemory();toast("Memori dihapus")};
  memory.append(del);
};
$("#openSettings").addEventListener("click",()=>{dlg.querySelectorAll("details").forEach(d=>d.open=false);showMemory()});
})();
