// Memori antar chat, disimpan di perangkat ini
(()=>{
const KEY="xenn-memori";
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
const store=list=>localStorage.setItem(KEY,JSON.stringify(list.slice(-20)));
const baseFetch=window.fetch;
window.fetch=(url,opts)=>{
  if(url!=="/api/chat")return baseFetch(url,opts);
  const body=JSON.parse(opts.body);
  const last=body.messages.at(-1);
  const text=last.content.trim();
  const save=text.match(/^(?:tolong\s+)?ing[ae]t(?:in|\s+ya)?[\s,:]+(?!(?:gak|ga|nggak|kah)\b)([\s\S]+)/i);
  if(/^lupa(?:in|kan)\s+semua/i.test(text)){store([]);toast("Memori dihapus")}
  else if(save&&!text.endsWith("?")){store([...load(),save[1].slice(0,200)]);toast("Diingat")}
  const memory=load();
  if(memory.length)body.messages=[...body.messages.slice(0,-1),{...last,content:`(Catatan tentang pengguna, pakai kalau relevan: ${memory.join("; ")})\n\n${last.content}`}];
  return baseFetch(url,{...opts,body:JSON.stringify(body)});
};
})();
