import { createWorld } from "./world.js";

const PAGES = [
  { id: "home", label: "Home" }, { id: "about", label: "About Me" }, { id: "interests", label: "My Interests" },
  { id: "ai", label: "My AI Learning" }, { id: "reflection", label: "My Reflection" },
];
const $ = (s, r = document) => r.querySelector(s);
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

const BUILT = [["mayor", "Mayor Minigun", "3D town shooter you can play in the browser"], ["pencil", "Pencil Insurance", "Stationery cover for students"], ["swapshelf", "SwapShelf", "Second-hand textbooks from seniors"], ["sketchspace", "SketchSpace", "Where artists improve together"], ["lift", "Lift", "Verified ride sharing for Indian cities"], ["puppet", "Puppet", "2D character rigging in the browser"], ["phantom", "Phantom", "Private encrypted messaging"], ["margin", "Margin", "Class 8 revision notes, flashcards and tests"], ["vex", "Vex", "AI helper for homework and games"], ["neon", "Neon Survivor", "3D cyberpunk roguelite"]];
const built = () => `<div class="grid"><section class="card wide built"><div class="body reveal"><h2>Things I <em>built</em></h2><p class="lede">A few of my real projects, shipped as working apps.</p><div class="proj">${BUILT.map(([f, n, d]) => `<figure><img src="photos/${f}.jpg" alt="${n} screenshot" loading="lazy"><figcaption><b>${n}</b><span>${d}</span></figcaption></figure>`).join("")}</div></div></section></div>`;
const html = {
  home: () => stage("home", "home", `<h1>Welcome to my <em>portfolio!</em></h1>
    <p class="lede">I am Arsh, and this is where I keep what I am learning. On this site you will find who I am, what I love doing, what I have learned about AI, and how this term went.</p>
    <p>I enjoy ICT because it lets me build real things that people can open and use. This term I want to learn how to make my work look as good as it works.</p>
    <p>Please visit my <a href="#/about">About Me</a> page to see my story, or my <a href="#/ai">My AI Learning</a> page to see where AI is going.</p>
    <div class="row"><a class="btn pri" href="#/about">About Me</a><a class="btn" href="#/ai">My AI Learning</a></div>`) + `<div class="grid">
    ${[["about", "About Me", "book", "My story, my strengths and what I want to do next.", "a"], ["interests", "My Interests", "laptop", "Web apps, 3D models and games I like to make.", "b"], ["ai", "My AI Learning", "globe", "Where AI is helping the planet, health, roads and schools.", "c"], ["reflection", "My Reflection", "rocket", "What I learned, what was hard and what comes next.", "e"]]
      .map(([id, t, pr, d, w]) => `<a class="card link" href="#/${id}">${media(w, pr)}<div class="body reveal"><h2>${t}</h2><p>${d}</p><span class="go-arrow">Open page →</span></div></a>`).join("")}</div>`,

  about: () => stage("about", "book", `<h1>My <em>Story</em></h1>
    <p class="lede">I am Arsh, a student who loves making things on computers. I started by playing games, and then I learned that I could build them. Now I make small websites and games that anyone can open.</p>`) + `<div class="grid three">
    ${card(media("a", "pillars"), "My <em>Strengths</em>", `<ul><li><b>I finish things.</b> I have shipped about twelve live websites, not just ideas.</li><li><b>I think visually.</b> I notice spacing, colour and how something feels to use.</li><li><b>I keep learning.</b> When something breaks I look for why and try again.</li></ul>`)}
    ${card(media("b", "subjects"), "My Favorite <em>Subjects</em>", `<h3>ICT</h3><p>It lets me turn an idea into something people can click, play and use.</p><h3>Maths</h3><p>Patterns and logic show up in everything I code, from game scores to 3D shapes.</p>`)}
    ${card(media("c", "goals"), "My <em>Goals</em>", `<ul><li>Make my work look as good as it works.</li><li>Learn how AI is built so I can use it well and safely.</li></ul><h3>Fun facts</h3><p>I have built over 200 low-poly 3D models, and the models on this site were made in code.</p>`)}</div>`,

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
  const dl = $("#dlmm"); if (dl) fetch(dl.href, { method: "HEAD" }).then((r) => { if (r.ok) dl.hidden = false; }).catch(() => {});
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
