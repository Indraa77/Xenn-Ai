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
function goMode(mode){if(mode!==state.mode){newChat();setMode(mode)}$("#sidebar").classList.remove("open")}
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>{if(b.dataset.mode!==state.mode)history.pushState(null,"","#"+b.dataset.mode);goMode(b.dataset.mode)});
addEventListener("popstate",()=>goMode(location.hash.slice(1)||"general"));
setMode(location.hash.slice(1));
