import { createWorld } from "./world.js";

const PAGES = [
  { id: "home", label: "Home" }, { id: "about", label: "About Me" }, { id: "interests", label: "My Interests" },
  { id: "ai", label: "My AI Learning" }, { id: "reflection", label: "My Reflection" },
];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $("#main"), chips = $("#chips"), cta = $("#cta");
chips.innerHTML = PAGES.map((p) => `<a href="#/${p.id}" data-id="${p.id}">${p.label}</a>`).join("");

const steps = [
  ["Collect", "Take lots of photos of litter: bottles, wrappers, cans and paper. More varied photos make the helper smarter."],
  ["Label", "Sort every photo into a class, such as plastic, paper or metal. The labels are how the computer learns what is what."],
  ["Train", "Teachable Machine studies the labelled photos and spots patterns, a little like a student revising from flash cards."],
  ["Test", "Hold up new litter the model has never seen. If it guesses wrong, add more photos and train again."],
];
const media = (wall, prop, photo = "") => `<div class="media" data-wall="${wall}" data-prop="${prop}" data-r="18"${photo ? ` data-photo="${photo}"` : ""} role="img" aria-label="A 3D model you can drag to turn"></div>`;
const stage = (wall, prop, inner) => `<section class="stage" data-wall="${wall}" data-r="28"><div class="stage-copy">${inner}</div><div class="stage-prop" data-prop="${prop}" role="img" aria-label="A 3D model you can drag to turn"></div></section>`;
const card = (m, h, p, cls = "") => `<section class="card ${cls}">${m}<div class="body reveal"><h2>${h}</h2>${p}</div></section>`;

const LOGOS = {
  mayor: `<circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="4"/><g fill="currentColor"><rect x="19" y="18" width="6" height="28" rx="3"/><rect x="29" y="14" width="6" height="36" rx="3"/><rect x="39" y="18" width="6" height="28" rx="3"/></g><circle cx="32" cy="32" r="3" fill="var(--bn)"/>`,
  pencil: `<path d="M32 5 56 14v18c0 14-10 23-24 27C18 55 8 46 8 32V14z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M40 20 24 36l-2 8 8-2 16-16z" fill="currentColor"/><path d="M37 23l4 4" stroke="var(--bn)" stroke-width="2.5"/>`,
  swapshelf: `<g fill="currentColor"><rect x="8" y="30" width="9" height="22" rx="2"/><rect x="19" y="24" width="9" height="28" rx="2"/><rect x="30" y="32" width="9" height="20" rx="2"/></g><path d="M6 56h40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M46 14h10m0 0-5-5m5 5-5 5M56 28H46m0 0 5-5m-5 5 5 5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  sketchspace: `<rect x="6" y="6" width="52" height="52" rx="14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M16 42c8-18 14 6 20-10s8-6 12-14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="44" r="4" fill="currentColor"/>`,
  lift: `<rect x="6" y="6" width="52" height="52" rx="14" fill="currentColor"/><path d="M22 42 42 22m0 0H27m15 0v15" fill="none" stroke="var(--bn)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  puppet: `<g stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M32 16v18M32 22 18 30M32 22l14 8M32 34 22 54M32 34l10 20"/></g><g fill="currentColor"><circle cx="32" cy="10" r="6"/></g><g fill="var(--bn)" stroke="currentColor" stroke-width="3"><circle cx="18" cy="30" r="4"/><circle cx="46" cy="30" r="4"/><circle cx="32" cy="34" r="4"/><circle cx="22" cy="54" r="4"/><circle cx="42" cy="54" r="4"/></g>`,
  phantom: `<path d="M12 56V28C12 14 21 6 32 6s20 8 20 22v28l-7-6-6 6-7-6-7 6-6-6z" fill="currentColor"/><circle cx="25" cy="29" r="4.5" fill="var(--bn)"/><circle cx="39" cy="29" r="4.5" fill="var(--bn)"/>`,
  margin: `<rect x="10" y="6" width="44" height="52" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 6v52" stroke="currentColor" stroke-width="4"/><path d="M29 20h18M29 30h18M29 40h12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
  vex: `<rect x="10" y="8" width="8" height="48" rx="4" fill="currentColor"/><path d="M28 16h26M28 32h20M28 48h26" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  neon: `<path d="M8 38a24 24 0 0 1 48 0z" fill="currentColor"/><path d="M14 28h36M10 33h44" stroke="var(--bn)" stroke-width="2.5"/><path d="M4 46h56M10 53h44M18 60h28" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
};
const BUILT = [
  { f: "mayor", n: "Mayor Minigun", d: "3D town shooter", bg: "#0a0a14", fg: "#ffd23f", logo: "MAYOR<br>MINIGUN", cls: "lg-syne", url: "https://mayor-minigun.vercel.app", about: "A 3D shooter set in a town you defend as the mayor. Log in to save progress on your device, or jump in as a guest.", facts: [["Made with", "Godot"], ["Play on", "Browser, Windows and Android"], ["Tip", "Press P to switch the pixel look"]], dl: true },
  { f: "pencil", n: "Pencil Insurance", d: "Stationery cover for students", bg: "#0e1020", fg: "#a99bff", logo: "<i>pencil</i>", cls: "lg-serif", url: "https://pencilinsurance.vercel.app", about: "Insurance for pencils, pens and geometry boxes. Lose it, claim it, get it back. Built with my friend Daksh.", facts: [["Plans", "From \u20b960 a month"], ["Claims", "Up to 5 per cycle"], ["Response", "Within 24 hours"]] },
  { f: "swapshelf", n: "SwapShelf", d: "Second-hand textbooks", bg: "#f1f0ea", fg: "#14213d", logo: "SwapShelf", cls: "lg-syne", url: "https://swapshelf-lac.vercel.app", about: "Parents spend thousands on books that sit unused. SwapShelf lets students buy last year's books from seniors, graded by a four-tier rubric and handed over at a campus booth in week one.", facts: [["Saves", "40 to 60 percent off retail"], ["Grading", "Like New, Lightly Highlighted, Exam Annotated, Verified Gear"], ["Pickup", "Week 1 at school"]] },
  { f: "sketchspace", n: "SketchSpace", d: "Where artists improve", bg: "#1a0b2e", fg: "#f5d0fe", logo: "SKETCH<br>SPACE", cls: "lg-syne", url: "https://sketch-space-self.vercel.app", about: "Every piece keeps its full history, so you can watch your own hand improve month over month. Critique points at the exact stroke.", facts: [["Feed", "No algorithm"], ["Your work", "Export everything, any time"], ["Price", "Free"]] },
  { f: "lift", n: "Lift", d: "Verified ride sharing", bg: "#2563eb", fg: "#ffffff", logo: "&#8599; Lift", cls: "lg-syne", url: "https://joinlift.vercel.app", about: "Lift verifies every person in the car, then plans your metro and last mile as a single trip. Made for Bengaluru and still pre-launch.", facts: [["City", "Bengaluru"], ["Status", "Prototype, not launched"], ["Made for", "Design Hackathon 2026"]] },
  { f: "puppet", n: "Puppet", d: "2D character rigging", bg: "#1c1a17", fg: "#ff6b3d", logo: "PUPPET", cls: "lg-syne", url: "https://puppet-pi.vercel.app", about: "Give your character a body. Import a drawing, clean it up, build a bone rig and animate it, all in the browser.", facts: [["Imports", "PNG, JPEG, WebP"], ["Steps", "Refine, Rig, Animate"], ["Saves", "On your device"]] },
  { f: "phantom", n: "Phantom", d: "Private messaging", bg: "#0b0d12", fg: "#ffffff", logo: "phantom_", cls: "lg-mono", url: "https://project-e2kd7.vercel.app", about: "A private messaging space that disappears into the noise, so you can speak freely. Built on WebRTC.", facts: [["Parts", "Messages, Spaces, People"], ["Theme", "Light and dark"], ["Built with", "WebRTC"]] },
  { f: "margin", n: "Margin", d: "Class 8 revision", bg: "#0d0d0d", fg: "#ffd400", logo: "Margin", cls: "lg-syne", url: "https://margin2026.vercel.app", about: "A revision site for my class: notes, flashcards, practice questions and tests, with an AI helper that can revise a whole syllabus from one prompt.", facts: [["Subjects", "Maths and English"], ["Tools", "Learn, Practice, Flashcards, Tests"], ["Linked to", "Vex"]] },
  { f: "vex", n: "Vex", d: "AI for homework", bg: "#ffd400", fg: "#0d0d0d", logo: "Vex", cls: "lg-mono", url: "https://vex2026.vercel.app", about: "Homework, essays and games that run. Ask anything, pick step-by-step or a quick answer, and it can search the web.", facts: [["Modes", "Steps or Answer"], ["Credits", "A daily allowance"], ["Linked to", "Margin"]] },
  { f: "neon", n: "Neon Survivor", d: "3D cyberpunk roguelite", bg: "#0a0420", fg: "#ff4fd8", logo: "NEON<br>SURVIVOR", cls: "lg-syne", url: "https://neonsurvivor.vercel.app", about: "Survive waves in a neon grid. Your gun fires on its own, so you aim, dodge and pick the right ability at the right time.", facts: [["Move", "WASD and mouse aim"], ["Abilities", "Keys 1 to 9"], ["Dash", "Space"]] },
];
const banner = (b) => `<div class="banner" style="background:${b.bg};color:${b.fg};--bn:${b.bg}"><svg viewBox="0 0 64 64" role="img" aria-label="${b.n} logo">${LOGOS[b.f]}</svg></div>`;
const built = () => `<div class="grid"><section class="card wide built"><div class="body reveal"><h2>Things I <em>built</em></h2><p class="lede">Tap a project to see what it does and how it looks.</p><div class="proj">${BUILT.map((b, i) => `<button class="pcard" data-i="${i}" type="button" aria-label="${b.n}: ${b.d}">${banner(b)}<span class="pmeta"><b>${b.n}</b><span>${b.d}</span></span></button>`).join("")}</div></div></section>
<dialog id="pd" class="pd" aria-labelledby="pdn"><div id="pdc"></div></dialog></div>`;
function projects() {
  const dlg = $("#pd"); if (!dlg) return;
  const open = (i) => {
    const b = BUILT[i];
    $("#pdc").innerHTML = `${banner(b)}<button class="pdx" type="button" aria-label="Close">&times;</button><div class="pdb"><div class="pdt"><h3 id="pdn">${b.n}</h3><p class="pdd">${b.d}</p><p>${b.about}</p><dl>${b.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl><div class="row"><a class="btn pri" href="${b.url}" target="_blank" rel="noopener">Open live site</a>${b.dl && window.mmOk ? `<a class="btn" href="downloads/mayor-minigun.zip" download>Download for Windows</a>` : ""}</div></div><img class="pds" src="photos/${b.f}.jpg" alt="${b.n} screenshot"></div>`;
    dlg.showModal(); $(".pdx", dlg).onclick = () => dlg.close();
  };
  $$(".pcard").forEach((el) => el.addEventListener("click", () => open(+el.dataset.i)));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
}
const MARQ = ["Web apps", "3D models", "Games", "AI ideas", "Design", "Code"];
const marquee = (rev = false, out = false) => { const t = MARQ.map((w) => `<span>${w}</span><i aria-hidden="true"></i>`).join(""); return `<div class="marq${rev ? " rev" : ""}${out ? " out" : ""}" aria-hidden="true"><div class="mt">${t}${t}${t}${t}</div></div>`; };
const marqBlock = () => `<section class="marqs" aria-label="Web apps, 3D models, games, AI ideas, design and code">${marquee()}${marquee(true, true)}</section>`;
const STATS = [[12, "+", "live websites shipped"], [200, "+", "low-poly 3D models built"], [3, "", "platforms Mayor Minigun runs on"], [1, "", "Design Hackathon entry, team 11215"]];
const BADGES = ["Built Pencil Insurance with Daksh", "Shipped a 3D game for Windows, Android and iPhone", "Made a revision site my whole class can use", "Designed Lift, a ride sharing idea for Bengaluru"];
const achievements = () => `<div class="grid"><section class="card wide ach"><div class="body reveal"><h2>My <em>achievements</em></h2><p class="lede">Real things I made, not just plans.</p>
<div class="stats">${STATS.map(([n, x, l]) => `<div class="stat"><b><span class="count" data-to="${n}">0</span>${x}</b><span>${l}</span></div>`).join("")}</div>
<ul class="badges">${BADGES.map((b) => `<li class="wob">${b}</li>`).join("")}</ul></div></section></div>`;
const CYC = ["web apps", "3D worlds", "games", "tools for school"];
const html = {
  home: () => stage("home", "home", `<h1>Welcome to my <em>portfolio!</em></h1>
    <p class="cycler">I make <span class="cyc" id="cyc" aria-hidden="true">web apps</span><span class="sr">web apps, 3D worlds, games and tools for school</span></p>
    <p class="lede">I am Arsh, and this is where I keep what I am learning. On this site you will find who I am, what I love doing, what I have learned about AI, and how this term went.</p>
    <p>I enjoy ICT because it lets me build real things that people can open and use. This term I want to learn how to make my work look as good as it works.</p>
    <p>Please visit my <a href="#/about">About Me</a> page to see my story, or my <a href="#/ai">My AI Learning</a> page to see where AI is going.</p>
    <div class="row"><a class="btn pri" href="#/about">About Me</a><a class="btn" href="#/ai">My AI Learning</a></div>`) + marqBlock() + `<div class="grid">
    ${[["about", "About Me", "book", "My story, my strengths and what I want to do next.", "a"], ["interests", "My Interests", "laptop", "Web apps, 3D models and games I like to make.", "b"], ["ai", "My AI Learning", "globe", "Where AI is helping the planet, health, roads and schools.", "c"], ["reflection", "My Reflection", "rocket", "What I learned, what was hard and what comes next.", "e"]]
      .map(([id, t, pr, d, w]) => `<a class="card link" href="#/${id}">${media(w, pr)}<div class="body reveal"><h2>${t}</h2><p>${d}</p><span class="go-arrow">Open page →</span></div></a>`).join("")}</div>`,

  about: () => stage("about", "book", `<h1>My <em>Story</em></h1>
    <p class="lede">I am Arsh, a student who loves making things on computers. I started by playing games, and then I learned that I could build them. Now I make small websites and games that anyone can open.</p>`) + `<div class="grid three">
    ${card(media("a", "pillars"), "My <em>Strengths</em>", `<ul><li><b>I finish things.</b> I have shipped about twelve live websites, not just ideas.</li><li><b>I think visually.</b> I notice spacing, colour and how something feels to use.</li><li><b>I keep learning.</b> When something breaks I look for why and try again.</li></ul>`)}
    ${card(media("b", "subjects"), "My Favorite <em>Subjects</em>", `<h3>ICT</h3><p>It lets me turn an idea into something people can click, play and use.</p><h3>Maths</h3><p>Patterns and logic show up in everything I code, from game scores to 3D shapes.</p>`)}
    ${card(media("c", "goals"), "My <em>Goals</em>", `<ul><li>Make my work look as good as it works.</li><li>Learn how AI is built so I can use it well and safely.</li></ul><h3>Fun facts</h3><p>I have built over 200 low-poly 3D models, and the models on this site were made in code.</p>`)}</div>` + achievements(),

  interests: () => stage("interests", "home", `<h1>My <em>Interests</em></h1><p class="lede">Three things I love making, and why I keep coming back to them.</p>`) + `<div class="grid three">
    ${card(media("a", "laptop", "photos/code.jpg"), "Building <em>web apps</em>", `<p>I like making sites that really work, with buttons that respond and pages that load fast. Seeing a stranger use something I built is the best part.</p>`)}
    ${card(media("b", "cube", "photos/3d.jpg"), "3D <em>modelling</em>", `<p>I build little worlds out of simple shapes, like the cube and axes you can see. Low-poly keeps models light, so they run in a browser.</p>`)}
    ${card(media("c", "pad", "photos/game.jpg"), "Game <em>design</em>", `<p>I like making small games where one clear idea is fun to replay. Watching someone play my game for the first time teaches me more than any test.</p><div class="row"><a class="btn pri" href="https://mayor-minigun.vercel.app" target="_blank" rel="noopener">Play Mayor Minigun</a><a class="btn" id="dlmm" href="downloads/mayor-minigun.zip" download hidden>Download</a></div>`)}</div>`
  + built(),

  ai: () => stage("ai", "net", `<h1>My AI <em>Learning</em></h1><p class="lede">AI is software that learns patterns from examples instead of following only fixed rules.</p><p>It is already changing how we look after the planet, our health, our roads and our classrooms.</p>`) + `<div class="grid">
    ${card(media("b", "globe"), "Environment", `<p>AI can study satellite pictures to find plastic dumps in places that are hard to reach. That helps clean-up teams know where to go first.</p>`)}
    ${card(media("c", "health"), "Health", `<p>In India, AI tools help screen chest X-rays for signs of disease, so doctors can look at the urgent cases sooner.</p>`)}
    ${card(media("d", "traffic"), "Automation", `<p>AI traffic signals watch how busy each road is and change timings, so fewer people sit waiting at empty junctions.</p>`)}
    ${card(media("a", "edu"), "Education", `<p>India's SWAYAM platform gives free online courses to anyone, and AI can help suggest what to study next.</p>`)}
    <section class="card wide"><div class="body reveal"><h2>AI at a <em>glance</em></h2>
      <table><thead><tr><th>Area</th><th>Example</th><th>What AI does</th></tr></thead><tbody>
      <tr><td>Environment</td><td>Plastic dumps</td><td>Spots them from space</td></tr><tr><td>Health</td><td>Chest X-rays</td><td>Flags urgent cases</td></tr>
      <tr><td>Automation</td><td>Traffic signals</td><td>Adjusts timings</td></tr><tr><td>Education</td><td>SWAYAM</td><td>Suggests courses</td></tr></tbody></table>
      <details><summary>Did you know?</summary><p>The term "artificial intelligence" was first used at a workshop at Dartmouth College in 1956.</p></details></div></section>
    <section class="card wide split" id="idea"><div class="media" data-wall="ai" data-prop="idea" data-r="18" role="img" aria-label="A 3D conveyor with four stages"></div>
      <div class="body"><h2>My AI <em>Idea</em></h2><p>A <b>litter sorter</b>: point a camera at rubbish and it says which bin it belongs in. I would build it with Teachable Machine in four steps.</p>
      <div class="steps" role="tablist" aria-label="Four steps">${steps.map((s, i) => `<button role="tab" aria-label="Step ${i + 1}: ${s[0]}" data-i="${i}"></button>`).join("")}</div>
      <div class="stepbox" aria-live="polite"></div>
      <div class="row" style="margin-top:.6rem"><button class="btn" id="prev">← Back</button><button class="btn pri" id="next">Next →</button></div></div></section></div>`,

  reflection: () => stage("reflection", "star", `<h1>My <em>Reflection</em></h1><p class="lede">A look back at what this term taught me.</p>`) + `<div class="grid three">
    ${card(media("e", "learned"), "What I <em>learned</em>", `<ul><li>AI learns from examples, so good data matters most.</li><li>Clear, simple design makes a site easier to use.</li><li>Explaining an idea to someone else shows me what I really understand.</li></ul>`)}
    ${card(media("a", "wall"), "What was <em>hard</em>", `<p>Fitting a lot of ideas onto one page without it feeling crowded was hard for me. I fixed it by giving each idea its own card and cutting words I did not need.</p><p>I also had to learn to check my facts before I wrote them down.</p>`)}
    ${card(media("b", "rocket"), "What's <em>next</em>", `<ul><li>Build my litter sorter in Teachable Machine and test it for real.</li><li>Add motion to my sites without making them slow.</li></ul><h3>My timeline</h3><ol class="timeline"><li><b>1</b><span>Learn how AI models are trained.</span></li><li><b>2</b><span>Build and test the litter sorter.</span></li><li><b>3</b><span>Share it and improve it from feedback.</span></li></ol>`)}</div>
    <section class="card thanks wide" style="margin-top:14px" data-wall="d" data-r="18"><div class="body reveal"><p class="thankstext">Thank you for visiting my portfolio. I hope you learned something, I did.</p><div class="row"><a class="btn pri" href="#/home">Back to Home</a></div></div></section>`,
};

const world = createWorld();
if (!world) document.body.classList.add("nogl");
let cur = PAGES[0], rio;

function split(h) {
  let i = 0;
  const walk = (n) => [...n.childNodes].forEach((c) => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) f.append(w); else { const o = document.createElement("span"); o.className = "w"; const s = document.createElement("span"); s.style.setProperty("--i", i++); s.textContent = w; o.append(s); f.append(o); } });
      c.replaceWith(f);
    } else walk(c);
  });
  walk(h);
}
function photos() {
  main.querySelectorAll("[data-photo]").forEach((m) => {
    const im = new Image(); im.alt = ""; im.className = "photoimg";
    im.onload = () => { m.dataset.skip = "1"; m.append(im); m.removeAttribute("role"); };
    im.src = m.dataset.photo;
  });
}
function stepper() {
  const box = $("#idea"); if (!box) return;
  const out = $(".stepbox", box), dots = [...box.querySelectorAll(".steps button")], pv = $("#prev"), nx = $("#next"), md = $(".media", box);
  let i = 0;
  const show = (k) => {
    i = Math.max(0, Math.min(3, k));
    out.innerHTML = `<h3>Step ${i + 1}: ${steps[i][0]}</h3><p>${steps[i][1]}</p>`;
    dots.forEach((d, j) => d.setAttribute("aria-current", j === i));
    pv.disabled = i === 0; nx.disabled = i === 3;
    world?.focus(md, i);
  };
  dots.forEach((d) => (d.onclick = () => show(+d.dataset.i)));
  pv.onclick = () => show(i - 1); nx.onclick = () => show(i + 1);
  show(0);
}

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const GL = "!<>-_\\/[]{}=+*^?#";
function scramble(el, to) {
  if (RM.matches) { el.textContent = to; return; }
  const from = el.textContent; const n = Math.max(from.length, to.length); let f = 0;
  clearInterval(el._t);
  el._t = setInterval(() => {
    let out = "";
    for (let i = 0; i < n; i++) { const done = f > i * 1.4 + 6; out += done ? (to[i] || "") : (to[i] === " " ? " " : GL[Math.floor(Math.random() * GL.length)]); }
    el.textContent = out; if (++f > n * 1.4 + 8) { clearInterval(el._t); el.textContent = to; }
  }, 32);
}
let cycT;
function effects() {
  clearInterval(cycT);
  const c = $("#cyc");
  if (c) { let i = 0; cycT = setInterval(() => { if (!document.contains(c)) return clearInterval(cycT); i = (i + 1) % CYC.length; scramble(c, CYC[i]); }, 2600); }
  $$(".wig").forEach((h) => { if (h.dataset.wig) return; h.dataset.wig = 1; h.setAttribute("aria-label", h.textContent); [...h.querySelectorAll(".w>span")].forEach((sp) => { const t = sp.textContent; sp.textContent = ""; sp.setAttribute("aria-hidden", "true"); [...t].forEach((ch, j) => { const l = document.createElement("span"); l.className = "lt"; l.style.setProperty("--j", j); l.textContent = ch; sp.append(l); }); }); });
  const counts = $$(".count");
  if (counts.length) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const to = +e.target.dataset.to; if (RM.matches) return (e.target.textContent = to);
      const t0 = performance.now(), dur = 1400;
      const tick = (t) => { const k = Math.min(1, (t - t0) / dur); e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    counts.forEach((el) => io.observe(el));
  }
}
function route() {
  const id = (location.hash.match(/^#\/(\w+)/) || [])[1];
  cur = PAGES.find((p) => p.id === id) || PAGES[0];
  const idx = PAGES.indexOf(cur), nxt = PAGES[(idx + 1) % PAGES.length];
  main.innerHTML = html[cur.id]();
  main.classList.remove("fade", "go"); void main.offsetWidth; main.classList.add("fade");
  document.body.dataset.page = cur.id;
  chips.querySelectorAll("a").forEach((a) => (a.dataset.id === cur.id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  cta.href = `#/${nxt.id}`; cta.textContent = `Next: ${nxt.label} →`;
  document.title = `${cur.label} | My Learning Portfolio`;
  scrollTo({ top: 0, behavior: "instant" });
  main.querySelectorAll("h1,h2").forEach(split);
  photos(); world?.mount(main); stepper();
  fetch("downloads/mayor-minigun.zip", { method: "HEAD" }).then((r) => { window.mmOk = r.ok; const dl = $("#dlmm"); if (dl && r.ok) dl.hidden = false; }).catch(() => {});
  projects();
  main.querySelectorAll("h2").forEach((h) => h.classList.add("wig"));
  effects();
  requestAnimationFrame(() => main.classList.add("go"));
  rio?.disconnect();
  rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); e.target.closest(".card")?.classList.add("go"); rio.unobserve(e.target); } }), { threshold: 0.15 });
  main.querySelectorAll(".reveal").forEach((r) => rio.observe(r));
  main.focus({ preventScroll: true });
}
addEventListener("hashchange", route);
route();
const tt = $("#totop"); addEventListener("scroll", () => tt.classList.toggle("on", scrollY > 600), { passive: true });
tt.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
const intro = $("#intro"); setTimeout(() => intro.classList.add("go"), 900); setTimeout(() => intro.remove(), 2200);
