/* JV GBA quest log — the SoulGold play plan (Totodile route, start → 8th gym) as quests that tick
   themselves off by reading the game's progress from memory (flags, Pokédex, party, map). */
(() => {
  "use strict";
  // SoulGold TH v1.1.4 (pokeemerald-expansion): offsets inside SaveBlock1, found by diffing save states
  const SB1PTR = 0x030040C4, SB2PTR = 0x030040C0;
  const FLAGS = 0x1898, DEX_OWNED = 0x3279;
  const SYSTEM_FLAGS = 0x500 + 1164, TRAINER_FLAG = id => 0x500 + id;
  const BADGE = n => SYSTEM_FLAGS + 6 + n;          // FLAG_BADGE01_GET = SYSTEM_FLAGS + 7

  // conditions: own = caught (Pokédex), lv = a Pokémon of that line in the party at this level,
  // team = whole party at this level, badge, beat = trainer defeated, map = reached that map, manual = tick yourself
  const Q = [
    { p: 1, t: "รับ Totodile จาก Elm", h: "เลือกลูกบอล Totodile ในกล่องที่แล็บ (อยากได้ Shiny ใช้บอทโหมด Shiny ตัวเริ่มต้นก่อนเปิดกล่อง)", c: { own: [158] } },
    { p: 1, t: "ฝึก Totodile ถึง Lv.6", h: "Route 29 — Lv.6 ได้ Water Gun, Lv.9 ได้ Bite", c: { lv: [[158, 159, 160], 6] } },
    { p: 1, t: "ชนะ Silver ที่ Cherrygrove", h: "เขาใช้ Chikorita: Leer แล้ว Scratch (ท่าน้ำโดนครึ่งเดียว)", c: { beat: 251 } },
    { p: 1, t: "จับ Phanpy", h: "Route 46 (Lv.2–4) ทางเหนือ Route 29", c: { own: [231] } },
    { p: 1, t: "จับ Growlithe", h: "Route 46 (Lv.2–4) หรือ Route 36 กลางวัน หาตัวที่มี Intimidate", c: { own: [58] } },
    { p: 1, t: "จับ Ralts", h: "Route 30 (Lv.3–5) อยากได้ Gardevoir เลือกตัวเมีย", c: { own: [280] } },
    { p: 1, t: "จับ Larvitar", h: "Dark Cave ฝั่งใต้ (Lv.3–6) ออกน้อย ใช้ DexNav ช่วย", c: { own: [246] } },
    { p: 1, t: "จับ Shinx (สำรองไว้สู้ Falkner)", h: "Route 31 (Lv.4–6) ปล่อยได้เมื่อได้ Mareep", c: { own: [403] }, opt: true },
    { p: 1, t: "ไปถึง Violet City", h: "รับ Exp. Share ก่อนเข้าเมือง และเปิดไว้ตลอดเกม", c: { map: "VioletCity" } },
    { p: 1, t: "ชนะ Falkner — เหรียญที่ 1", h: "Pidgey/Pidgeotto: Shinx หรือ Larvitar · Gligar: Water Gun ของ Totodile", c: { badge: 1 } },

    { p: 2, t: "จับ Mareep", h: "Route 32 (Lv.7–12)", c: { own: [179] } },
    { p: 2, t: "Totodile → Croconaw", h: "Lv.18 — ได้ Ice Fang ที่ 21 และ Aqua Jet ที่ 24", c: { own: [159] } },
    { p: 2, t: "Ralts → Kirlia", h: "Lv.20", c: { own: [281] } },
    { p: 2, t: "Mareep → Flaaffy", h: "Lv.15", c: { own: [180] } },
    { p: 2, t: "ชนะ Proton ที่ Slowpoke Well", h: "Nosepass/Houndour: ท่าน้ำ · Porygon: Larvitar", c: { beat: 862 } },
    { p: 2, t: "ชนะ Bugsy — เหรียญที่ 2", h: "Scyther: ท่าหินของ Larvitar หรือไฟของ Growlithe · Whirlipede: Kirlia", c: { badge: 2 } },
    { p: 2, t: "ชนะ Silver ที่ Azalea", h: "Bayleef: Growlithe (ห้ามส่ง Croconaw) · Pawniard: ไฟ/ดิน · Haunter: Bite", c: { beat: 252 } },
    { p: 2, t: "ไปถึง Goldenrod City", h: "รับ Mach Bike และ Coin Case", c: { map: "GoldenrodCity" } },
    { p: 2, t: "Phanpy → Donphan", h: "Lv.25 แล้วเปิด Move Relearner ทันที", c: { own: [232] } },
    { p: 2, t: "Growlithe → Arcanine", h: "Fire Stone: Game Corner 2,000 เหรียญ หรือที่ 2 การแข่งจับแมลง", c: { own: [59] } },
    { p: 2, t: "ชนะ Whitney — เหรียญที่ 3", h: "ส่ง Growlithe/Arcanine (Intimidate) ก่อน เจอ Rollout สลับเป็น Donphan", c: { badge: 3 } },

    { p: 3, t: "Croconaw → Feraligatr", h: "Lv.30 — ได้ Crunch ที่ 32 ทันยิม Morty", c: { own: [160] } },
    { p: 3, t: "เปลี่ยน Ability เป็น Sheer Force", h: "Ability Patch 20 BP ที่ Battle Factory (Route 37) — ติ๊กเองเมื่อทำแล้ว", c: { manual: 1 }, opt: true },
    { p: 3, t: "Kirlia → Gardevoir", h: "Lv.30", c: { own: [282] } },
    { p: 3, t: "Larvitar → Pupitar", h: "Lv.30", c: { own: [247] } },
    { p: 3, t: "Flaaffy → Ampharos", h: "Lv.30", c: { own: [181] } },
    { p: 3, t: "ชนะ Silver ที่ Burned Tower", h: "Floatzel: Ampharos · Lampent: Feraligatr · Bayleef: Arcanine", c: { beat: 253 } },
    { p: 3, t: "ทั้งทีมถึง Lv.31", h: "ฝึกก่อนเข้ายิม (เพดาน 34)", c: { team: 31 } },
    { p: 3, t: "ชนะ Morty — เหรียญที่ 4", h: "Crunch ของ Feraligatr แรง 2 เท่ากับผีทุกตัว ห้ามใช้ท่าธรรมดา/ต่อสู้", c: { badge: 4 } },

    { p: 4, t: "ชนะ Eusine ที่ Cianwood", h: "Golisopod: Ampharos · Wobbuffet: Crunch · Magnezone: Donphan", c: { beat: 560 } },
    { p: 4, t: "ชนะ Chuck — เหรียญที่ 5", h: "Gardevoir เป็นตัวหลัก · Poliwrath: Ampharos", c: { badge: 5 } },
    { p: 4, t: "ชนะ Jasmine — เหรียญที่ 6", h: "Scizor/Skarmory/Tinkaton: Arcanine · Magneton: Donphan · Steelix: Feraligatr", c: { badge: 6 } },
    { p: 4, t: "ชนะ Pryce — เหรียญที่ 7", h: "เริ่มด้วย Arcanine · Mamoswine: Feraligatr · ห้าม Extreme Speed ใส่ Froslass", c: { badge: 7 } },

    { p: 5, t: "ทั้งทีมถึง Lv.54", h: "ก่อนเข้าหอวิทยุ (เพดาน 55/58)", c: { team: 54 } },
    { p: 5, t: "ชนะ Silver ที่ Goldenrod Underground", h: "Meganium: Arcanine · Chandelure: Feraligatr · Floatzel: Ampharos", c: { beat: 552 } },
    { p: 5, t: "Pupitar → Tyranitar", h: "Lv.55 พอดีก่อน Clair", c: { own: [248] } },
    { p: 5, t: "ชนะ Clair — เหรียญที่ 8", h: "Dragonite/Altaria: Ice Fang 4 เท่า · Kingdra/Hydrapple: แฟรี่ · Gyarados: Ampharos", c: { badge: 8 } },
  ];
  const PHASE = { 1: "ช่วงที่ 1: เริ่มเกม → Falkner", 2: "ช่วงที่ 2: Proton → Bugsy → Whitney", 3: "ช่วงที่ 3: Burned Tower → Morty", 4: "ช่วงที่ 4: Chuck → Jasmine → Pryce", 5: "ช่วงที่ 5: หอวิทยุ → Clair" };

  const B = () => window.JVBot && window.JVBot.api;
  let done = {}, key = null, open = false, timer = null, el = {};
  const load = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const save = () => { try { if (key) localStorage.setItem(key, JSON.stringify(done)); } catch (e) {} };

  function check() {
    const a = B(); if (!a || !a.ready()) return null;
    a.snap();
    const sb1 = a.u32(SB1PTR), sb2 = a.u32(SB2PTR);
    if (sb1 < 0x02000000 || sb1 >= 0x02040000) return null;
    const ot = sb2 >= 0x02000000 && sb2 < 0x02040000 ? a.u32(sb2 + 10) : 0;
    if (!ot) return null;                                   // title screen / no save loaded yet
    const k = "jv-quests:" + ot.toString(16);
    if (k !== key) { key = k; done = load(k); }
    const flag = f => !!(a.u8(sb1 + FLAGS + (f >> 3)) & (1 << (f & 7)));
    const owned = n => !!(a.u8(sb1 + DEX_OWNED + ((n - 1) >> 3)) & (1 << ((n - 1) & 7)));
    const party = a.party().filter(m => !m.egg);
    const w = a.where(), maps = a.maps(), idx = a.mapIdx();
    const here = w && maps && idx ? (maps[idx[w.g * 256 + w.m]] || {}).n : null;
    const met = c =>
      c.own ? c.own.some(owned) :
      c.lv ? party.some(m => c.lv[0].includes(m.species) && m.level >= c.lv[1]) :
      c.team ? party.length >= 6 && party.every(m => m.level >= c.team) :
      c.badge ? flag(BADGE(c.badge)) :
      c.beat ? flag(TRAINER_FLAG(c.beat)) :
      c.map ? here === c.map :
      false;
    const fresh = [];
    Q.forEach((q, i) => { if (!done[i] && !q.c.manual && met(q.c)) { done[i] = Date.now(); fresh.push(i); } });
    if (fresh.length) { save(); fresh.forEach(i => toast(i)); }
    return true;
  }
  const current = () => Q.findIndex((q, i) => !done[i] && !q.opt);

  function toast(i) {
    const n = current();
    const m = document.getElementById("questToast");
    m.innerHTML = `<b>✅ เควสสำเร็จ:</b> ${esc(Q[i].t)}${n >= 0 ? `<br><span>ต่อไป: ${esc(Q[n].t)}</span>` : "<br><span>🎉 ครบทุกเควสถึงยิม 8 แล้ว!</span>"}`;
    m.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { m.hidden = true; }, 5000);
    render();
  }
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  function render() {
    const total = Q.filter(q => !q.opt).length, ok = Q.filter((q, i) => !q.opt && done[i]).length;
    el.pill.textContent = `📜 ${ok}/${total}`;
    if (!open) return;
    const cur = current();
    let html = `<h4>เควส: แผนสาย Totodile <button class="x" id="questX">✕</button></h4>
      <div class="qbar"><i style="width:${Math.round(ok * 100 / total)}%"></i></div>
      <div class="qnote">ติ๊กเองอัตโนมัติจากข้อมูลในเกม (เหรียญยิม, Pokédex, ทีม, แผนที่) แตะเควสเพื่อดูวิธีทำ</div>`;
    let ph = 0;
    Q.forEach((q, i) => {
      if (q.p !== ph) { ph = q.p; html += `<div class="qph">${esc(PHASE[ph])}</div>`; }
      const st = done[i] ? "ok" : i === cur ? "cur show" : "";
      html += `<div class="q ${st}" data-i="${i}"><span class="qc">${done[i] ? "✓" : i === cur ? "▶" : ""}</span>
        <div><div class="qt">${esc(q.t)}${q.opt ? ' <em>ทางเลือก</em>' : ""}</div>
        <div class="qh">${esc(q.h)}${q.c.manual ? `<br><button class="qm" data-m="${i}">${done[i] ? "ยกเลิกติ๊ก" : "ติ๊กว่าทำแล้ว"}</button>` : ""}</div></div></div>`;
    });
    el.panel.innerHTML = html;
    document.getElementById("questX").onclick = () => { open = false; el.panel.hidden = true; };
    const c = el.panel.querySelector(".q.cur");
    if (c && !render.scrolled) { c.scrollIntoView({ block: "center" }); render.scrolled = true; }
  }

  const css = `
  #questPill{position:absolute;top:calc(env(safe-area-inset-top) + 8px);left:50%;transform:translateX(-50%);z-index:100001;background:#0008;color:#fff;border-radius:20px;
    padding:7px 14px;font-size:13px;backdrop-filter:blur(4px);border:0;font-family:inherit}
  #questPanel{position:absolute;left:0;right:0;bottom:0;z-index:100002;background:#1d1a2b;color:#ece8f6;border-radius:18px 18px 0 0;
    padding:16px 16px calc(env(safe-area-inset-bottom) + 16px);max-height:80vh;overflow:auto;font-size:14px;box-shadow:0 -8px 30px #0008}
  #questPanel[hidden],#questToast[hidden]{display:none}
  #questPanel h4{margin:0 0 10px;font-size:17px;display:flex;justify-content:space-between;align-items:center}
  #questPanel .x{background:none;border:0;color:#9b94b3;font-size:22px;padding:0 4px}
  #questPanel .qbar{height:8px;border-radius:4px;background:#2b2740;overflow:hidden;margin-bottom:8px}
  #questPanel .qbar i{display:block;height:100%;background:#5fd3b5}
  #questPanel .qnote{color:#9b94b3;font-size:12px;margin-bottom:6px}
  #questPanel .qph{margin:16px 0 6px;font-weight:700;color:#c9b8ff;font-size:14px}
  #questPanel .q{display:flex;gap:10px;padding:9px 10px;border-radius:12px;margin:4px 0;background:#24203a}
  #questPanel .q.ok{opacity:.55}
  #questPanel .q.ok .qt{text-decoration:line-through}
  #questPanel .q.cur{background:#3a2f6b;outline:2px solid #8c7cf0}
  #questPanel .qc{width:18px;flex:none;color:#5fd3b5;font-weight:700}
  #questPanel .q.cur .qc{color:#ffd166}
  #questPanel .qt{font-weight:600}
  #questPanel .qt em{font-style:normal;font-size:11px;color:#9b94b3;border:1px solid #4a4466;border-radius:8px;padding:0 6px;margin-left:4px}
  #questPanel .qh{display:none;color:#b9b2d0;font-size:13px;margin-top:4px;line-height:1.5}
  #questPanel .q.show .qh{display:block}
  #questPanel .qm{margin-top:6px;padding:6px 12px;border-radius:10px;border:0;background:#8c7cf0;color:#fff;font:inherit;font-size:13px}
  #questToast{position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 52px);z-index:100003;background:#1d1a2bf0;color:#ece8f6;
    border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.5;box-shadow:0 6px 24px #0009;border-left:4px solid #5fd3b5}
  #questToast span{color:#b9b2d0;font-size:13px}`;

  function mount() {
    if (document.getElementById("questPill")) return;
    const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
    document.getElementById("player").insertAdjacentHTML("beforeend",
      `<button id="questPill">📜 เควส</button><div id="questToast" hidden></div><div id="questPanel" hidden></div>`);
    el = { pill: document.getElementById("questPill"), panel: document.getElementById("questPanel") };
    el.pill.onclick = () => { open = !open; el.panel.hidden = !open; render.scrolled = false; if (open) { try { check(); } catch (e) {} render(); } };
    el.panel.onclick = e => {
      const m = e.target.closest && e.target.closest(".qm");
      if (m) { const i = +m.dataset.m; if (done[i]) delete done[i]; else done[i] = Date.now(); save(); render(); return; }
      const q = e.target.closest && e.target.closest(".q");
      if (q) q.classList.toggle("show");
    };
    document.getElementById("questToast").onclick = e => { e.currentTarget.hidden = true; };
  }

  window.JVQuests = {
    init() {
      mount();
      const a = B(); if (a) a.loadMaps().catch(() => {});
      clearInterval(timer);
      timer = setInterval(() => { try { if (check()) render(); } catch (e) {} }, 4000);
    },
    stop() { clearInterval(timer); },
    _debug: { check, get done() { return done; }, Q },
  };
})();
