import fs from "node:fs";

const expected = {
  name: "Pentehouse",
  alternateName: "Pente House",
  street: "Rua da Constituição 656, Loja 20",
  postalCode: "4200-194",
  phone: "+351916605673",
  placeId: "ChIJgdPqtldlJA0RcfObBuHD4rk",
  domain: "https://pentehouse.pt/"
};

const entityPages = [
  "index.html",
  "barbearia-rua-constituicao/index.html",
  "barbeiro-metro-marques/index.html",
  "penthouse-ou-pentehouse-porto/index.html",
  "todos-os-caminhos-pente-house/index.html",
  "visiting-porto/index.html"
];

const metadataPages = [
  "index.html",
  "barbearia-rua-constituicao/index.html",
  "barbeiro-metro-marques/index.html",
  "galeria/index.html",
  "penthouse-ou-pentehouse-porto/index.html",
  "perguntas/index.html",
  "todos-os-caminhos-pente-house/index.html",
  "visiting-porto/index.html"
];

const errors = [];
const read = (file) => fs.readFileSync(file, "utf8");
const requireText = (file, html, text, label) => {
  if (!html.includes(text)) errors.push(`${file}: ${label} em falta ou divergente.`);
};

for (const file of metadataPages) {
  if (!fs.existsSync(file)) {
    errors.push(`${file}: ficheiro em falta.`);
    continue;
  }
  const html = read(file);
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];
  if (!canonical || !canonical.startsWith(expected.domain)) {
    errors.push(`${file}: canonical fora de pentehouse.pt.`);
  }
  if (html.includes("Rua da Constituição 19")) {
    errors.push(`${file}: apareceu a morada conflitante "Rua da Constituição 19".`);
  }
}

for (const file of entityPages) {
  if (!fs.existsSync(file)) {
    errors.push(`${file}: página de entidade em falta.`);
    continue;
  }
  const html = read(file);
  requireText(file, html, '"@type":"HairSalon"', "schema HairSalon");
  requireText(file, html, '"name":"Pentehouse"', "nome canónico Pentehouse");
  requireText(file, html, '"alternateName":["Pente House"', "variante Pente House");
  requireText(file, html, `"streetAddress":"${expected.street}"`, "morada canónica");
  requireText(file, html, `"postalCode":"${expected.postalCode}"`, "código postal");
  requireText(file, html, `"telephone":"${expected.phone}"`, "telefone");
  requireText(file, html, expected.placeId, "Google Place ID");
  requireText(file, html, '"opens":"10:00"', "hora de abertura");
  requireText(file, html, '"closes":"18:00"', "sábado até às 18h");
}

const home = read("index.html");
requireText("index.html", home, '<meta name="application-name" content="Pentehouse">', "application-name");
requireText("index.html", home, '<meta property="og:site_name" content="Pentehouse">', "og:site_name");
requireText("index.html", home, '"latitude":41.1621674', "latitude da entidade");
requireText("index.html", home, '"longitude":-8.6058802', "longitude da entidade");

// O texto do botão, o valor enviado no WhatsApp e a oferta no Google têm de coincidir.
function servicePrices(file, html) {
  const schemas = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), m => JSON.parse(m[1]));
  const offers = schemas.find(s => s.hasOfferCatalog)?.hasOfferCatalog.itemListElement ?? [];
  const select = html.match(/<select\b[^>]*id="bookingService"[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? "";
  const options = [...select.matchAll(/<option\b[^>]*value="([^"]+)"[^>]*>([^<]*)<\/option>/g)];
  // As mesmas categorias e serviços, pela mesma ordem, na lista e na reserva.
  const groups = [...html.matchAll(/<details\b[^>]*class="service-group"[^>]*>([\s\S]*?)<\/details>/g)];
  const fields = [...select.matchAll(/<optgroup label="([^"]+)">([\s\S]*?)<\/optgroup>/g)];
  let grouped = 0;
  for (const [i, [, group]] of groups.entries()) {
    const title = group.match(/<summary>[\s\S]*?<strong>([^<]+)<\/strong>/)?.[1];
    const services = [...group.matchAll(/data-service="([^"]+)"/g)].map(m => m[1]);
    const values = [...(fields[i]?.[2] ?? "").matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
    grouped += services.length;
    if (!title || title !== fields[i]?.[1] || !services.length || JSON.stringify(services) !== JSON.stringify(values)) {
      errors.push(file + ": categoria inconsistente entre preçário e reserva na posição " + (i + 1) + ".");
    }
  }
  if (!groups.length || groups.length !== fields.length || grouped !== options.length) {
    errors.push(file + ": categorias em falta ou serviços sem categoria.");
  }
  const prices = new Map();
  const names = new Set();
  for (const [, attrs, id, body] of html.matchAll(/<button\b([^>]*\bdata-service-id="([^"]+)"[^>]*)>([\s\S]*?)<\/button>/g)) {
    const name = body.match(/<strong>([^<]+)<\/strong>/)?.[1];
    const label = body.match(/<b>(\d+(?:,\d{2})? €)<\/b>/)?.[1];
    const amount = Number(label?.replace(" €", "").replace(",", "."));
    const service = name + " — " + label;
    const offer = offers.find(o => o.itemOffered?.name === name);
    if (!name || !label || prices.has(id) || names.has(name) ||
        attrs.match(/\bdata-service="([^"]+)"/)?.[1] !== service ||
        !options.some(([, value, text]) => value === service && text === service) ||
        offer?.priceCurrency !== "EUR" || Number(offer.price) !== amount) {
      errors.push(file + ": serviço ou preço inconsistente no botão, formulário ou JSON-LD de " + id + ".");
    }
    prices.set(id, amount);
    names.add(name);
  }
  if (!prices.size || offers.length !== prices.size || options.length !== prices.size) {
    errors.push(file + ": número de serviços divergente ou preçário em falta.");
  }
  return prices;
}

const pt = servicePrices("index.html", home);
const english = read("en/index.html");
const en = servicePrices("en/index.html", english);
for (const id of new Set([...pt.keys(), ...en.keys()])) {
  if (pt.get(id) !== en.get(id)) errors.push("Preço PT/EN divergente ou serviço em falta: " + id + ".");
}

// Evitar que, numa mudança de tabela, a montra ou a poupança fiquem com o valor anterior.
function checkHighlights(file, html, prices, isEnglish) {
  const cut = prices.get("cabelo");
  const combo = prices.get("cabelo-e-barba");
  const saving = cut + prices.get("barba") - combo;
  const euros = amount => {
    const value = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
    return isEnglish ? "€" + value : value.replace(".", ",") + " €";
  };
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  const intro = html.match(/<div class="hero-copy">([\s\S]*?)<\/p>/)?.[1] ?? "";
  requireText(file, title, euros(cut), "preço do corte no título");
  for (const amount of [cut, combo]) {
    requireText(file, description, euros(amount), "preço na descrição");
    requireText(file, intro, euros(amount), "preço na introdução");
  }
  const savingsLabel = html.match(/<small>(?:poupas|save) ([^<]+)<\/small>/)?.[1];
  if (savingsLabel && (saving <= 0 || savingsLabel !== euros(saving))) errors.push(file + ": poupança incorreta.");
}
checkHighlights("index.html", home, pt, false);
checkHighlights("en/index.html", english, en, true);

if (errors.length) {
  console.error("\nPENTEHOUSE SEO ENTITY AUDIT — FAIL");
  for (const error of errors) console.error("- " + error);
  process.exit(1);
}

console.log("PENTEHOUSE SEO ENTITY AUDIT — PASS");
console.log("Entidade: Pentehouse");
console.log("Morada: Rua da Constituição 656, Loja 20 · 4200-194 Porto");
console.log("Place ID: " + expected.placeId);
