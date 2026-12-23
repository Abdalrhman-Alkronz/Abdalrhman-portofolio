// Generates the static pages from data.js and workflows-data.js. No dependencies.
// Usage: node build.js
const fs = require("fs");
const load = (file, name) => new Function(fs.readFileSync(file, "utf8") + `;return ${name};`)();
const data = load("data.js", "portfolioData");
const wf = load("workflows-data.js", "workflowsData");

const SITE = "https://www.abdalrhmanalkronz.tech";
const CHAT_API = "https://abdalrhman-portofolio.vercel.app/api/chat";
const me = data.personal;
const byId = id => data.projects.find(p => p.id === id);
const real = url => url && !/your-profile|your-username|your-id/i.test(url);

const wa = text => `https://wa.me/201040670522?text=${encodeURIComponent(text)}`;
const WA = wa("Hello Abdalrhman, I saw your portfolio and would like to discuss a project.");
const WA_AR = wa("مساء الخير يا عبدالرحمن، عايز أعرف أكتر عن Doki Bot لعيادتي.");
const MAIL = `mailto:${me.email}?subject=${encodeURIComponent("Project inquiry")}`;
const ext = 'target="_blank" rel="noopener"';

function page({ path, lang = "en", title, description, body, jsonld, chat }) {
  const depth = path.split("/").length - 1;
  const r = "../".repeat(depth);
  const ar = lang === "ar";
  const url = `${SITE}/${path.replace(/index\.html$/, "")}`;
  const home = r + "index.html";
  const nav = ar
    ? [[`#how`, "بيشتغل إزاي"], [`#features`, "المميزات"], [`#privacy`, "بيانات المرضى"], [home, "English"]]
    : [[`${home}#healthcare`, "Healthcare"], [`${home}#projects`, "Projects"], [`${home}#about`, "About"], [`${r}workflows.html`, "Workflows"], [`${home}#contact`, "Contact"]];
  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${ar ? "rtl" : "ltr"}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta property="og:locale" content="${ar ? "ar_EG" : "en_US"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f8fafc">
<script>document.documentElement.classList.add("js")</script>
<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${ar ? "IBM+Plex+Sans+Arabic:wght@400;500;700" : "Inter:wght@400;500;600;700;800"}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}styles.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">${ar ? "انتقل للمحتوى" : "Skip to content"}</a>
<header class="site-header">
  <nav class="navbar" aria-label="${ar ? "القائمة الرئيسية" : "Main"}">
    <a class="brand" href="${home}"><img src="${r}assets/portrait-96.webp" width="34" height="34" alt=""><span>${ar ? "عبدالرحمن محمد" : "Abdalrhman Mohammed"}</span></a>
    <button class="menu-toggle" id="menuToggle" type="button" aria-label="${ar ? "القائمة" : "Menu"}" aria-expanded="false" aria-controls="navLinks"><span></span><span></span><span></span></button>
    <div class="nav-links" id="navLinks">
      ${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join("\n      ")}
      <a class="nav-cta" href="${ar ? WA_AR : WA}" ${ext}>${ar ? "كلمني واتساب" : "WhatsApp me"}</a>
    </div>
  </nav>
</header>
<main id="main">
${body(r)}
</main>
<footer class="footer container">
  <span>© <span id="year">2026</span> ${ar ? "عبدالرحمن محمد" : "Abdalrhman Mohammed"}</span>
  <div class="socials">
    <a href="${ar ? WA_AR : WA}" ${ext}>WhatsApp</a>
    <a href="${MAIL}">Email</a>
    ${[["LinkedIn", me.linkedin], ["GitHub", me.github]].filter(([, u]) => real(u)).map(([l, u]) => `<a href="${u}" ${ext}>${l}</a>`).join("")}
  </div>
</footer>
<script src="${r}site.js" defer></script>
${chat ? `<script type="module" src="${r}ai-chat-widget.js"></script>
<abdalrhman-ai-chat api="${CHAT_API}" avatar="${r}assets/portrait-96.webp"></abdalrhman-ai-chat>` : ""}
</body>
</html>
`;
  if (depth) fs.mkdirSync(path.split("/").slice(0, -1).join("/"), { recursive: true });
  fs.writeFileSync(path, html);
}

const tags = list => `<ul class="tags">${list.map(t => `<li>${t}</li>`).join("")}</ul>`;
const bullets = list => `<ul>${list.map(t => `<li>${t}</li>`).join("")}</ul>`;
const pipeline = (items, label) => `<ol class="pipeline" aria-label="${label}">${items.map(i => `<li>${i}</li>`).join("")}</ol>`;
const picture = (p, r, eager) => p.image ? `<figure class="media"><img src="${r}assets/${p.image}-640.webp" srcset="${r}assets/${p.image}-640.webp 640w, ${r}assets/${p.image}-1280.webp 1280w" sizes="(max-width: 880px) 92vw, 600px" width="1280" height="${p.image === "cv-screening" ? 714 : 800}" alt="Concept illustration for ${p.title}" ${eager ? "" : 'loading="lazy"'}><figcaption>Concept illustration, not a product screenshot.</figcaption></figure>` : "";
// The video block appears only when the file really exists.
const video = (p, r) => p.video && fs.existsSync(p.video) ? `<video class="demo" controls preload="metadata" playsinline src="${r}${p.video}"></video>` : "";

const contact = () => `
<section class="section container" id="contact">
  <div class="contact-card">
    <div>
      <h2>Tell me about the process that eats your time</h2>
      <p>Send a few lines about what happens today and where it gets stuck.</p>
      <dl class="contact-list">
        <dt>WhatsApp</dt><dd><a href="${WA}" ${ext}>${me.phone}</a></dd>
        <dt>Email</dt><dd><a href="${MAIL}">${me.email}</a></dd>
      </dl>
    </div>
    <a class="button button-primary" href="${WA}" ${ext}>Start on WhatsApp</a>
  </div>
</section>`;

// ---------- Home ----------
const doki = byId("doki-bot");
const card = (p, r) => `
<article class="card">
  <p class="status">${p.status}</p>
  <h3>${p.title}</h3>
  ${picture(p, r)}
  <dl><dt>Problem</dt><dd>${p.problem}</dd><dt>Solution</dt><dd>${p.solution}</dd></dl>
  ${tags(p.tech)}
  <a class="card-link" href="${r}projects/${p.id}.html">Read the ${p.title} details</a>
</article>`;

page({
  path: "index.html",
  chat: true,
  title: "Abdalrhman Mohammed | AI Automation &amp; Agentic AI Developer",
  description: "I build n8n workflows, AI agents and RAG systems for real business operations, with a specialization in healthcare automation.",
  jsonld: {
    "@context": "https://schema.org", "@type": "Person", name: "Abdalrhman Mohammed Alkronez",
    url: SITE + "/", image: SITE + "/assets/portrait-960.webp", jobTitle: "AI Automation & Agentic AI Developer",
    email: "mailto:" + me.email, knowsAbout: ["n8n", "AI agents", "Retrieval-augmented generation", "Healthcare automation"]
  },
  body: r => `
<section class="hero container">
  <div>
    <p class="status">Open to freelance projects</p>
    <h1>AI automation and agentic systems for real business operations</h1>
    <p class="lead">I build custom n8n workflows, AI agents and RAG assistants that take repetitive work off a team. My specialization is healthcare automation, informed by my work as a critical care nurse.</p>
    <div class="actions">
      <a class="button button-primary" href="${WA}" ${ext}>Discuss your workflow</a>
      <a class="button button-secondary" href="#projects">See the projects</a>
    </div>
  </div>
  <img class="portrait" src="${r}assets/portrait-960.webp" srcset="${r}assets/portrait-480.webp 480w, ${r}assets/portrait-960.webp 960w" sizes="(max-width: 880px) 80vw, 420px" width="960" height="960" alt="Portrait of Abdalrhman Mohammed" fetchpriority="high">
</section>

<section class="section container" id="healthcare">
  <div class="feature">
    <div>
      <p class="status">${doki.status}, not yet deployed at a clinic</p>
      <h2>Healthcare automation: Doki Bot</h2>
      <p>${doki.description}</p>
      <h3>What it is designed to reduce</h3>
      ${bullets(["Repeated patient questions on WhatsApp", "Manual appointment coordination", "Availability and price inquiries", "Administrative follow-up for reception"])}
      <div class="actions">
        <a class="button button-primary" href="${r}healthcare/" lang="ar">صفحة العيادات بالعربي</a>
        <a class="button button-secondary" href="${r}projects/doki-bot.html">Read how it is built</a>
      </div>
    </div>
    <div>${video(doki, r) || pipeline(doki.scope.architecture, "Doki Bot architecture")}</div>
  </div>
</section>

<section class="section container" id="projects">
  <h2>Projects</h2>
  <p class="intro">Self-built demos and prototypes. None of them are presented as client results.</p>
  <div class="grid">${data.projects.filter(p => p.id !== "doki-bot").map(p => card(p, r)).join("")}</div>
  <h3 class="sub">Other projects</h3>
  <div class="grid compact">
    <article class="card"><p class="status">Self-initiated project</p><h3>Competitor analysis crew</h3><p>CrewAI agents that research competitors and produce one consolidated summary.</p></article>
    <article class="card"><p class="status">Self-initiated project</p><h3>Restaurant chatbot</h3><p>Answers menu and customer questions from a knowledge base.</p></article>
  </div>
</section>

<section class="section container" id="process">
  <h2>How I work</h2>
  <ol class="steps">
    <li><h3>Understand the workflow</h3><p>Map the current process, find the bottleneck and define the problem. Sometimes the answer needs no AI.</p></li>
    <li><h3>Design the system</h3><p>Choose the automation logic, integrations and data flow, including what stays with a person.</p></li>
    <li><h3>Build and test</h3><p>Test normal cases, edge cases and failures.</p></li>
    <li><h3>Deploy and maintain</h3><p>Deploy, document and monitor within the agreed scope.</p></li>
  </ol>
</section>

<section class="section container" id="about">
  <h2>About me</h2>
  <div class="prose">
    <p>I am Abdalrhman Mohammed Alkronez, an AI automation and agentic AI developer in Egypt. I also work as a critical care nurse, with ICU and CCU experience.</p>
    <p>That work shows me how handovers, coordination and reliability matter in a medical setting, and I bring that view to the systems I design. It does not make my software clinically validated or certified.</p>
  </div>
</section>

<section class="section container" id="toolkit">
  <h2>Toolkit</h2>
  <div class="grid four">
    ${[["AI and agentic systems", ["LLMs", "AI agents", "CrewAI", "LangChain", "RAG", "Prompt engineering", "Structured outputs"]],
       ["Automation and integrations", ["n8n", "REST APIs", "Webhooks", "Workflow orchestration"]],
       ["Data", ["PostgreSQL", "Supabase", "pgvector", "Pinecone", "Google Sheets"]],
       ["Development", ["Python", "JavaScript", "Git"]]]
      .map(([t, l]) => `<div><h3>${t}</h3>${tags(l)}</div>`).join("")}
  </div>
</section>
${contact()}`
});

// ---------- Project pages ----------
for (const p of data.projects) {
  const s = p.scope;
  const block = (title, inner) => inner ? `<section><h2>${title}</h2>${inner}</section>` : "";
  const para = t => t ? `<p>${t}</p>` : "";
  page({
    path: `projects/${p.id}.html`,
    title: `${p.title} | Abdalrhman Mohammed`,
    description: `${p.tagline}. ${p.status}.`.replace(/"/g, "&quot;"),
    body: r => `
<article class="container case">
  <a class="back" href="${r}index.html#projects">Back to projects</a>
  <p class="status">${p.status}</p>
  <h1>${p.title}</h1>
  <p class="lead">${p.tagline}</p>
  ${video(p, r)}${picture(p, r, true)}
  ${block("Overview", para(p.description))}
  ${block("Problem", para(s.problem))}
  ${block("Objectives", s.objectives && bullets(s.objectives))}
  ${block("System architecture", s.architecture && pipeline(s.architecture, p.title + " architecture"))}
  ${block("Workflow", `<ol>${s.steps.map(x => `<li><strong>${x.title}.</strong> ${x.text}</li>`).join("")}</ol>`)}
  ${block("Implementation", para(s.implementation) || (s.highlights && bullets(s.highlights)))}
  ${block("Technologies", tags(p.tech))}
  ${block("Challenges", s.challenges && bullets(s.challenges))}
  ${block("Testing", para(s.testing || "Test results for this project have not been published."))}
  ${block("Current status", para(p.status + ". Not presented as a client deployment."))}
  ${block("Evidence", para(s.evidence || "No screenshots or recordings are published yet. Ask me for a walkthrough."))}
  ${block("Next improvements", s.next && bullets(s.next))}
  ${s.note ? `<p class="note">${s.note}</p>` : ""}
  <div class="actions"><a class="button button-primary" href="${wa(`Hello Abdalrhman, I would like to discuss your ${p.title} project.`)}" ${ext}>Ask about ${p.title}</a></div>
</article>`
  });
}

// ---------- Arabic clinic page ----------
// PILOT OFFER: fill in once you decide price, duration and scope, then set enabled: true.
const PILOT = { enabled: false, text: "" };
page({
  path: "healthcare/index.html",
  lang: "ar",
  title: "Doki Bot | حجز ومتابعة العيادة على واتساب",
  description: "نموذج تجريبي لمساعد واتساب يساعد العيادة في الحجز والإلغاء وتغيير المواعيد والأسعار والتحويل للاستقبال.",
  body: r => `
<section class="hero container solo">
  <div>
    <p class="status">نسخة تجريبية، لسه متركبتش في عيادة</p>
    <h1>حجز العيادة على واتساب، من غير ما كل رسالة تستنى الاستقبال</h1>
    <p class="lead">Doki Bot بيمشي مع المريض خطوة بخطوة علشان يحجز أو يغيّر ميعاده أو يعرف السعر، ويحوّله للموظف لما يطلب.</p>
    <div class="actions"><a class="button button-primary" href="${WA_AR}" ${ext}>احكيلي عن عيادتك على واتساب</a></div>
  </div>
</section>
<section class="section container">
  <h2>لو ده بيحصل عندكم</h2>
  ${bullets(["نفس الأسئلة عن السعر والمواعيد بتتكرر طول اليوم.", "الاستقبال مشغول بين التليفون والرسايل والمرضى اللي قدامه.", "رسايل بتتأخر أو بتتنسي.", "تنظيم المواعيد وتغييرها بيتعمل بالإيد.", "المتابعة الإدارية بتاخد وقت."])}
  <p class="intro">Doki بيشيل جزء من الشغل ده: الأسئلة والاختيارات المتكررة بتتم من خلال أزرار وقوايم، والموظف يدخل لما الحالة محتاجاه.</p>
</section>
${video(doki, r) ? `<section class="section container"><h2>شوف حجز كامل</h2>${video(doki, r)}</section>` : ""}
<section class="section container" id="how">
  <h2>المريض بيعمل إيه</h2>
  <ol class="steps">
    <li><h3>يبعت رسالة</h3><p>على واتساب، من غير ما ينزّل أي تطبيق.</p></li>
    <li><h3>يختار</h3><p>حجز، إلغاء، تغيير ميعاد، أسعار، أو التحدث مع موظف.</p></li>
    <li><h3>يكمّل الحجز</h3><p>الموعد بيتسجل في جدول العيادة.</p></li>
    <li><h3>أو يتحوّل للاستقبال</h3><p>الموظف بيوصله تنبيه علشان يرد بنفسه.</p></li>
  </ol>
</section>
<section class="section container" id="features">
  <h2>الموجود في النسخة التجريبية</h2>
  ${bullets(["حجز موعد.", "إلغاء الموعد وتغييره.", "عرض الخدمات والأسعار.", "تحويل للموظف مع تنبيه."])}
  <p class="intro">اتجرّب حجز كامل من موبايل على رقم تجريبي. باقي الحالات لسه محتاجة اختبار موثّق قبل التشغيل في عيادة. تذكير المواعيد لسه تحت التطوير.</p>
  <h2>إمتى الإنسان يتدخل</h2>
  <p class="intro">Doki للأمور الإدارية بس. مش بيشخّص، ومش بيدي نصايح طبية، ومش بيقيّم الطوارئ. أي حالة طارئة تتوجه فورًا لأقرب طوارئ أو تتصل بالإسعاف 123.</p>
</section>
<section class="section container" id="privacy">
  <h2>بيانات المرضى</h2>
  <p class="intro">النسخة التجريبية بتستخدم WhatsApp Cloud API من Meta وGoogle Sheets. قبل استخدام بيانات مرضى حقيقيين لازم نتفق على مكان التخزين، ومين يقدر يشوف البيانات، ومدة الاحتفاظ بيها، ونراجع متطلبات قانون حماية البيانات الشخصية رقم 151 لسنة 2020 مع مختص.</p>
</section>
<section class="section container">
  <div class="contact-card">
    <div>
      <h2>${PILOT.enabled ? "عرض التجربة" : "نبدأ بمكالمة"}</h2>
      <p>${PILOT.enabled ? PILOT.text : "نفهم طريقة الحجز عندكم الأول، وبعدها نتفق على المطلوب والتكلفة."}</p>
      <p><a href="${WA_AR}" ${ext} dir="ltr">${me.phone}</a></p>
    </div>
    <a class="button button-primary" href="${WA_AR}" ${ext}>ابعتلي على واتساب</a>
  </div>
</section>`
});

// ---------- Workflows ----------
const node = n => `<li><strong>${n.label}</strong>${n.sub ? `<small>${n.sub}</small>` : ""}</li>`;
page({
  path: "workflows.html",
  title: "n8n workflow blueprints | Abdalrhman Mohammed",
  description: "Sample n8n workflow blueprints: appointment reminders and AI lead qualification.",
  body: () => `
<div class="container case wide">
  <h1>${wf.intro.title}</h1>
  <p class="lead">${wf.intro.text}</p>
  ${wf.workflows.map(w => {
    const branch = w.nodes.find(n => n.branches);
    return `<section id="${w.id}">
    <p class="status">${w.status}</p>
    <h2>${w.title}</h2>
    <p>${w.summary}</p>
    ${tags(w.tools)}
    <ol class="pipeline">${w.nodes.map(node).join("")}</ol>
    ${branch ? `<div class="grid">${branch.branches.map(b => `<div class="card"><h3>If ${b.label.toLowerCase()}</h3><ol class="pipeline vertical">${b.nodes.map(node).join("")}</ol></div>`).join("")}</div>` : ""}
    <h3>What it does</h3>${bullets(w.does)}
    <h3>Design choices</h3>${bullets(w.design)}
  </section>`; }).join("")}
</div>${contact()}`
});

// ---------- robots and sitemap ----------
const urls = ["", "healthcare/", "workflows.html", ...data.projects.map(p => `projects/${p.id}.html`)];
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${urls.length} pages.`);
