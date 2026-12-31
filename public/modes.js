// Halaman per mode: #general, #study, #writing, #coding, #creative
const PAGES={
 general:{tag:"ASISTEN SERBABISA",title:"Halo, mau <em>apa hari ini?</em>",desc:"Tanya apa saja, jawabannya santai dan langsung ke inti.",ph:"Tanya apa saja…",icon:"✳",cards:[["Cari ide","Bantu aku cari ide kegiatan akhir pekan"],["Jelaskan","Jelaskan apa itu inflasi dengan singkat"],["Susun rencana","Bantu aku susun rencana hari ini"],["Terjemahkan","Bantu aku menerjemahkan teks ke bahasa Inggris"]]},
 study:{tag:"RUANG BELAJAR",title:"Belajar <em>pelan-pelan</em>",desc:"Dijelaskan bertahap, ada contoh, lalu dicek pemahamanmu.",ph:"Materi apa yang mau dipelajari?",icon:"✎",cards:[["Pahami konsep","Ajari aku fotosintesis dari dasar"],["Latihan soal","Beri aku latihan soal pecahan satu per satu"],["Ringkas materi","Bantu aku meringkas materi pelajaran"],["Jadwal belajar","Buatkan jadwal belajar untuk ujian minggu depan"]]},
 writing:{tag:"MEJA TULIS",title:"Rapikan <em>tulisanmu</em>",desc:"Tempel drafmu, dapat versi yang lebih enak dibaca.",ph:"Tempel atau ceritakan tulisanmu…",icon:"✒",cards:[["Perbaiki draf","Bantu perbaiki tulisanku"],["Email sopan","Bantu aku tulis email izin yang sopan"],["Caption","Buatkan caption untuk foto liburan"],["Surat lamaran","Bantu aku membuat surat lamaran kerja"]]},
 coding:{tag:"~/code-lab",title:"Debug. <em>Build. Ship.</em>",desc:"Kirim kode atau error, dapat solusi yang bisa dijalankan.",ph:"> tempel kode atau error di sini",icon:"›_",cards:[["Perbaiki error","Bantu aku memperbaiki error di kodeku"],["Jelaskan kode","Jelaskan cara kerja kodeku"],["Buat fungsi","Buatkan fungsi JavaScript untuk validasi email"],["Review","Review kodeku dan beri saran"]]},
 creative:{tag:"RUANG IDE",title:"Liarkan <em>idemu!</em>",desc:"Banyak pilihan ide, termasuk yang nggak biasa.",ph:"Lagi butuh ide soal apa?",icon:"✦",cards:[["Nama brand","Beri ide nama untuk usaha minuman"],["Alur cerita","Beri ide alur cerita misteri"],["Konten","Beri ide konten video pendek"],["Kejutan","Beri aku satu ide proyek yang unik"]]}
};
const baseSetMode=setMode;
setMode=function(mode){
 if(!PAGES[mode])mode="general";
 baseSetMode(mode);
 const p=PAGES[mode];
 document.body.dataset.mode=mode;
 $(".eyebrow").textContent=p.tag;
 $(".welcome h1").innerHTML=p.title;
 $(".welcome>p").textContent=p.desc;
 $(".orb-core").textContent=p.icon;
 promptEl.placeholder=p.ph;
 const box=$(".suggestions");
 box.innerHTML="";
 p.cards.forEach(([name,prompt],i)=>{
  const b=document.createElement("button");
  b.type="button";b.className="suggestion";
  b.innerHTML=`<span class="suggestion-icon">${i+1}</span><b>${name}</b><small>${prompt}</small>`;
  b.onclick=()=>send(prompt);
  box.append(b);
 });
 if(location.hash!=="#"+mode)history.replaceState(null,"","#"+mode);
};
// Animasi ganti mode: gelombang warna dari titik yang diketuk
const COLORS={general:"#7c5ce7",study:"#1f9d74",writing:"#b8733a",coding:"#1d7a2e",creative:"#d9418f"};
let wave=null,target=null;
function goMode(mode,x=40,y=40){
 $("#sidebar").classList.remove("open");
 if(!PAGES[mode])mode="general";
 if(mode===(target??state.mode))return;
 const swap=()=>{target=null;newChat();setMode(mode)};
 if(wave)wave.remove();
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return swap();
 target=mode;
 const el=wave=document.createElement("div");
 el.style.cssText=`position:fixed;inset:0;z-index:50;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;background:${COLORS[mode]}`;
 el.innerHTML=`<div style="font-size:64px;line-height:1">${PAGES[mode].icon}&#xFE0E;</div><div style="font:800 22px system-ui,sans-serif">${modeNames[mode]}</div>`;
 document.body.append(el);
  el.animate([{clipPath:`circle(0 at ${x}px ${y}px)`},{clipPath:`circle(150% at ${x}px ${y}px)`}],{duration:420,easing:"ease-in-out",fill:"both"}).onfinish=()=>{
  burst(el,mode,swap);
 };
}
function burst(el,mode,swap){
 const [logo,label]=el.children;
  // logo muter
  logo.animate([{transform:"rotate(0) scale(1)"},{transform:"rotate(720deg) scale(1.3)"}],{duration:750,easing:"cubic-bezier(.5,0,.3,1)",fill:"forwards"}).onfinish=()=>{
   if(el!==wave)return;
   swap();
   const from=logo.getBoundingClientRect();
   logo.style.visibility="hidden";label.style.visibility="hidden";
   el.animate([{opacity:1},{opacity:0}],{duration:450,fill:"both"}).onfinish=()=>{el.remove();if(wave===el)wave=null};
   // nyebar jadi tulisan di UI
   [...document.querySelectorAll(".welcome h1,.welcome>p,.suggestion b,#prompt,#menuBtn,#themeToggle")].filter(t=>t.offsetParent).forEach((t,i)=>{
    const to=t.getBoundingClientRect(),dot=document.createElement("div");
    dot.textContent=PAGES[mode].icon;
    dot.style.cssText=`position:fixed;left:${from.left+from.width/2}px;top:${from.top+from.height/2}px;z-index:51;pointer-events:none;font-size:30px;color:${COLORS[mode]}`;
    document.body.append(dot);
    const dx=to.left+Math.min(to.width/2,60)-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
    dot.animate([{transform:"translate(-50%,-50%)",opacity:1},{transform:`translate(calc(${dx}px - 50%),calc(${dy}px - 50%)) rotate(360deg) scale(.4)`,opacity:.2}],{duration:550,delay:i*50,easing:"ease-in-out",fill:"both"}).onfinish=()=>dot.remove();
    t.animate([{opacity:0,filter:"blur(8px)"},{opacity:1,filter:"blur(0)"}],{duration:350,delay:420+i*50,fill:"backwards"});
   });
  };
}
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=e=>{const m=b.dataset.mode;if(m!==state.mode)history.pushState(null,"","#"+m);goMode(m,e.clientX||40,e.clientY||40)});
addEventListener("popstate",()=>goMode(location.hash.slice(1)||"general"));
setMode(location.hash.slice(1));

// Animasi pembuka tiap aplikasi dibuka
(()=>{
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const mode=state.mode,el=wave=document.createElement("div");
 el.style.cssText="position:fixed;inset:0;z-index:50;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;background:#000";
 el.innerHTML=`<div style="font-size:64px;line-height:1">${PAGES[mode].icon}&#xFE0E;</div><div style="font:800 22px system-ui,sans-serif">Xenn AI</div>`;
 document.body.append(el);
 burst(el,mode,()=>{});
})();
