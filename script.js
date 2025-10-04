// State & persistence
const state = JSON.parse(localStorage.getItem("pumpk_state_v2")||"{}");
let hunger = state.hunger ?? 60;
let fun    = state.fun    ?? 75;
let energy = state.energy ?? 90;

const $ = (q)=>document.querySelector(q);
const chatEl = $("#chat");

function save(){ localStorage.setItem("pumpk_state_v2", JSON.stringify({hunger,fun,energy})); }
function clamp(v){ return Math.max(0, Math.min(100, v)); }
function updateBars(){
  $("#bar-hunger").style.width = hunger+"%";
  $("#bar-fun").style.width = fun+"%";
  $("#bar-energy").style.width = energy+"%";
  $("#val-hunger").textContent = Math.round(hunger)+"%";
  $("#val-fun").textContent = Math.round(fun)+"%";
  $("#val-energy").textContent = Math.round(energy)+"%";
}

function toast(m){ if(window.Telegram?.WebApp) Telegram.WebApp.showToast(m); else console.log(m); }

// Actions
$("#btn-feed").onclick = ()=>{ hunger = clamp(hunger+12); toast("Yum! 😋"); updateBars(); save(); };
$("#btn-play").onclick = ()=>{ fun = clamp(fun+12); energy = clamp(energy-6); toast("That was fun! 🎉"); updateBars(); save(); };
$("#btn-rest").onclick = ()=>{ energy = clamp(energy+16); fun = clamp(fun-4); toast("Rested 😌"); updateBars(); save(); };

// Drawer & AI Chat
const drawer = $("#drawer");
$("#btn-ai").onclick = ()=> drawer.classList.remove("hidden");
$("#drawer-close").onclick = ()=> drawer.classList.add("hidden");

function addMsg(text, who="bot"){
  const node = document.createElement("div");
  node.className = `msg ${who}`;
  node.textContent = text;
  chatEl.appendChild(node);
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function ttsPlayFromBase64(base64, mime="audio/mp3"){
  try{
    const src = `data:${mime};base64,${base64}`;
    const a = new Audio(src);
    await a.play();
  }catch(err){ console.warn("TTS play failed", err); }
}

$("#prompt-form").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const input = $("#prompt-input");
  const text = input.value.trim();
  if(!text) return;
  input.value = "";
  addMsg(text, "user");
  addMsg("Thinking...", "bot");

  try{
    const r = await fetch("/api/gemini", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({prompt: text})});
    const data = await r.json();
    chatEl.lastChild.textContent = data.text || "(no response)";
    // Play audio if backend provided it
    if(data.audio_base64){ await ttsPlayFromBase64(data.audio_base64, data.audio_mime || "audio/mp3"); }
    else{
      // Fallback: Web Speech API
      const synth = window.speechSynthesis;
      if(synth && data.text){
        const u = new SpeechSynthesisUtterance(data.text);
        u.rate = 1.0; u.pitch = 1.1;
        synth.speak(u);
      }
    }
  }catch(err){
    chatEl.lastChild.textContent = "Error connecting to AI.";
    console.error(err);
  }
});

// Telegram init
if(window.Telegram?.WebApp){
  Telegram.WebApp.ready();
  const user = Telegram.WebApp.initDataUnsafe?.user;
  if(user){ document.getElementById("tg-username").textContent = "@" + (user.username || user.first_name || "user"); }
}

updateBars();
