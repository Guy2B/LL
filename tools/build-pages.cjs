// Generates the service landing pages, the course page and the shop legal pages. Run from the site root:
//   node tools/build-pages.cjs
const fs = require("fs");
const { SITE, BUSINESS, esc, head, nav, footer } = require("./site-kit.cjs");
const API = "https://lune-crm.pages.dev";

const bookHref = svc => `index.html?service=${encodeURIComponent(svc)}#booking`;
const priceRow = r => `      <article class="price-row">
        <div>
          ${r.tag ? `<small>${esc(r.tag)}</small>` : ""}
          <strong>${esc(r.name)}</strong>
          <span>${esc(r.text)}${r.min ? ` <em>· ${r.min}</em>` : ""}</span>
        </div>
        <div class="price-side"><b>${/\d/.test(String(r.price)) ? r.price + " €" : r.price}</b>${r.book === false ? "" : `<a class="price-book" href="${bookHref(r.svc || r.name)}" aria-label="Termin anfragen für ${esc(r.name)}">Termin anfragen</a>`}</div>
      </article>`;

function hero(p) {
  return `<header class="lx-hero">
  <div class="lx-crumb"><a href="index.html">Home</a> · ${p.crumb}</div>
  <div class="lx-hero-inner">
    <div>
      <span class="lx-kicker">${p.kicker}</span>
      <h1>${p.h1}</h1>
      <p class="lx-lead">${p.lead}</p>
      <div class="lx-actions">
        <a href="${p.ctaHref || (p.cta ? bookHref(p.cta) : "index.html#booking")}" class="service-btn primary">${p.ctaLabel || "Termin anfragen"} →</a>
        <a href="${p.secondaryHref || "preise.html"}" class="service-btn secondary">${p.secondaryLabel || "Alle Preise ansehen"}</a>
      </div>
      <ul class="lx-trust">${(p.trust || ["Mittelstraße 1, Worms", "Persönliche Beratung", "5,0 ★ auf Google"]).map(t => `<li>${t}</li>`).join("")}</ul>
    </div>
    <figure class="lx-photo">
      <img src="assets/img/${p.heroImg}"${p.heroPos ? ` style="object-position:${p.heroPos}"` : ""} alt="${esc(p.heroAlt || p.photoAlt || p.serviceName)}" width="900" height="1125" fetchpriority="high">
      ${p.heroNote ? `<figcaption><b>${p.heroNote[0]}</b>${p.heroNote[1]}</figcaption>` : ""}
    </figure>
  </div>
</header>`;
}

// landscape 1200 x 630 preview images (assets/img/og/), made for social media
const OG = { "akne-behandlung-worms.html": "og-akne.jpg", "anti-aging-worms.html": "og-anti-aging.jpg", "aquafacial-worms.html": "og-aquafacial.jpg",
  "gesichtsbehandlung-worms.html": "og-gesicht.jpg", "hydro-boost-worms.html": "og-hydro-boost.jpg", "led-therapie-worms.html": "og-led.jpg", "radiofrequenz-worms.html": "og-radiofrequenz.jpg",
  "augenpflege-worms.html": "og-augenpflege.jpg", "manikuere-pedikuere-worms.html": "og-manikuere.jpg", "kosmetik-ausbildung-worms.html": "og-ausbildung.jpg",
  "gutschein-kosmetik-worms.html": "og-gutschein.jpg", "preise.html": "og-preise.jpg", "studio.html": "og-studio.jpg", "inhaberin.html": "og-inhaberin.jpg", "shop.html": "og-shop.jpg" };
function page(p) {
  const url = SITE + p.file;
  const ld = [{ "@type": "Service", "@id": url + "#service", name: p.serviceName, description: p.desc,
      provider: BUSINESS, areaServed: { "@type": "City", name: "Worms" }, serviceType: p.serviceName,
      offers: p.rows.filter(r => typeof r.price === "number").map(r => ({ "@type": "Offer", name: r.name, price: String(r.price), priceCurrency: "EUR" })) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: p.crumb, item: url }] }];
  if (p.faq) ld.push({ "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  const prices = p.groups
    ? p.groups.map(g => `      <h3 class="price-group">${esc(g.title)}</h3>\n${g.rows.map(priceRow).join("\n")}`).join("\n")
    : p.rows.map(priceRow).join("\n");
  return head({ title: p.title, desc: p.desc, path: p.file, ogTitle: p.ogTitle, image: OG[p.file] ? SITE + "assets/img/og/" + OG[p.file] : SITE + "assets/img/" + p.heroImg, ld }) + `
${nav({ active: p.navActive || "" })}

${hero(p)}

<main>
${p.intro ? `  <section class="section-smart">
    <div class="smart-grid${p.photo ? "" : " single-col"}">
      <article class="smart-card">
        <small>${p.intro.eyebrow}</small>
        <h2>${p.intro.h2}</h2>
        ${p.intro.paras.map(t => `<p>${t}</p>`).join("\n        ")}
        ${p.photo ? `<figure class="smart-service-photo">
          <img src="assets/img/${p.photo}" alt="${p.photoAlt}" width="1400" height="1050" loading="lazy" decoding="async" />
          <figcaption>${p.photoCaption}</figcaption>
        </figure>` : ""}
        ${p.intro.highlight ? `<div class="smart-highlight"><strong>Ideal, wenn:</strong> ${p.intro.highlight}</div>` : ""}
      </article>

      <aside class="smart-card">
        <small>Behandlungen &amp; Preise</small>
        <div class="price-list">
${prices}
        </div>
        <p class="mini-note">${p.note || "Nicht sicher? Der kostenlose <a href=\"skin-ai.html\">Lune Skin Check</a> hilft bei der ersten kosmetischen Orientierung."}</p>
      </aside>
    </div>
  </section>` : `  <section class="section-smart">
    <div class="smart-card">
      <div class="price-list">
${prices}
      </div>
      <p class="mini-note">${p.note}</p>
    </div>
  </section>`}
${p.steps ? `
  <section class="section-smart">
    <div class="process-head">
      <h2>${p.stepsTitle}</h2>
      <p>${p.stepsLead}</p>
    </div>
    <div class="process-grid">
${p.steps.map(([h, t], i) => `      <article class="process-card">
        <small>0${i + 1}</small>
        <h3>${h}</h3>
        <p>${t}</p>
      </article>`).join("\n")}
    </div>
  </section>` : ""}
${p.faq ? `
  <section class="section-smart">
    <div class="faq-head">
      <h2>Häufige Fragen</h2>
    </div>
    <div class="faq-grid">
${p.faq.map(([q, a]) => `      <details>
        <summary>${q}</summary>
        <p>${a}</p>
      </details>`).join("\n")}
    </div>
  </section>` : ""}

  <section class="section-smart">
    <div class="cta-box">
      <h2>${p.ctaTitle}</h2>
      <p>${p.ctaText}</p>
      <div class="service-actions">
        <a href="${p.cta ? bookHref(p.cta) : "index.html#booking"}" class="service-btn primary">Termin anfragen →</a>
        <a href="skin-ai.html" class="service-btn secondary">Kostenloser Skin Check</a>
      </div>
      <div class="related-links">${(p.related || []).map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}</div>
    </div>
  </section>
</main>

${footer({})}`;
}

const ADDONS = [
  { tag: "Mondkreis", name: "Lune Glow-Upgrade", svc: "Lune Glow-Upgrade", text: "LED Maske und Radiofrequenz zu Ihrer Gesichtsbehandlung, für Mitglieder im Lune Mondkreis.", min: "20 Min.", price: 35 },
];

const pages = [
  {
    file: "aquafacial-worms.html", heroImg: "lune/hero-aquafacial.webp", heroPos: "center 78%", heroNote: ["90 Minuten", "Hydra Glow Facial · 130 €"],
    title: "Aquafacial in Worms | Hydra Glow Facial – Lune Beauty",
    ogTitle: "Aquafacial in Worms – Hydra Glow Facial bei Lune Beauty",
    desc: "Aquafacial in Worms: Hydra Glow Facial bei Lune Beauty mit Hydradermabrasion, Ausreinigung, Ultraschall und LED. 90 Minuten, 130 €. Mittelstraße 1, 67547 Worms.",
    serviceName: "Aquafacial (Hydra Glow Facial) in Worms", crumb: "Aquafacial Worms",
    kicker: "Aquafacial · Worms", h1: "Aquafacial in Worms – sichtbar klar, frisch und voller Glow.",
    lead: "Das Hydra Glow Facial ist unsere High-Tech-Gesichtsbehandlung: tief reinigend, intensiv durchfeuchtend und zugleich eine echte Auszeit.",
    cta: "Hydra Glow Facial (Aquafacial)", ctaLabel: "Aquafacial anfragen",
    photo: "lune/card-aquafacial.webp", photoAlt: "Aquafacial (Hydra Glow Facial) bei Lune Beauty in Worms", photoCaption: "Hydra Glow Facial · Lune Beauty Worms",
    intro: { eyebrow: "Hydra Glow Facial", h2: "Was ein Aquafacial für Ihre Haut tut.",
      paras: ["Beim Aquafacial – auch Hydrafacial oder Hydradermabrasion genannt – wird die Haut mit Wasser und sanftem Vakuum gereinigt, verfeinert und mit Wirkstoffen versorgt. Abgestorbene Hautschüppchen und Verunreinigungen lösen sich, ohne die Haut zu strapazieren.",
        "Bei Lune Beauty kombinieren wir die Hydradermabrasion mit Ausreinigung, Ultraschall, einem passenden Serum, LED-Licht und einer entspannenden Massage. Das Ergebnis: ein verfeinert wirkendes Hautbild und spürbare Frische – direkt nach der Behandlung."],
      highlight: "Ihre Haut fahl, müde oder großporig wirkt, Sie vor einem besonderen Anlass strahlen möchten oder sich einfach eine wirkungsvolle Auszeit wünschen." },
    rows: [
      { tag: "High-Tech Facial", name: "Hydra Glow Facial (Aquafacial)", svc: "Hydra Glow Facial (Aquafacial)", text: "Hydradermabrasion · Ausreinigung · Ultraschall · Massage · Serum · LED-Therapie", min: "90 Min.", price: 130 },
      { tag: "Feuchtigkeit", name: "Hydro Boost Gesicht", text: "Intensive Feuchtigkeit für glattere, prallere Haut.", min: "75 Min.", price: 89 },
      { tag: "Auszeit", name: "Relax & Glow Behandlung", text: "Luxuspflege · LED-Therapie · entspannende Massage", min: "90 Min.", price: 110 },
      
    ],
    stepsTitle: "So läuft Ihr Aquafacial ab", stepsLead: "90 Minuten, ruhig und präzise – jeder Schritt ist auf Ihre Haut abgestimmt.",
    steps: [["Hautanalyse & Reinigung", "Wir betrachten Ihr Hautbild, besprechen Ihr Ziel und reinigen die Haut gründlich vor."],
      ["Hydradermabrasion & Ultraschall", "Sanftes Peeling mit Wasser und Vakuum, Ausreinigung der Poren und Ultraschall für die Wirkstoff-Aufnahme."],
      ["Serum, LED & Massage", "Ein passendes Serum, LED-Licht und eine entspannende Massage runden das Facial ab – Sie gehen mit Glow."]],
    faq: [
      ["Was ist ein Aquafacial?", "Ein Aquafacial (Hydra Glow Facial) ist eine kosmetische Gesichtsbehandlung, bei der die Haut mit Wasser und sanftem Vakuum gereinigt, gepeelt und anschließend mit Wirkstoffen versorgt wird."],
      ["Für welche Haut ist das Aquafacial geeignet?", "Für fast alle Hauttypen – besonders bei fahler, müder, trockener oder großporiger Haut. Bei sehr empfindlicher Haut empfehlen wir vorab eine kurze Beratung oder unser Sensi Treatment."],
      ["Sieht man danach Rötungen?", "Meist ist die Haut direkt danach frisch und rosig. Leichte Rötungen klingen in der Regel nach kurzer Zeit ab – Sie sind sofort wieder gesellschaftsfähig."],
      ["Wie oft sollte man ein Aquafacial machen?", "Für ein gleichmäßig gepflegtes Hautbild empfehlen wir eine Behandlung alle 4 bis 6 Wochen. Vor besonderen Anlässen idealerweise einige Tage vorher."],
      ["Was kostet ein Aquafacial in Worms?", "Das Hydra Glow Facial (Aquafacial) kostet bei Lune Beauty 130 € für 90 Minuten."],
      ["Ist ein Aquafacial dasselbe wie ein HydraFacial?", "HydraFacial ist der Markenname eines bestimmten Geräteherstellers. Das Aquafacial arbeitet nach demselben Prinzip der Hydradermabrasion: Reinigung, Peeling und Wirkstoffe mit Wasser und sanftem Vakuum. Bei Lune Beauty kombinieren wir es zusätzlich mit Ultraschall, LED-Licht und Massage."],
      ["Kann ich ein Aquafacial verschenken?", "Ja. Mit einem <a href=\"gutschein-kosmetik-worms.html\">Lune Beauty Geschenkgutschein</a> über 30 €, 50 € oder 100 € kann die Beschenkte ihre Behandlung selbst wählen, zum Beispiel ein Hydra Glow Facial."],
    ],
    ctaTitle: "Ihr Aquafacial in Worms anfragen", ctaText: "Lune Beauty · Mittelstraße 1 · 67547 Worms. Senden Sie Ihren Wunschtermin – wir melden uns persönlich zurück.",
    related: [["gesichtsbehandlung-worms.html", "Alle Gesichtsbehandlungen"], ["anti-aging-worms.html", "Anti-Aging"], ["akne-behandlung-worms.html", "Unreine Haut"], ["preise.html", "Preisliste"]],
  },
  {
    file: "anti-aging-worms.html", heroImg: "lune/hero-anti-aging.webp", heroNote: ["Ohne Nadeln", "Lifting · Wirkstoffe · LED"],
    title: "Anti-Aging Behandlung in Worms | Lune Beauty Kosmetikstudio",
    ogTitle: "Anti-Aging Gesichtsbehandlung in Worms – Lune Beauty",
    desc: "Anti-Aging Behandlung in Worms bei Lune Beauty: Lifting-Pflege, Anti-Aging Serum, LED-Therapie und Radiofrequenz für ein sichtbar strafferes Hautbild. Ab 120 €.",
    serviceName: "Anti-Aging Gesichtsbehandlung in Worms", crumb: "Anti-Aging Worms",
    kicker: "Anti-Aging · Worms", h1: "Anti-Aging in Worms – für Spannkraft, die man sieht und fühlt.",
    lead: "Kosmetische Anti-Aging-Pflege mit Lifting, Wirkstoffen und LED-Licht – individuell, ruhig und ohne Nadeln.",
    cta: "Anti-Aging Behandlung", ctaLabel: "Anti-Aging anfragen",
    photo: "lune/card-anti-aging.webp", photoAlt: "Anti-Aging Gesichtsbehandlung bei Lune Beauty in Worms", photoCaption: "Anti-Aging Pflege · Lune Beauty Worms",
    intro: { eyebrow: "Anti-Aging Pflege", h2: "Mehr Spannkraft. Mehr Ausstrahlung.",
      paras: ["Mit den Jahren verliert die Haut an Feuchtigkeit und Elastizität, feine Linien werden sichtbarer. Unsere Anti-Aging Behandlung setzt genau hier an: mit einer Lifting-Massage, hochkonzentriertem Anti-Aging Serum und LED-Therapie.",
        "Für einen zusätzlichen Straffungseffekt lässt sich die Behandlung mit Radiofrequenz ergänzen. Das Ergebnis: ein sichtbar geglättetes, frischeres und revitalisiertes Hautbild – rein kosmetisch und ohne Ausfallzeit."],
      highlight: "Sie erste Fältchen bemerken, Ihre Haut an Spannkraft verliert oder müde wirkt und Sie eine wirksame, aber sanfte Pflege suchen." },
    rows: [
      { tag: "Anti-Aging", name: "Anti-Aging Behandlung", text: "Lifting · Anti-Aging Serum · LED-Therapie · Pflege", min: "90 Min.", price: 120 },
      { tag: "Glow", name: "Hydra Glow Facial (Aquafacial)", svc: "Hydra Glow Facial (Aquafacial)", text: "Verfeinert und durchfeuchtet – ideal als Ergänzung.", min: "90 Min.", price: 130 },
      { tag: "Ganzheitlich", name: "Gesicht + Hals + Dekolleté", text: "Pflege von Gesicht bis Dekolleté mit Ampulle und Maske.", min: "75 Min.", price: 85 },
      
    ],
    stepsTitle: "So läuft Ihre Anti-Aging Behandlung ab", stepsLead: "Wirksam und entspannend zugleich – mit klarer Empfehlung für die Pflege zu Hause.",
    steps: [["Beratung & Hautbild", "Wir besprechen Ihre Wünsche und wählen Wirkstoffe und Add-ons passend zu Ihrer Haut."],
      ["Lifting & Wirkstoffe", "Reinigung, Lifting-Massage und ein hochkonzentriertes Anti-Aging Serum – optional mit Radiofrequenz."],
      ["LED & Pflegeempfehlung", "LED-Licht und Abschlusspflege. Sie erhalten eine Empfehlung für Ihre tägliche Routine."]],
    faq: [
      ["Ab welchem Alter ist eine Anti-Aging Behandlung sinnvoll?", "Sobald Sie es sich wünschen – viele beginnen ab Ende 20 mit vorbeugender Pflege. Entscheidend ist das Hautbild, nicht das Alter."],
      ["Ist die Behandlung mit Nadeln oder Injektionen?", "Nein. Unsere Anti-Aging Behandlung ist rein kosmetisch: Massage, Wirkstoffe, LED-Licht und optional Radiofrequenz – ohne Nadeln und ohne Ausfallzeit."],
      ["Was bringt Radiofrequenz?", "Radiofrequenz erwärmt die tieferen Hautschichten sanft und unterstützt so ein strafferes, festeres Hautgefühl."],
      ["Wie oft sollte ich kommen?", "Für ein sichtbares, anhaltendes Ergebnis empfehlen wir eine Kur von mehreren Behandlungen im Abstand von 3 bis 4 Wochen, danach regelmäßige Pflege."],
    ],
    ctaTitle: "Ihre Anti-Aging Behandlung in Worms anfragen", ctaText: "Lune Beauty · Mittelstraße 1 · 67547 Worms. Wir beraten Sie gerne persönlich zur passenden Pflege.",
    related: [["gesichtsbehandlung-worms.html", "Alle Gesichtsbehandlungen"], ["aquafacial-worms.html", "Aquafacial"], ["preise.html", "Preisliste"]],
  },
  {
    file: "akne-behandlung-worms.html", heroImg: "lune/hero-akne.webp", heroNote: ["70 Minuten", "Aknebehandlung · 89 €"],
    title: "Aknebehandlung in Worms | Unreine Haut – Lune Beauty",
    ogTitle: "Kosmetische Aknebehandlung in Worms – Lune Beauty",
    desc: "Kosmetische Aknebehandlung in Worms: Tiefenreinigung, Fruchtsäure und Ausreinigung bei unreiner Haut. 70 Minuten, 89 € – Lune Beauty, Mittelstraße 1.",
    serviceName: "Kosmetische Aknebehandlung in Worms", crumb: "Aknebehandlung Worms",
    kicker: "Unreine Haut · Worms", h1: "Aknebehandlung in Worms – für ein klareres, ruhigeres Hautbild.",
    lead: "Professionelle kosmetische Pflege bei unreiner Haut, Mitessern und Pickeln – gründlich, schonend und ohne zu bewerten.",
    cta: "Aknebehandlung", ctaLabel: "Aknebehandlung anfragen",
    photo: "lune/card-akne.webp", photoAlt: "Kosmetische Aknebehandlung bei Lune Beauty in Worms", photoCaption: "Pflege bei unreiner Haut · Lune Beauty Worms",
    intro: { eyebrow: "Unreine Haut", h2: "Gründlich klären. Sanft beruhigen.",
      paras: ["Unreine Haut ist kein Makel, sondern braucht die richtige Pflege. In unserer Aknebehandlung reinigen wir die Haut in der Tiefe, lösen Verhornungen mit Fruchtsäure und reinigen Mitesser und Unreinheiten professionell und hygienisch aus.",
        "Eine klärende Maske und eine abgestimmte Pflege beruhigen die Haut im Anschluss. Gemeinsam besprechen wir, welche Pflege zu Hause Ihr Hautbild langfristig unterstützt."],
      highlight: "Sie zu Mitessern, Pickeln oder vergrößerten Poren neigen, Ihre Haut ölig oder unruhig ist – in der Pubertät ebenso wie im Erwachsenenalter." },
    rows: [
      { tag: "Unreine Haut", name: "Aknebehandlung", text: "Tiefenreinigung · Fruchtsäure · Ausreinigung · Maske · Pflege", min: "70 Min.", price: 89 },
      { tag: "Klassisch", name: "Basisbehandlung Gesicht", text: "Reinigung · Peeling · Bedampfen · Ausreinigung · Maske", min: "60 Min.", price: 69 },
      { tag: "Glow", name: "Hydra Glow Facial (Aquafacial)", svc: "Hydra Glow Facial (Aquafacial)", text: "Hydradermabrasion für verfeinerte Poren und Frische.", min: "90 Min.", price: 130 },
      { tag: "Sensible Haut", name: "Sensi Treatment", text: "Sanft und beruhigend für empfindliche, gereizte Haut.", min: "75 Min.", price: 89 },
    ],
    stepsTitle: "So läuft Ihre Aknebehandlung ab", stepsLead: "Hygienisch, gründlich und mit viel Ruhe – damit sich die Haut danach gut anfühlt.",
    steps: [["Hautbild & Reinigung", "Wir betrachten Ihre Haut und reinigen sie gründlich in der Tiefe."],
      ["Fruchtsäure & Ausreinigung", "Fruchtsäure löst Verhornungen, danach reinigen wir Mitesser und Unreinheiten professionell aus."],
      ["Maske & Pflegeplan", "Eine klärende Maske beruhigt. Sie erhalten Tipps für Ihre Pflege zu Hause."]],
    faq: [
      ["Ist die Aknebehandlung eine medizinische Behandlung?", "Nein. Wir bieten eine kosmetische Pflege bei unreiner Haut an. Bei stark entzündlicher Akne empfehlen wir zusätzlich die Abklärung bei einer Hautärztin oder einem Hautarzt – unsere Pflege kann eine ärztliche Therapie gut begleiten."],
      ["Wie oft sollte ich zur Aknebehandlung kommen?", "Zu Beginn sind 3 bis 4 Wochen Abstand ideal – das entspricht etwa dem Erneuerungszyklus der Haut. Danach reichen meist regelmäßige Pflegetermine."],
      ["Ist die Ausreinigung schmerzhaft?", "Die Ausreinigung kann kurz unangenehm sein. Wir arbeiten vorsichtig und machen gerne Pausen – die Haut wird vorher mit Dampf vorbereitet."],
      ["Ist die Behandlung auch für Jugendliche geeignet?", "Ja, die Aknebehandlung ist auch für Jugendliche geeignet. Bei Minderjährigen bitten wir um die Zustimmung eines Elternteils."],
    ],
    ctaTitle: "Ihre Aknebehandlung in Worms anfragen", ctaText: "Lune Beauty · Mittelstraße 1 · 67547 Worms. Senden Sie Ihren Terminwunsch – diskret und persönlich.",
    related: [["gesichtsbehandlung-worms.html", "Alle Gesichtsbehandlungen"], ["aquafacial-worms.html", "Aquafacial"], ["preise.html", "Preisliste"]],
  },
  {
    file: "preise.html", heroImg: "lune/hero-preise.webp", heroNote: ["Mittelstraße 1", "Ihr Studio in Worms"],
    title: "Preise Kosmetik Worms | Preisliste Lune Beauty Kosmetikstudio",
    ogTitle: "Preise – Lune Beauty Kosmetikstudio Worms",
    desc: "Preise von Lune Beauty in Worms: Gesichtsbehandlung ab 69 €, Aquafacial 130 €, Anti-Aging 120 €, Spa Maniküre 59 €, Spa Fußpflege 65 €, Lune Augenblick 69 €.",
    serviceName: "Kosmetikbehandlungen in Worms", crumb: "Preise",
    kicker: "Preisliste · Worms", h1: "Preise – klar, transparent, ohne Überraschungen.",
    lead: "Bei Lune buchen Sie Zeit für sich: ein ruhiger Raum, hochwertige Produkte und eine Kosmetikerin, die sich ganz Ihnen widmet. Alle Behandlungen inklusive persönlicher Beratung.",
    secondaryHref: "skin-ai.html", secondaryLabel: "Kostenloser Skin Check",
    groups: [
      { title: "Les Rituels de Lune · 3 Termine", rows: [
        { tag: "Das Glow-Ritual", name: "Clair de Lune", svc: "Rituel Clair de Lune", text: "Hydra Glow Facial · Hydro Boost & Dekolleté · Relax & Glow", min: "3 Termine", price: 299 },
        { tag: "Das Anti-Aging-Ritual", name: "Lune Éternelle", svc: "Rituel Lune Éternelle", text: "Hydra Glow Facial · Anti-Aging · Anti-Aging mit LED & Radiofrequenz", min: "3 Termine", price: 359 },
        { tag: "Das Ritual von Kopf bis Fuß", name: "Constellation", svc: "Rituel Constellation", text: "Hydra Glow + Waxing · Hydro Boost + Spa Maniküre · Relax & Glow + Spa Fußpflege", min: "3 Termine", price: 429 },
      ] },
      { title: "Gesichtsbehandlungen", rows: [
        { name: "Basisbehandlung Gesicht", text: "Reinigung · Peeling · Bedampfen · Ausreinigung · Maske · Abschlusspflege · auf Wunsch mit Hals & Dekolleté + 16 €", min: "60 Min.", price: 69 },
        { name: "Hydro Boost Gesicht", text: "Intensive Feuchtigkeit für glattere, prallere Haut · auf Wunsch mit Dekolleté + 10 €", min: "75 Min.", price: 89 },
        { name: "Aknebehandlung", text: "Tiefenreinigung · Fruchtsäure · Ausreinigung · Maske", min: "70 Min.", price: 89 },
        { name: "Sensi Treatment", text: "Sanft und beruhigend für empfindliche Haut", min: "75 Min.", price: 89 },
        { name: "Relax & Glow Behandlung", text: "Luxuspflege · LED-Therapie · entspannende Massage", min: "90 Min.", price: 110 },
        { name: "Anti-Aging Behandlung", text: "Lifting · Anti-Aging Serum · LED-Therapie", min: "90 Min.", price: 120 },
        { name: "Hydra Glow Facial (Aquafacial)", svc: "Hydra Glow Facial (Aquafacial)", text: "Hydradermabrasion · Ultraschall · Serum · LED · Massage", min: "90 Min.", price: 130 },
      ] },
      { title: "Gesichtswaxing", rows: [
        { name: "Gesichtswaxing komplett", text: "Oberlippe, Kinn und Wangen, mit beruhigender Pflege", min: "25 Min.", price: 46 },
        { name: "Oberlippe · Kinn", text: "Oberlippe und Kinn einzeln bieten wir Mitgliedern im Lune Mondkreis sowie in Kombination mit einer Behandlung an. Sprechen Sie uns gern an.", price: "je 29", tag: "Ergänzung", book: false },
      ] },
      { title: "Maniküre & Fußpflege", rows: [
        { name: "Spa Maniküre", text: "Warmes Handbad · Nagelhautpflege · Handmaske · Handmassage · Finish", min: "45 Min.", price: 59 },
        { name: "Spa Fußpflege", text: "Fußbad · Peeling · Hornhautpflege · Packung · Massage · Pflege", min: "60 Min.", price: 65 },
        { name: "Klassische Maniküre · Basis Fußpflege · Farbservice", text: "Klassische Maniküre, Basis Fußpflege und Farbservice bieten wir Mitgliedern im Lune Mondkreis sowie in Kombination mit einer Behandlung an. Sprechen Sie uns gern an.", price: "auf Anfrage", tag: "Ergänzung", book: false },
      ] },
      { title: "Augenpflege", rows: [
        { name: "Lune Augenblick", svc: "Lune Augenblick", text: "Beratung · Augenbrauenkorrektur · Brauen färben · Wimpernfärben · beruhigende Augenpflege", min: "45 Min.", price: 69 },
        { name: "Wimpernfärben · Augenbrauen färben · Augenbrauenkorrektur", text: "Wimpernfärben, Augenbrauen färben und Augenbrauenkorrektur bieten wir Mitgliedern im Lune Mondkreis sowie in Kombination mit einer Behandlung an. Sprechen Sie uns gern an.", price: "je 35", tag: "Ergänzung", book: false },
      ] },
    ],
    note: "Alle Preise inklusive persönlicher Beratung. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet. Bitte sagen Sie Termine mindestens 24 Stunden vorher ab – siehe <a href=\"agb.html\">AGB</a>.",
    ctaTitle: "Ihren Termin in Worms anfragen", ctaText: "Lune Beauty · Mittelstraße 1 · 67547 Worms · 0179 1544002. Unsicher, welche Behandlung passt? Der Skin Check hilft.",
    related: [["gesichtsbehandlung-worms.html", "Gesichtsbehandlung"], ["aquafacial-worms.html", "Aquafacial"], ["anti-aging-worms.html", "Anti-Aging"], ["akne-behandlung-worms.html", "Unreine Haut"], ["manikuere-pedikuere-worms.html", "Maniküre & Fußpflege"], ["augenpflege-worms.html", "Augenpflege"]],
  },
];


/* ---------- photos (studio photos, Google profile, Pexels for LED) ---------- */
Object.assign(pages.find(p => p.file === "aquafacial-worms.html"), { heroImg: "lune/hero-aquafacial.webp", heroPos: "center 40%", heroAlt: "Aquafacial mit Maske am Hydrafacial-Gerät bei Lune Beauty Worms", photo: "lune/card-aquafacial.webp", photoAlt: "Hydrafacial-Gerät von Lune Beauty in Worms", photoCaption: "Unser Hydradermabrasion-Gerät · Lune Beauty Worms" });
Object.assign(pages.find(p => p.file === "anti-aging-worms.html"), { photo: "lune/card-anti-aging.webp" });
Object.assign(pages.find(p => p.file === "akne-behandlung-worms.html"), { photo: "lune/card-akne.webp", photoAlt: "Professionelle Hautpflege von Hildegard Braukmann bei Lune Beauty Worms", photoCaption: "Abgestimmte Pflege · Lune Beauty Worms" });
Object.assign(pages.find(p => p.file === "preise.html"), { heroImg: "lune/hero-preise-2.webp", heroAlt: "Hildegard Braukmann Pflegeprodukte im Kosmetikstudio Lune Beauty in Worms", heroPos: "center 40%", heroNote: ["Transparente Preise", "Inklusive persönlicher Beratung"] });
for (const f of ["aquafacial-worms.html", "anti-aging-worms.html"]) {
  const p = pages.find(x => x.file === f);
  p.related = [...p.related.slice(0, 1), ["hydro-boost-worms.html", "Hydro Boost"], ["radiofrequenz-worms.html", "Radiofrequenz"], ["led-therapie-worms.html", "LED-Therapie"], ...p.related.slice(1)];
}

const DEVICE_RELATED = [["gesichtsbehandlung-worms.html", "Alle Gesichtsbehandlungen"], ["aquafacial-worms.html", "Aquafacial"], ["anti-aging-worms.html", "Anti-Aging"], ["preise.html", "Preisliste"]];
pages.push(
  {
    file: "hydro-boost-worms.html", heroImg: "lune/hero-hydro-boost.webp", heroNote: ["75 Minuten", "Hydro Boost Gesicht · 89 €"],
    title: "Hydro Boost in Worms | Feuchtigkeitsbehandlung – Lune Beauty",
    ogTitle: "Hydro Boost Feuchtigkeitsbehandlung in Worms – Lune Beauty",
    desc: "Hydro Boost in Worms: intensive Feuchtigkeitsbehandlung für trockene, müde Haut bei Lune Beauty. Gesicht 89 €, mit Dekolleté 99 €. Mittelstraße 1, 67547 Worms.",
    serviceName: "Hydro Boost Feuchtigkeitsbehandlung in Worms", crumb: "Hydro Boost Worms",
    kicker: "Feuchtigkeit · Worms", h1: "Hydro Boost in Worms – <em>Feuchtigkeit</em>, die man sieht.",
    lead: "Unsere Feuchtigkeitsbehandlung für trockene, müde oder gespannte Haut: Hautanalyse, Peeling, Feuchtigkeitsserum und Hydro-Maske für ein glattes, pralles Hautgefühl.",
    cta: "Hydro Boost Gesicht", ctaLabel: "Hydro Boost anfragen",
    photo: "lune/card-hydro-boost.webp", photoAlt: "Pflegeprodukte für die Hydro Boost Behandlung bei Lune Beauty Worms", photoCaption: "Feuchtigkeitspflege · Lune Beauty Worms",
    intro: { eyebrow: "Hydro Boost", h2: "Wenn die Haut nach Feuchtigkeit verlangt.",
      paras: ["Heizungsluft, Sonne, Stress oder einfach der Hauttyp: Viele Hautbilder verlieren Feuchtigkeit und wirken dann fahl, spannen oder zeigen feine Trockenheitsfältchen. Hydro Boost setzt genau dort an.",
        "Nach einer kurzen Hautanalyse reinigen und peelen wir die Haut, damit die Wirkstoffe gut aufgenommen werden. Ein Feuchtigkeitsserum und eine intensive Hydro-Maske versorgen die Haut, eine passende Abschlusspflege hält die Feuchtigkeit."],
      highlight: "Ihre Haut spannt, trocken oder müde wirkt, nach dem Sommer oder im Winter Pflege braucht – oder als Vorbereitung auf einen besonderen Anlass." },
    rows: [
      { tag: "Feuchtigkeit", name: "Hydro Boost Gesicht", text: "Hautanalyse · Reinigung · Peeling · Serum · Hydro-Maske · Abschlusspflege", min: "75 Min.", price: 89 },
      { tag: "Ganzheitlich", name: "Hydro Boost Gesicht & Dekolleté", text: "Feuchtigkeitsritual für Gesicht und Dekolleté", min: "80 Min.", price: 99 },
      { tag: "Intensiv", name: "Hydra Glow Facial (Aquafacial)", svc: "Hydra Glow Facial (Aquafacial)", text: "Hydradermabrasion mit Serum und LED – wenn es noch mehr Glow sein darf.", min: "90 Min.", price: 130 },
      
    ],
    stepsTitle: "So läuft Ihre Hydro Boost Behandlung ab", stepsLead: "75 Minuten Ruhe und Feuchtigkeit – Schritt für Schritt auf Ihre Haut abgestimmt.",
    steps: [["Hautanalyse & Reinigung", "Wir schauen uns Ihr Hautbild an und reinigen die Haut gründlich vor."],
      ["Peeling & Serum", "Ein sanftes Peeling bereitet die Haut vor, das Feuchtigkeitsserum wird eingearbeitet."],
      ["Hydro-Maske & Pflege", "Die Hydro-Maske versorgt intensiv, die Abschlusspflege schützt – Ihre Haut fühlt sich glatt und prall an."]],
    faq: [
      ["Für wen ist Hydro Boost geeignet?", "Für alle, deren Haut trocken, gespannt, fahl oder feuchtigkeitsarm ist – unabhängig vom Alter. Auch Mischhaut kann zu wenig Feuchtigkeit haben."],
      ["Was ist der Unterschied zum Aquafacial?", "Hydro Boost ist eine klassische, intensive Feuchtigkeitsbehandlung mit Peeling, Serum und Maske. Beim Aquafacial (Hydra Glow Facial) arbeiten wir zusätzlich mit Hydradermabrasion, Ultraschall und LED."],
      ["Wie oft sollte ich Hydro Boost machen?", "Für ein dauerhaft gut versorgtes Hautbild empfehlen wir alle 4 bis 6 Wochen eine Behandlung – im Winter gern häufiger."],
      ["Was kostet Hydro Boost in Worms?", "Hydro Boost Gesicht kostet bei Lune Beauty 89 € (75 Minuten), mit Dekolleté 99 € (80 Minuten)."],
    ],
    ctaTitle: "Ihre Hydro Boost Behandlung in Worms anfragen", ctaText: "Lune Beauty · Mittelstraße 1 · 67547 Worms. Senden Sie Ihren Wunschtermin – wir melden uns persönlich.",
    related: [["aquafacial-worms.html", "Aquafacial"], ["led-therapie-worms.html", "LED-Therapie"], ["gesichtsbehandlung-worms.html", "Alle Gesichtsbehandlungen"], ["preise.html", "Preisliste"]],
  },
  {
    file: "radiofrequenz-worms.html", heroImg: "lune/hero-radiofrequenz.webp", heroNote: ["+ 20 Minuten", "Lune Glow-Upgrade · 35 €"],
    heroAlt: "Multifunktionsgerät mit Radiofrequenz-Aufsatz bei Lune Beauty Worms",
    title: "Radiofrequenz in Worms | Straffe Haut – Lune Beauty",
    ogTitle: "Radiofrequenz Behandlung in Worms – Lune Beauty",
    desc: "Radiofrequenz in Worms: sanfte Wärme für ein strafferes Hautgefühl – ohne Nadeln, ohne Ausfallzeit. Als Lune Glow-Upgrade mit LED zu jeder Gesichtsbehandlung für 35 €.",
    serviceName: "Kosmetische Radiofrequenz in Worms", crumb: "Radiofrequenz Worms",
    kicker: "Radiofrequenz · Worms", h1: "Radiofrequenz in Worms – <em>sanfte Wärme</em> für mehr Spannkraft.",
    lead: "Kosmetische Radiofrequenz erwärmt die tieferen Hautschichten sanft. Das Ergebnis: ein strafferes, festeres Hautgefühl – angenehm, ohne Nadeln und ohne Ausfallzeit.",
    cta: "Anti-Aging Behandlung", ctaLabel: "Mit Radiofrequenz anfragen",
    photo: "lune/card-radiofrequenz.webp", photoAlt: "Geräte für Radiofrequenz und Hydradermabrasion im Studio Lune Beauty", photoCaption: "Unsere Geräte · Lune Beauty Worms",
    intro: { eyebrow: "Radiofrequenz", h2: "Wärme, die die Haut straffer wirken lässt.",
      paras: ["Bei der Radiofrequenz gleitet ein Aufsatz unseres Multifunktionsgeräts mit sanften Bewegungen über die Haut. Die Radiowellen erzeugen eine angenehme, kontrollierte Wärme in den tieferen Hautschichten – das unterstützt ein festeres, glatteres Hautgefühl.",
        "Radiofrequenz ist bei uns Teil des Lune Glow-Upgrade: zusammen mit der LED-Maske ergänzen Mitglieder im Lune Mondkreis sie für 35 € zu jeder Gesichtsbehandlung. Besonders gut passt sie zur Anti-Aging Behandlung und zum Aquafacial."],
      highlight: "Ihre Haut an Spannkraft verliert, die Konturen weicher werden oder Sie Ihre Anti-Aging-Pflege wirkungsvoll ergänzen möchten." },
    rows: [
      { tag: "Add-on", name: "Radiofrequenz", text: "Zu jeder Gesichtsbehandlung buchbar", min: "10 Min.", price: 10, book: false },
      { tag: "Ideal mit", name: "Anti-Aging Behandlung", text: "Lifting · Anti-Aging Serum · LED-Therapie · Pflege", min: "90 Min.", price: 120 },
      { tag: "Ideal mit", name: "Hydra Glow Facial (Aquafacial)", svc: "Hydra Glow Facial (Aquafacial)", text: "Hydradermabrasion · Ultraschall · Serum · LED", min: "90 Min.", price: 130 },
      { tag: "Ideal mit", name: "Gesicht + Hals + Dekolleté", text: "Pflege von Gesicht bis Dekolleté", min: "75 Min.", price: 85 },
    ],
    note: "Radiofrequenz ist ein Add-on: Bitte wählen Sie eine Gesichtsbehandlung und vermerken Sie „Radiofrequenz“ in Ihrer Terminanfrage.",
    stepsTitle: "So wird Radiofrequenz angewendet", stepsLead: "Eingebettet in Ihre Gesichtsbehandlung – etwa 10 Minuten zusätzlich.",
    steps: [["Vorbereitung", "Die Haut wird gereinigt und mit einem leitfähigen Gel vorbereitet."],
      ["Sanfte Wärme", "Der Aufsatz gleitet in langsamen Bewegungen über Gesicht und Hals – Sie spüren eine angenehme Wärme."],
      ["Pflege", "Wirkstoffe und Abschlusspflege werden danach besonders gut aufgenommen."]],
    faq: [
      ["Ist Radiofrequenz schmerzhaft?", "Nein. Die meisten Kundinnen empfinden die Wärme als angenehm und entspannend. Wir passen die Intensität laufend an."],
      ["Gibt es eine Ausfallzeit?", "Nein. Die Haut kann direkt danach leicht rosig sein, das klingt in der Regel schnell ab. Sie sind sofort wieder gesellschaftsfähig."],
      ["Für wen ist Radiofrequenz nicht geeignet?", "Nicht in der Schwangerschaft, bei Herzschrittmachern, Metallimplantaten im Behandlungsbereich, akuten Entzündungen oder Hauterkrankungen. Im Zweifel beraten wir Sie vorab."],
      ["Wie oft sollte man Radiofrequenz machen?", "Für ein sichtbares Ergebnis empfehlen wir eine Serie von mehreren Anwendungen im Abstand von 2 bis 4 Wochen, kombiniert mit einer passenden Heimpflege."],
    ],
    ctaTitle: "Radiofrequenz in Worms dazubuchen", ctaText: "Wählen Sie Ihre Gesichtsbehandlung und vermerken Sie „Radiofrequenz“ – wir beraten Sie gern persönlich.",
    related: DEVICE_RELATED,
  },
  {
    file: "led-therapie-worms.html", heroImg: "lune/hero-led.webp", heroNote: ["+ 20 Minuten", "Lune Glow-Upgrade · 35 €"],
    heroAlt: "LED-Lichttherapie bei einer kosmetischen Gesichtsbehandlung",
    title: "LED-Therapie in Worms | Lichtpflege für die Haut – Lune Beauty",
    ogTitle: "LED-Lichttherapie in Worms – Lune Beauty",
    desc: "LED-Therapie in Worms: kosmetisches Licht für Ausstrahlung und Regeneration – inklusive im Aquafacial und Anti-Aging oder als Lune Glow-Upgrade für 35 €.",
    serviceName: "Kosmetische LED-Lichttherapie in Worms", crumb: "LED-Therapie Worms",
    kicker: "LED-Licht · Worms", h1: "LED-Therapie in Worms – <em>Licht</em>, das Ihre Haut pflegt.",
    lead: "Kosmetisches LED-Licht ist ein entspannender Abschluss jeder Gesichtsbehandlung: Sie liegen ruhig unter der Lichtmaske, während das Licht die Regeneration der Haut unterstützt.",
    cta: "Relax & Glow Behandlung", ctaLabel: "Behandlung mit LED anfragen",
    photo: "lune/card-led.webp", photoAlt: "Behandlungskabine von Lune Beauty in Worms", photoCaption: "Unsere Behandlungskabine · Lune Beauty Worms",
    intro: { eyebrow: "LED-Lichttherapie", h2: "Zehn Minuten Licht für mehr Ausstrahlung.",
      paras: ["Bei der LED-Therapie wird die Haut mit Licht bestimmter Wellenlängen bestrahlt – ganz ohne Wärme oder UV-Strahlung. Je nach Hautbedürfnis wählen wir die Lichtfarbe: Rotlicht für Anti-Aging und Regeneration, Blaulicht für unreine Haut.",
        "In unserem Hydra Glow Facial, der Anti-Aging Behandlung und der Relax & Glow Behandlung ist LED bereits enthalten. Zu den anderen Gesichtsbehandlungen ergänzen Mitglieder im Lune Mondkreis das Lune Glow-Upgrade mit LED-Maske und Radiofrequenz für 35 €."],
      highlight: "Sie Ihrer Haut nach einer Behandlung einen zusätzlichen Regenerationsschub geben möchten, zu Unreinheiten neigen oder einfach zehn Minuten entspannen wollen." },
    rows: [
      { tag: "Add-on", name: "LED Maske", text: "Zu jeder Gesichtsbehandlung buchbar", min: "10 Min.", price: 10, book: false },
      { tag: "LED inklusive", name: "Relax & Glow Behandlung", text: "Luxuspflege · LED-Therapie · entspannende Massage", min: "90 Min.", price: 110 },
      { tag: "LED inklusive", name: "Anti-Aging Behandlung", text: "Lifting · Anti-Aging Serum · LED-Therapie", min: "90 Min.", price: 120 },
      { tag: "LED inklusive", name: "Hydra Glow Facial (Aquafacial)", svc: "Hydra Glow Facial (Aquafacial)", text: "Hydradermabrasion · Ultraschall · Serum · LED", min: "90 Min.", price: 130 },
    ],
    note: "LED als Add-on: Wählen Sie eine Gesichtsbehandlung und vermerken Sie „LED“ in Ihrer Terminanfrage.",
    stepsTitle: "So läuft die LED-Therapie ab", stepsLead: "Der ruhigste Teil Ihrer Behandlung.",
    steps: [["Gereinigte Haut", "LED wirkt am besten auf gereinigter, mit Wirkstoffen vorbereiteter Haut – meist nach Serum oder Maske."],
      ["Licht & Ruhe", "Mit Augenschutz liegen Sie etwa 10 Minuten entspannt unter der Lichtmaske."],
      ["Abschlusspflege", "Zum Schluss folgt die passende Pflege für Ihren Hauttyp."]],
    faq: [
      ["Ist LED-Licht gefährlich für die Haut?", "Nein. Kosmetisches LED-Licht arbeitet ohne UV-Strahlung und ohne Hitze. Zum Schutz der Augen tragen Sie während der Anwendung eine Schutzbrille."],
      ["Welche Lichtfarbe ist die richtige?", "Rotlicht nutzen wir vor allem für Anti-Aging und Regeneration, Blaulicht bei unreiner Haut. Wir wählen die Einstellung passend zu Ihrem Hautbild."],
      ["Wann sollte man auf LED verzichten?", "Bei Lichtempfindlichkeit, Einnahme lichtsensibilisierender Medikamente, Epilepsie oder in der Schwangerschaft sprechen Sie uns bitte vorher an."],
      ["Was kostet LED-Therapie in Worms?", "Als Lune Glow-Upgrade mit Radiofrequenz kostet die LED-Maske für Mitglieder im Lune Mondkreis 35 € (20 Minuten). Im Hydra Glow Facial, in der Anti-Aging und der Relax & Glow Behandlung ist LED bereits enthalten."],
    ],
    ctaTitle: "Gesichtsbehandlung mit LED anfragen", ctaText: "Lune Beauty · Mittelstraße 1 · 67547 Worms. Wir beraten Sie gern, welche Behandlung zu Ihrer Haut passt.",
    related: DEVICE_RELATED,
  },
);

pages.find(p => p.file === "preise.html").navActive = "preise";
/* ---------- Gutschein Kosmetik Worms (landing page for gift vouchers) ---------- */
const GS_FAQ = [
  ["Wofür kann der Gutschein eingelöst werden?", "Für alle Behandlungen und Produkte bei Lune Beauty in Worms: Gesichtsbehandlungen wie das Aquafacial, Anti-Aging, Maniküre, Fußpflege, Augenpflege und die Pflegeprodukte von Hildegard Braukmann."],
  ["Wie bekomme ich den Gutschein?", "Online gekaufte Gutscheine erhalten Sie direkt nach der Zahlung per E-Mail, mit persönlichem Code und einem Link zum Ausdrucken oder Weiterleiten. Im Studio in der Mittelstraße 1 gibt es Gutscheine auch mit Wunschbetrag."],
  ["Wie lange ist der Gutschein gültig?", "Bis zum Ende des dritten Jahres nach dem Kauf, zum Beispiel bei Kauf im Jahr 2026 bis zum 31.12.2029. Das Datum steht auf dem Gutschein."],
  ["Muss der Betrag auf einmal eingelöst werden?", "Nein. Der Gutschein kann in mehreren Teilbeträgen eingelöst werden; ein Restguthaben bleibt erhalten. Eine Barauszahlung ist nicht möglich."],
  ["Kann ich den Gutschein noch kurz vor Weihnachten kaufen?", "Ja. Da der Gutschein per E-Mail kommt, gibt es keine Versandzeit: Sie können ihn bis zum letzten Moment kaufen und ausdrucken."],
  ["Was kostet der Versand?", "Nichts. Geschenkgutscheine werden digital zugestellt, es fallen keine Versandkosten an."],
];
function gutscheinPage() {
  const file = "gutschein-kosmetik-worms.html", url = SITE + file;
  const p = { crumb: "Gutschein Kosmetik Worms", kicker: "Geschenkgutschein · Worms", h1: "Kosmetik-Gutschein für Worms – schöne Momente verschenken.",
    lead: "Ein Lune Beauty Geschenkgutschein über 30 €, 50 € oder 100 €: einlösbar für alle Behandlungen und Produkte in unserem Studio in der Mittelstraße. Sofort per E-Mail, ohne Versandkosten.",
    ctaHref: "shop.html#Geschenkgutscheine", ctaLabel: "Gutschein kaufen", secondaryHref: "#so-funktionierts", secondaryLabel: "So funktioniert’s",
    trust: ["Sofort per E-Mail", "3 Jahre gültig", "Für alle Behandlungen"], heroImg: "lune/hero-gutschein.webp", heroAlt: "Lune Beauty Geschenkgutscheine über 30 €, 50 € und 100 €", heroNote: ["30 €, 50 € oder 100 €", "Wunschbetrag im Studio"] };
  const ld = [
    { "@type": "WebPage", "@id": url + "#page", name: "Kosmetik-Gutschein Worms – Lune Beauty", url, isPartOf: { "@id": SITE + "#website" }, about: BUSINESS,
      mainEntity: { "@type": "ItemList", itemListElement: [50, 100].map((v, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + `produkt/geschenkgutschein-${v}-euro.html`, name: `Geschenkgutschein ${v} €` })) } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE }, { "@type": "ListItem", position: 2, name: p.crumb, item: url }] },
    { "@type": "FAQPage", mainEntity: GS_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  const ideas = [["Aquafacial", "Hydra Glow Facial für frische, klare Haut", "130 €", "aquafacial-worms.html"], ["Spa Maniküre", "Handbad, Nagelpflege, Maske und Massage", "59 €", "manikuere-pedikuere-worms.html"], ["Lune Augenblick", "Unser Ritual für Brauen und Wimpern", "69 €", "augenpflege-worms.html"]];
  const html = head({ title: "Gutschein Kosmetik Worms | Geschenkgutschein Lune Beauty", desc: "Kosmetik-Gutschein in Worms: Lune Beauty Geschenkgutschein über 30 €, 50 € oder 100 €, sofort per E-Mail, 3 Jahre gültig, für alle Behandlungen und Produkte.", path: file, ogTitle: "Kosmetik-Gutschein Worms – Lune Beauty", image: SITE + "assets/img/lune/hero-gutschein.webp", ld }) + `
${nav({ active: "" })}

${hero(p)}

<main>
  <section class="section-smart">
    <div class="smart-grid">
      <article class="smart-card">
        <small>Das Geschenk für jede Haut</small>
        <h2>Eine Auszeit, die wirklich ankommt.</h2>
        <p>Ob Weihnachten, Geburtstag, Muttertag oder einfach als Dankeschön: Mit einem Lune Beauty Gutschein verschenken Sie eine professionelle Behandlung und Zeit für sich. Die Beschenkte wählt selbst, was ihrer Haut gerade guttut, und wir beraten sie persönlich im Studio in Worms.</p>
        <p>Der Gutschein kommt sofort per E-Mail, mit persönlichem Code und einem Link zum Ausdrucken. So liegt er auch in letzter Minute unter dem Baum.</p>
        <div class="smart-highlight"><strong>Tipp:</strong> Gutscheine mit Wunschbetrag und schöner Karte bekommen Sie auch direkt bei uns in der Mittelstraße 1.</div>
      </article>
      <aside class="smart-card">
        <small>Gutschein wählen</small>
        <div class="price-list">
${[50, 100].map(v => `          <div class="price-row"><div><h3><a style="color:inherit;text-decoration:none" href="produkt/geschenkgutschein-${v}-euro.html">Geschenkgutschein ${v} €</a></h3><p>Für alle Behandlungen und Produkte · per E-Mail</p></div><div class="price-side"><span class="price">${v} €</span><a class="book-link" href="produkt/geschenkgutschein-${v}-euro.html">Auswählen</a></div></div>`).join("\n")}
        </div>
        <p class="mini-note">Bezahlung sicher mit PayPal. Gemäß § 19 UStG ohne Umsatzsteuer. Es gelten unsere <a href="agb.html#gutscheine">Gutscheinbedingungen</a>.</p>
      </aside>
    </div>
  </section>

  <section class="section-smart">
    <div class="process-head"><h2>Beliebte Behandlungen zum Verschenken</h2><p>Mit 30 €, 50 € oder 100 € lässt sich vieles erleben, ein Restguthaben bleibt erhalten.</p></div>
    <div class="process-grid">
${ideas.map(([h, t, pr, href]) => `      <article class="process-card"><small>${pr}</small><h3><a style="color:inherit;text-decoration:none" href="${href}">${h}</a></h3><p>${t}</p></article>`).join("\n")}
    </div>
  </section>

  <section class="section-smart" id="so-funktionierts">
    <div class="process-head"><h2>So funktioniert’s</h2><p>In wenigen Minuten verschenkt, ganz ohne Versand.</p></div>
    <div class="process-grid">
      <article class="process-card"><small>01</small><h3>Betrag wählen</h3><p>30 €, 50 € oder 100 € im Shop in den Warenkorb legen und sicher mit PayPal bezahlen.</p></article>
      <article class="process-card"><small>02</small><h3>Per E-Mail erhalten</h3><p>Direkt nach der Zahlung kommt Ihr Gutschein mit Code und Link zum Ausdrucken oder Weiterleiten.</p></article>
      <article class="process-card"><small>03</small><h3>Einlösen in Worms</h3><p>Die Beschenkte fragt einen Termin an und nennt beim Besuch den Code. Der Betrag wird verrechnet.</p></article>
    </div>
  </section>

  <section class="section-smart">
    <div class="faq-head"><h2>Häufige Fragen zum Gutschein</h2></div>
    <div class="faq-grid">
${GS_FAQ.map(([q, a]) => `      <details>\n        <summary>${q}</summary>\n        <p>${a}</p>\n      </details>`).join("\n")}
    </div>
  </section>

  <section class="section-smart">
    <div class="cta-box">
      <h2>Jetzt Gutschein verschenken</h2>
      <p>Lune Beauty · Mittelstraße 1 · 67547 Worms. Fragen? Schreiben Sie uns per WhatsApp an 0179 1544002.</p>
      <div class="service-actions">
        <a href="shop.html#Geschenkgutscheine" class="service-btn primary">Gutschein kaufen →</a>
        <a href="https://wa.me/491791544002" class="service-btn secondary" target="_blank" rel="noopener">Wunschbetrag per WhatsApp</a>
      </div>
      <div class="related-links"><a href="gesichtsbehandlung-worms.html">Gesichtsbehandlungen</a><a href="aquafacial-worms.html">Aquafacial</a><a href="preise.html">Preisliste</a><a href="shop.html">Braukmann Shop</a></div>
    </div>
  </section>
</main>

${footer({})}`;
  fs.writeFileSync(file, html);
}
gutscheinPage();

for (const p of pages) {
  if (p.groups) p.rows = p.groups.flatMap(g => g.rows).filter(r => typeof r.price === "number");
  fs.writeFileSync(p.file, page(p));
}

/* ---------- Kosmetik-Ausbildung ---------- */
{
  const file = "kosmetik-ausbildung-worms.html", url = SITE + file;
  const MODULES = [
    ["Haut verstehen", "Aufbau und Funktion der Haut, Hauttypen und Hautzustände, professionelle Hautanalyse."],
    ["Hygiene & Sicherheit", "Hygieneplan, Desinfektion, Arbeitsschutz und der sichere Umgang mit Kundinnen."],
    ["Die Grundbehandlung", "Reinigung, Tonisieren, Peelings, Bedampfen, Ausreinigung, Maske und Abschlusspflege."],
    ["Massage & Entspannung", "Gesichts-, Hals- und Dekolletémassage, Grifftechniken und Behandlungsrhythmus."],
    ["Augen & Brauen", "Augenbrauenkorrektur mit Wachs und Pinzette, Färben von Wimpern und Brauen."],
    ["Apparative Kosmetik", "Arbeiten mit Ultraschall, Hydradermabrasion (Aquafacial), LED und Radiofrequenz."],
    ["Produktkunde & Beratung", "Wirkstoffe verstehen, Pflege empfehlen und eine Heimpflege-Routine aufbauen."],
    ["Selbstständig arbeiten", "Preise kalkulieren, Termine organisieren, Kundinnen binden, Social Media und Bewertungen."],
  ];
  const FAQ = [
    ["Brauche ich Vorkenntnisse?", "Nein. Die Ausbildung beginnt mit den Grundlagen und führt Sie Schritt für Schritt bis zur vollständigen Gesichtsbehandlung. Voraussetzung ist ein Mindestalter von 18 Jahren."],
    ["Welchen Abschluss erhalte ich?", "Sie schließen mit einer schriftlichen und praktischen Prüfung ab und erhalten ein Lune-Beauty-Zertifikat über die absolvierten Inhalte. Es handelt sich um einen privaten Zertifikatslehrgang, nicht um die staatlich geregelte dreijährige Berufsausbildung."],
    ["Wie viel praktische Übung ist dabei?", "Sehr viel: Sie üben zuerst gegenseitig und behandeln danach echte Modelle – im laufenden Studio, mit professionellen Geräten und Produkten."],
    ["Was kostet die Ausbildung?", "Die Preise richten sich nach Kursformat und Termin. Senden Sie uns eine unverbindliche Anfrage – Sie erhalten innerhalb von 48 Stunden alle Termine, Preise und Details."],
    ["Kann ich mich danach selbstständig machen?", "Ja, viele Absolventinnen starten nebenberuflich oder mit eigenem Studio. Im Modul „Selbstständig arbeiten“ besprechen wir Preise, Organisation und Kundengewinnung; zur Gewerbeanmeldung und den Hygienevorschriften Ihrer Stadt geben wir Ihnen eine Checkliste mit."],
  ];
  const ld = [
    { "@type": "Course", "@id": url + "#course", name: "Kosmetik-Ausbildung in Worms (Zertifikatslehrgang)", description: "Praxisnahe Kosmetik-Ausbildung bei Lune Beauty in Worms – als 4-Wochen-Intensivkurs oder an 4 Wochenenden, mit Zertifikat.",
      provider: BUSINESS, inLanguage: "de", educationalCredentialAwarded: "Lune-Beauty-Zertifikat",
      hasCourseInstance: [
        { "@type": "CourseInstance", name: "4 Wochen Intensivkurs", courseMode: "Onsite", courseWorkload: "P4W", location: BUSINESS },
        { "@type": "CourseInstance", name: "4 Wochenenden", courseMode: "Onsite", courseSchedule: { "@type": "Schedule", repeatFrequency: "P1W", repeatCount: 4, byDay: ["https://schema.org/Saturday", "https://schema.org/Sunday"] }, location: BUSINESS },
      ] },
    { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE }, { "@type": "ListItem", position: 2, name: "Kosmetik-Ausbildung Worms", item: url }] },
  ];
  const html = head({ title: "Kosmetik-Ausbildung in Worms | Lune Beauty Academy", ogTitle: "Kosmetik-Ausbildung in Worms – Lune Beauty Academy",
    desc: "Kosmetik-Ausbildung in Worms bei einer staatlich anerkannten Kosmetikerin: 4 Wochen oder 4 Wochenenden, viel Praxis an Modellen, mit Zertifikat.",
    path: file, image: SITE + "assets/img/lune/hero-ausbildung.webp", ld }) + `
${nav({ active: "ausbildung" })}

${hero({ crumb: "Kosmetik-Ausbildung Worms", kicker: "Lune Beauty Academy · Worms",
    h1: "Kosmetik-Ausbildung in Worms – <em>Handwerk</em>, das bleibt.",
    lead: "Lernen Sie direkt im laufenden Studio bei einer staatlich anerkannten Kosmetikerin: persönlich betreut, mit echten Modellen, professionellen Geräten und allem, was Sie für Ihre ersten eigenen Kundinnen brauchen.",
    ctaHref: "#anfrage", ctaLabel: "Unverbindlich anfragen", secondaryHref: "#inhalte", secondaryLabel: "Inhalte ansehen",
    trust: ["4 Wochen oder 4 Wochenenden", "Viel Praxis an Modellen", "Mit Zertifikat"],
    heroImg: "lune/hero-ausbildung.webp", heroPos: "center 25%", heroAlt: "Zertifikate und Wartebereich im Studio Lune Beauty in Worms", heroNote: ["Im echten Studio", "Lernen, wo täglich behandelt wird"] })}

<main>
  <section class="section-smart">
    <div class="process-head">
      <h2>Zwei Wege zum Zertifikat</h2>
      <p>Gleiche Inhalte, gleiche Prüfung – wählen Sie das Tempo, das zu Ihrem Leben passt.</p>
    </div>
    <div class="lx-plans">
      <article class="lx-plan featured"><span class="tag">Am schnellsten</span>
        <small>Intensivkurs</small><h3>4 Wochen</h3><p class="when">Montag bis Freitag, tagsüber</p>
        <ul><li>Kompakt in vier Wochen zur vollständigen Gesichtsbehandlung</li><li>Täglich Praxis – zuerst gegenseitig, dann an Modellen</li><li>Apparative Kosmetik inklusive</li><li>Prüfung &amp; Lune-Beauty-Zertifikat</li></ul>
        <a class="service-btn primary" href="#anfrage" data-course="4 Wochen Intensivkurs">Termine anfragen →</a></article>
      <article class="lx-plan">
        <small>Berufsbegleitend</small><h3>4 Wochenenden</h3><p class="when">Samstag &amp; Sonntag, über einen Monat</p>
        <ul><li>Ideal neben Job oder Familie</li><li>Zeit zum Üben zwischen den Wochenenden</li><li>Gleiche Inhalte wie der Intensivkurs</li><li>Prüfung &amp; Lune-Beauty-Zertifikat</li></ul>
        <a class="service-btn primary" href="#anfrage" data-course="4 Wochenenden">Termine anfragen →</a></article>
      <article class="lx-plan">
        <small>Noch unsicher?</small><h3>Infogespräch</h3><p class="when">Kostenlos &amp; unverbindlich</p>
        <ul><li>Lernen Sie das Studio und Ihre Ausbilderin kennen</li><li>Wir klären Ihre Ziele und das passende Format</li><li>Preise, Termine und Zahlungsmöglichkeiten</li></ul>
        <a class="service-btn primary" href="#anfrage" data-course="Noch unsicher">Gespräch vereinbaren →</a></article>
    </div>
    <p class="mini-note">Preise und nächste Termine auf Anfrage – Sie erhalten innerhalb von 48 Stunden ein persönliches Angebot.</p>
  </section>

  <section class="section-smart" id="inhalte">
    <div class="process-head">
      <h2>Was Sie lernen</h2>
      <p>Acht Module, die aufeinander aufbauen – von der Hautanalyse bis zur eigenen Kundin.</p>
    </div>
    <div class="lx-modules">
${MODULES.map(([t, d], i) => `      <div class="lx-module"><small style="color:#c3a063;font-weight:900;letter-spacing:.14em">0${i + 1}</small><b>${t}</b><span>${d}</span></div>`).join("\n")}
    </div>
  </section>

  <section class="section-smart">
    <div class="smart-grid">
      <article class="smart-card">
        <small>Warum bei Lune Beauty</small>
        <h2>Lernen, wo täglich behandelt wird.</h2>
        <p>Ihre Ausbilderin ist staatlich anerkannte Kosmetikerin und hat in renommierten Kosmetikstudios in Deutschland und Frankreich gearbeitet. Sie lernen nicht in einem Schulungsraum, sondern im echten Studio – mit denselben Geräten, Produkten und Abläufen, mit denen wir unsere Kundinnen jeden Tag behandeln.</p>
        <figure class="smart-service-photo">
          <img src="assets/img/lune/card-ausbildung.webp" alt="Kosmetik-Ausbildung: Behandlung am Modell bei Lune Beauty Worms" width="1080" height="860" loading="lazy" decoding="async" />
          <figcaption>Praxis am Modell · Lune Beauty Worms</figcaption>
        </figure>
      </article>
      <aside class="smart-card">
        <small>So läuft die Ausbildung ab</small>
        <div class="price-list">
          <article class="price-row"><div><small>Abschnitt 1</small><strong>Grundlagen &amp; Grundbehandlung</strong><span>Hautlehre, Hygiene und die komplette Grundbehandlung – Sie üben gegenseitig, bis jeder Handgriff sitzt.</span></div></article>
          <article class="price-row"><div><small>Abschnitt 2</small><strong>Vertiefung am Modell</strong><span>Hauttypgerechte Behandlungen, Massage, Augenbrauen und Wimpern an echten Modellen.</span></div></article>
          <article class="price-row"><div><small>Abschnitt 3</small><strong>Spezial- &amp; Gerätebehandlungen</strong><span>Aquafacial, Ultraschall, LED und Radiofrequenz, Anti-Aging und unreine Haut.</span></div></article>
          <article class="price-row"><div><small>Abschnitt 4</small><strong>Prüfung &amp; Zertifikat</strong><span>Schriftliche Prüfung und eine komplette Behandlung in Eigenregie – danach überreichen wir Ihr Zertifikat.</span></div></article>
        </div>
      </aside>
    </div>
  </section>

  <section class="section-smart" id="anfrage">
    <div class="smart-grid">
      <article class="smart-card">
        <small>Unverbindliche Anfrage</small>
        <h2>Ihr Platz in der nächsten Ausbildung.</h2>
        <p>Senden Sie uns Ihre Anfrage – wir melden uns innerhalb von 48 Stunden mit den nächsten Terminen, Preisen und allen Details. Lieber direkt sprechen? Rufen Sie an oder schreiben Sie per WhatsApp: <a class="lx-link" href="https://wa.me/491791544002">0179 1544002</a>.</p>
        <div class="smart-highlight"><strong>Gut zu wissen:</strong> Der Abschluss ist ein privates Lune-Beauty-Zertifikat. Die staatlich geregelte dreijährige Berufsausbildung zur Kosmetikerin ersetzt er nicht.</div>
      </article>
      <aside class="smart-card">
        <form class="lx-form" id="courseForm" novalidate>
          <label>Kursformat
            <select name="course"><option>4 Wochen Intensivkurs</option><option>4 Wochenenden</option><option>Noch unsicher</option></select></label>
          <label>Name<input name="name" autocomplete="name" required></label>
          <div class="row2">
            <label>E-Mail<input name="email" type="email" autocomplete="email"></label>
            <label>Telefon<input name="phone" type="tel" autocomplete="tel"></label>
          </div>
          <label>Ihre Nachricht (optional)<textarea name="message" rows="4" placeholder="Wunschzeitraum, Vorkenntnisse, Fragen …"></textarea></label>
          <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
          <label class="check"><input type="checkbox" name="consent" required> <span>Ich bin einverstanden, dass Lune Beauty meine Angaben zur Bearbeitung der Anfrage speichert und mich kontaktiert. Hinweise in der <a class="lx-link" href="datenschutz.html#anfragen">Datenschutzerklärung</a>.</span></label>
          <button class="service-btn primary" type="submit">Anfrage senden →</button>
          <div class="lx-msg" hidden></div>
        </form>
      </aside>
    </div>
  </section>

  <section class="section-smart">
    <div class="faq-head"><h2>Häufige Fragen zur Ausbildung</h2></div>
    <div class="faq-grid">
${FAQ.map(([q, a]) => `      <details><summary>${q}</summary><p>${a}</p></details>`).join("\n")}
    </div>
  </section>
</main>

${footer({ scripts: `<script>
(function(){
  var f=document.getElementById("courseForm"), msg=f.querySelector(".lx-msg");
  document.querySelectorAll("[data-course]").forEach(function(a){a.addEventListener("click",function(){f.course.value=a.getAttribute("data-course");});});
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var show=function(t,ok){msg.hidden=false;msg.className="lx-msg "+(ok?"ok":"bad");msg.textContent=t;};
    if(f.name.value.trim().length<2)return show("Bitte geben Sie Ihren Namen an.");
    if(!f.email.value.trim()&&f.phone.value.replace(/\\D/g,"").length<6)return show("Bitte E-Mail oder Telefonnummer angeben.");
    if(!f.consent.checked)return show("Bitte stimmen Sie der Verarbeitung Ihrer Anfrage zu.");
    var b=f.querySelector("button[type=submit]");b.disabled=true;b.textContent="Wird gesendet …";
    fetch("${API}/api/inquiry",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({course:f.course.value,name:f.name.value,email:f.email.value,phone:f.phone.value,message:f.message.value,website:f.website.value,consent:f.consent.checked})})
      .then(function(r){return r.json();}).then(function(d){
        if(!d.ok)throw new Error(d.error||"Fehler");
        f.reset();show("Vielen Dank! Ihre Anfrage ist bei uns eingegangen – wir melden uns innerhalb von 48 Stunden.",true);
        try{window.dispatchEvent(new Event("lune:course-inquiry"));}catch(_){}
      }).catch(function(err){show((err&&err.message)||"Die Anfrage konnte nicht gesendet werden. Bitte rufen Sie uns an: 0179 1544002.");})
      .finally(function(){b.disabled=false;b.textContent="Anfrage senden →";});
  });
})();
</script>` })}`;
  fs.writeFileSync(file, html);
}

/* ---------- Widerruf (incl. electronic withdrawal function) ---------- */
const WIDERRUF = `
      <h2 id="belehrung">Widerrufsbelehrung</h2>
      <h3>Widerrufsrecht</h3>
      <p>Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der Beförderer ist, die Waren in Besitz genommen haben bzw. hat.</p>
      <p>Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (Lune Beauty, Mittelstraße 1, 67547 Worms, Telefon 0179 1544002, E-Mail kontakt@lunebeauty.de) mittels einer eindeutigen Erklärung (z.&nbsp;B. ein mit der Post versandter Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das unten stehende Muster-Widerrufsformular oder die Widerrufsfunktion auf dieser Seite verwenden, was jedoch nicht vorgeschrieben ist. Nutzen Sie die Widerrufsfunktion, übermitteln wir Ihnen unverzüglich eine Bestätigung über den Eingang des Widerrufs per E-Mail.</p>
      <p>Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.</p>
      <h3>Folgen des Widerrufs</h3>
      <p>Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet. Wir können die Rückzahlung verweigern, bis wir die Waren wieder zurückerhalten haben oder bis Sie den Nachweis erbracht haben, dass Sie die Waren zurückgesandt haben, je nachdem, welches der frühere Zeitpunkt ist.</p>
      <p>Sie haben die Waren unverzüglich und in jedem Fall spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den Widerruf dieses Vertrags unterrichten, an Lune Beauty, Mittelstraße 1, 67547 Worms zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn Sie die Waren vor Ablauf der Frist von vierzehn Tagen absenden. Sie tragen die unmittelbaren Kosten der Rücksendung der Waren.</p>
      <p>Sie müssen für einen etwaigen Wertverlust der Waren nur aufkommen, wenn dieser Wertverlust auf einen zur Prüfung der Beschaffenheit, Eigenschaften und Funktionsweise der Waren nicht notwendigen Umgang mit ihnen zurückzuführen ist.</p>
      <h3>Ausschluss bzw. vorzeitiges Erlöschen des Widerrufsrechts</h3>
      <p>Das Widerrufsrecht erlischt vorzeitig bei Verträgen zur Lieferung versiegelter Waren, die aus Gründen des Gesundheitsschutzes oder der Hygiene nicht zur Rückgabe geeignet sind, wenn ihre Versiegelung nach der Lieferung entfernt wurde.</p>
      <p><b>Geschenkgutscheine:</b> Beim Kauf eines Geschenkgutscheins beginnt die Widerrufsfrist von vierzehn Tagen mit dem Tag des Vertragsschlusses. Die Rückzahlung erfolgt wie oben beschrieben; wurde der Gutschein bereits ganz oder teilweise eingelöst, wird der eingelöste Betrag verrechnet.</p>
      <p><em>Ende der Widerrufsbelehrung</em></p>
      <h2 id="formular" style="margin-top:34px">Muster-Widerrufsformular</h2>
      <p>(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
      <ul>
        <li>An Lune Beauty, Mittelstraße 1, 67547 Worms, E-Mail: kontakt@lunebeauty.de</li>
        <li>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)</li>
        <li>Bestellt am (*)/erhalten am (*)</li>
        <li>Name des/der Verbraucher(s)</li>
        <li>Anschrift des/der Verbraucher(s)</li>
        <li>Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)</li>
        <li>Datum</li>
      </ul>
      <p>(*) Unzutreffendes streichen.</p>`;

function legalPage({ file, title, desc, h1, kicker, lead, body, scripts = "", noindex = false }) {
  return head({ title, desc, path: file, noindex, ld: [{ "@type": "WebPage", name: title, url: SITE + file, isPartOf: { "@type": "WebSite", name: "Lune Beauty", url: SITE }, publisher: BUSINESS }] }) + `
${nav({})}
<header class="lx-hero" style="padding-bottom:10px">
  <div class="lx-crumb"><a href="index.html">Home</a> · ${h1}</div>
  <div class="lx-hero-inner" style="grid-template-columns:1fr">
    <div><span class="lx-kicker">${kicker}</span><h1>${h1}</h1>${lead ? `<p class="lx-lead">${lead}</p>` : ""}</div>
  </div>
</header>
<main>
${body}
</main>
${footer({ scripts })}`;
}

fs.writeFileSync("widerruf.html", legalPage({
  file: "widerruf.html", title: "Widerruf & Widerrufsbelehrung | Lune Beauty Shop", h1: "Widerruf", kicker: "Online-Shop · Ihre Rechte",
  desc: "Widerrufsbelehrung, Muster-Widerrufsformular und Widerrufsfunktion für Bestellungen im Lune Beauty Online-Shop.",
  lead: "Sie können Ihren Kauf innerhalb von 14 Tagen widerrufen – am einfachsten direkt hier über die Widerrufsfunktion.",
  body: `  <section class="section-smart" id="widerrufen">
    <div class="smart-grid">
      <article class="smart-card">
        <small>Widerrufsfunktion</small>
        <h2>Vertrag widerrufen</h2>
        <p>Füllen Sie die Felder aus und klicken Sie auf „Widerruf bestätigen“. Sie erhalten sofort eine Eingangsbestätigung mit Datum und Uhrzeit per E-Mail.</p>
        <div class="smart-highlight"><strong>Rücksendeadresse:</strong> Lune Beauty, Mittelstraße 1, 67547 Worms</div>
      </article>
      <aside class="smart-card">
        <form class="lx-form" id="withdrawForm" novalidate>
          <label>Name<input name="name" autocomplete="name" required></label>
          <label>E-Mail-Adresse (für die Eingangsbestätigung)<input name="email" type="email" autocomplete="email" required></label>
          <label>Bestellnummer (z.&nbsp;B. LB-20261008-AB12)<input name="number"></label>
          <label>Welche Waren möchten Sie zurückgeben? (optional)<textarea name="message" rows="3"></textarea></label>
          <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
          <button class="service-btn primary" type="submit">Widerruf bestätigen</button>
          <div class="lx-msg" hidden></div>
        </form>
      </aside>
    </div>
  </section>
  <section class="section-smart">
    <div class="smart-card text-card">${WIDERRUF}
    </div>
  </section>`,
  scripts: `<script>
(function(){
  var f=document.getElementById("withdrawForm"), msg=f.querySelector(".lx-msg");
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var show=function(t,ok){msg.hidden=false;msg.className="lx-msg "+(ok?"ok":"bad");msg.textContent=t;};
    if(f.name.value.trim().length<2||!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(f.email.value.trim()))return show("Bitte Name und gültige E-Mail-Adresse angeben.");
    var b=f.querySelector("button[type=submit]");b.disabled=true;b.textContent="Wird übermittelt …";
    fetch("${API}/api/shop/withdraw",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:f.name.value,email:f.email.value,number:f.number.value,message:f.message.value,website:f.website.value})})
      .then(function(r){return r.json();}).then(function(d){
        if(!d.ok)throw new Error(d.error||"Fehler");
        var at=new Date(d.receivedAt).toLocaleString("de-DE");
        f.reset();show("Ihr Widerruf ist am "+at+" bei uns eingegangen."+(d.mailed?" Die Eingangsbestätigung wurde an Ihre E-Mail-Adresse gesendet.":" Bitte bewahren Sie diese Bestätigung auf (z. B. Screenshot)."),true);
      }).catch(function(err){show((err&&err.message)||"Übermittlung fehlgeschlagen. Bitte widerrufen Sie per E-Mail an kontakt@lunebeauty.de.");})
      .finally(function(){b.disabled=false;b.textContent="Widerruf bestätigen";});
  });
})();
</script>`,
}));

fs.writeFileSync("versand-zahlung.html", legalPage({
  file: "versand-zahlung.html", title: "Versand & Zahlung | Lune Beauty Shop", h1: "Versand &amp; Zahlung", kicker: "Online-Shop · Informationen",
  desc: "Versand mit DHL in 1–3 Werktagen, 4,95 € Versandkosten, ab 50 € versandkostenfrei. Bezahlung sicher mit PayPal.",
  body: `  <section class="section-smart">
    <div class="smart-card text-card">
      <h2>Versand</h2>
      <ul>
        <li>Wir liefern innerhalb Deutschlands mit DHL.</li>
        <li>Lieferzeit: 1–3 Werktage nach Zahlungseingang.</li>
        <li>Versandkosten: 4,95 € pro Bestellung – ab einem Bestellwert von 50 € liefern wir versandkostenfrei.</li>
        <li>Nach dem Versand erhalten Sie eine E-Mail mit Ihrer DHL-Sendungsnummer.</li>
        <li>Ein Versand ins Ausland ist derzeit nicht möglich.</li>
      </ul>
      <h2 style="margin-top:28px">Zahlung</h2>
      <p>Die Bezahlung erfolgt ausschließlich über <b>PayPal</b>. Im Warenkorb prüfen Sie Ihre Bestellung; mit dem Klick auf „Zahlungspflichtig bestellen“ wird sie verbindlich und Sie werden zu PayPal weitergeleitet. Dort wählen Sie Ihre Lieferadresse und Zahlungsquelle. Nach der Zahlung erhalten Sie die Bestellbestätigung per E-Mail.</p>
      <p><b>Geschenkgutscheine</b> erhalten Sie direkt nach der Zahlung per E-Mail, ohne Versandkosten.</p>
      <h2 style="margin-top:28px">Preise</h2>
      <p>Alle Preise sind Endpreise in Euro. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung). Bei Kosmetikprodukten ist zusätzlich der Grundpreis pro Liter bzw. Kilogramm angegeben.</p>
      <h2 style="margin-top:28px">Abholung im Studio</h2>
      <p>Sie möchten Ihre Produkte lieber abholen? Schreiben Sie uns per WhatsApp an <a class="lx-link" href="https://wa.me/491791544002">0179 1544002</a> – wir legen sie für Sie in der Mittelstraße 1, 67547 Worms zurück.</p>
      <h2 style="margin-top:28px">Widerruf</h2>
      <p>Informationen zu Ihrem Widerrufsrecht und die Widerrufsfunktion finden Sie <a class="lx-link" href="widerruf.html">hier</a>.</p>
    </div>
  </section>`,
}));
console.log("pages written");
