(async function privateTradeReturn(){
 if(!/^https:\/\/(www\.)?pathofexile\.com$/.test(location.origin)||!location.pathname.startsWith('/trade2/search/poe2/'))return;
 let key='manual',home='',ok=false;
 const check=async candidate=>{
 if(!candidate||!/^https:\/\/[a-z0-9.-]+\.chatgpt\.site\/$/.test(candidate))return false;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(candidate));
 if(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')!=='5af98072adf8902d06cb4a827a60961a08558407db21af68a6b22a9572e7658b')return false;
 home=candidate;try{localStorage.setItem('kg.privateHome',home)}catch{}return true
 };
 const note=document.createElement('button');
 note.type='button';note.id='kg-private-send';
 note.style.cssText='position:fixed;bottom:16%;right:8px;z-index:2147483647;background:#183737;color:white;padding:12px;border:1px solid #dab678;border-radius:10px';
 note.textContent='回传到 Kaelgear · 3.3';
 document.body.append(note);
 let panel;
 function mount(){
 const old=document.querySelector('#ptc-results')||document.querySelector('#ptc-save-github');
 if(!old||document.querySelector('#kg-panel-send'))return;
 panel=document.createElement('button');panel.type='button';panel.id='kg-panel-send';
 panel.textContent='回传到 Kaelgear · 3.3';panel.style.cssText='display:block;width:100%;background:#245045;color:white;padding:9px';
 panel.onclick=e=>{e.preventDefault();e.stopPropagation();note.click()};old.before(panel);
 }
 if(document.querySelector){mount();const timer=setInterval(mount,900);setTimeout(()=>clearInterval(timer),45000)}
 async function setup(){
 let nav='';try{nav=performance.getEntriesByType('navigation')[0].name}catch{}
 const match=(location.hash+' '+nav).match(/#kg2-([a-f0-9]{32})-([a-z0-9.-]+)/);
 if(match&&await check('https://'+match[2]+'/')){key=match[1];ok=document.referrer.startsWith(home);return}
 try{if(document.referrer&&await check(new URL(document.referrer).origin+'/'))return}catch{}
 try{await check(localStorage.getItem('kg.privateHome'))}catch{}
 }
 let stopped=false;
 function collect(){
 let data=[];
 for(const sel of ['.resultset .row','.search-results .row','.result-row','.result','[data-id]']){
 for(const el of document.querySelectorAll(sel)){
 const t=el.innerText||'';
 if(!/Physical Damage|Physical DPS|pDPS/i.test(t))continue;
 const head=t.split(/Asking Price|~b\/o|\S+#\d+\s+listed/i)[0];
 const lines=head.split('\n').map(x=>x.trim()).filter(x=>x&&!/verified|listed|#\d+|@|https?:|whisper|account|ignore player|hideout/i.test(x));
 const damage=head.match(/Physical Damage\s*:?\s*(\d+)\s*[-–]\s*(\d+)/i),aps=+head.match(/Attacks per Second\s*:?\s*([\d.]+)/i)?.[1];
 const pdps=+head.match(/(?:Physical DPS|pDPS)\s*:?\s*([\d.]+)/i)?.[1]||(damage&&aps?(+damage[1]+ +damage[2])*aps/2:0);
 if(!(pdps>0&&pdps<100000)||!lines.length)continue;
 const price=t.match(/(?:Asking Price\s*:?|~b\/o)\s*([\d,.]+)\s*[×x]?\s*(Divine Orb|Exalted Orb|Chaos Orb|Regal Orb|Orb of Alchemy|divine|exalted|chaos|regal)\b/i);
 const stats=lines.filter(x=>/^(Quality|Physical Damage|Elemental Damage|Critical|Attacks per Second|Item Level|Requires|DPS|Level|Lightning Damage|Fire Damage|Cold Damage)/i.test(x));
 const mods=lines.filter(x=>!stats.includes(x)&&/\d/.test(x)&&/damage|speed|mana|life|accuracy|critical|level of|strength|dexterity|area of effect|leech|enemy|resistance|attack|physical/i.test(x));
 data.push({item:lines.slice(0,2).join(' · ').slice(0,110),pdps:Math.round(pdps),price:price?price[1]+' '+price[2]:'待核价',stats:stats.join(' | ').slice(0,290),mods:mods.join(' | ').slice(0,650)});
 if(data.length===25)break;
 }
 if(data.length)break;
 }
 return data
 }
 async function start(){
 if(!home){
 const dest=prompt('首次连接：粘贴你的 Kaelgear 装备台网址，以后无需再填。');
 if(!dest)return;
 try{await check(new URL(dest.trim()).origin+'/')}catch{}
 if(!home){alert('装备台网址未通过核对，未发送。');return}
 }
 stopped=false;note.textContent='正在读取挂牌 · 点击取消';note.onclick=()=>{stopped=true;note.textContent='回传到 Kaelgear · 3.3';note.onclick=start};
 let count=0,stable=0;
 for(let i=0;i<90&&!stopped;i++){
 await new Promise(r=>setTimeout(r,600));
 if(stopped)return;
 const rows=collect();stable=rows.length===count?stable+1:0;count=rows.length;
 if(!count||stable<4)continue;
 note.textContent='正在送回 '+count+' 件';
 location.assign(home+'#return-'+key+'-'+encodeURIComponent(JSON.stringify(rows)));return
 }
 if(!stopped){note.textContent='未读到英文挂牌 · 点击重试';note.onclick=start}
 }
 await setup();note.onclick=start;if(ok)start();
})();

(() => {
  "use strict";

  const VERSION = "remote-bootstrap-3.3";
  const REPO = "toaster-vip/poe2-trade-copilot";
  const CORE_SHA = "ca6788b3cb741a844f1794737480df9d907eee44";
  const CORE_PATH = "poe2-trade-copilot.user.js";
  const CORE_RAW = `https://raw.githubusercontent.com/${REPO}/${CORE_SHA}/${CORE_PATH}`;
  const API_BASE = `https://api.github.com/repos/${REPO}/contents/`;

  const CRITICAL_MODULES = [
    "patches/pre-run-reset.v1.js",
    "patches/packet-guard.v1.js",
    "patches/result-collector.v1.js",
    "patches/search-source.v1.js",
    "patches/stat-groups.v1.js",
    "patches/github-load-run.v1.js",
    "patches/run-wrapper.v1.js"
  ];

  const OPTIONAL_MODULES = [
    "patches/panel-minimize.v1.js",
    "patches/stat-discovery.v1.js"
  ];

  function decodeBase64Utf8(base64) {
    const clean = String(base64 || "").replace(/\s+/g, "");
    const binary = atob(clean);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
  }

  async function fetchApiFile(path, ref = "main") {
    const url = `${API_BASE}${path}?ref=${encodeURIComponent(ref)}&t=${Date.now()}`;
    const response = await fetch(url, {cache:"no-store",credentials:"omit",headers:{"Accept":"application/vnd.github+json"}});
    if (!response.ok) throw new Error(`${path}@${ref}: GitHub API HTTP ${response.status}`);
    const payload = await response.json();
    if (!payload?.content) throw new Error(`${path}@${ref}: GitHub API response missing content`);
    return {code:decodeBase64Utf8(payload.content),sha:payload.sha||null};
  }

  async function fetchCore() {
    try {
      const response = await fetch(`${CORE_RAW}?t=${Date.now()}`, {cache:"no-store",credentials:"omit"});
      if (!response.ok) throw new Error(`core raw HTTP ${response.status}`);
      return {code:await response.text(),source:"raw"};
    } catch (error) {
      console.warn("[PoE2TC Remote Bootstrap] Core raw failed; using API fallback", error);
      const file = await fetchApiFile(CORE_PATH, CORE_SHA);
      return {code:file.code,source:"api-fallback"};
    }
  }

  function stripHeader(code) { return String(code).replace(/^\/\/ ==UserScript==[\s\S]*?^\/\/ ==\/UserScript==\s*/m, ""); }

  async function loadModule(path, required) {
    try {
      const file = await fetchApiFile(path, "main");
      (0,eval)(`${stripHeader(file.code)}\n//# sourceURL=poe2tc-${path.split('/').pop()}`);
      return {ok:true,path,sha:file.sha||null};
    } catch (error) {
      console.error(`[PoE2TC Remote Bootstrap] ${required?"Critical":"Optional"} module failed: ${path}`, error);
      if (required) throw error;
      return {ok:false,path,error:String(error?.message||error)};
    }
  }

  async function boot() {
    if (window.__POE2TC_REMOTE_BOOTSTRAP_RUNNING) return;
    window.__POE2TC_REMOTE_BOOTSTRAP_RUNNING = true;
    try {
      const coreFile = await fetchCore();
      (0,eval)(`${stripHeader(coreFile.code)}\n//# sourceURL=poe2tc-core-v0.5.1.js`);
      const loaded=[],optionalErrors=[];
      for (const path of CRITICAL_MODULES) { const result=await loadModule(path,true); loaded.push(`${path.split('/').pop()}@${result.sha?result.sha.slice(0,7):"unknown"}`); }
      for (const path of OPTIONAL_MODULES) { const result=await loadModule(path,false); if(result.ok) loaded.push(`${path.split('/').pop()}@${result.sha?result.sha.slice(0,7):"unknown"}`); else optionalErrors.push({path:result.path,error:result.error}); }
      window.__POE2TC_REMOTE_INFO={version:VERSION,coreSource:coreFile.source,loaded,optionalErrors};

      const REQUIRED_WRAPPER_VERSION = "run-wrapper-3.1";
      const verifyWrapper = (tries=0) => {
        const button = document.querySelector("#ptc-run");
        if (!button) {
          if (tries < 40) return setTimeout(() => verifyWrapper(tries+1), 150);
          throw new Error("run wrapper verification failed: #ptc-run not found");
        }
        const active = button.dataset.runWrapper || "none";
        window.__POE2TC_REMOTE_INFO.activeRunWrapper = active;
        if (active !== REQUIRED_WRAPPER_VERSION) {
          const message = `STALE WRAPPER: expected ${REQUIRED_WRAPPER_VERSION}, active ${active}. Close this Trade tab and reopen it.`;
          const el=document.querySelector("#ptc-status");
          if(el) el.textContent=message;
          console.error("[PoE2TC Remote Bootstrap]",message);
          button.disabled=true;
          button.title=message;
          return;
        }
        button.disabled=false;
        button.title="";
        const el=document.querySelector("#ptc-status");
        if(el) el.textContent=optionalErrors.length
          ? `Remote ${VERSION} · ${active} · optional UI degraded`
          : `Remote ${VERSION} · ${active} · ready`;
      };

      console.log(`[PoE2TC Remote Bootstrap] ${VERSION} loaded: ${loaded.join(", ")}`);
      verifyWrapper();
    } catch(error) {
      console.error("[PoE2TC Remote Bootstrap] Critical boot failed:",error);
      const box=document.createElement("div"); box.textContent=`PoE2 Trade Copilot critical startup failed: ${error.message}`;
      Object.assign(box.style,{position:"fixed",left:"10px",right:"10px",bottom:"10px",zIndex:"2147483647",padding:"10px",borderRadius:"8px",background:"#611",color:"white",font:"12px -apple-system,BlinkMacSystemFont,sans-serif"}); document.body?.appendChild(box); window.__POE2TC_REMOTE_BOOTSTRAP_RUNNING=false;
    }
  }

  if(document.body) boot(); else window.addEventListener("DOMContentLoaded",boot,{once:true});
})();
