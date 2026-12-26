// Replaces the picture on Scryfall's card pages with a card that tilts under the mouse and shows its foil.

const asset = (path) => chrome.runtime.getURL("assets/" + path);

function readPicture(img) {
  const parts = /\/(front|back)\/\w\/\w\/([0-9a-f-]{36})\./.exec(img.src);
  return parts && { id: parts[2], back: parts[1] === "back" };
}

/** Waits until the browser has read the part of the page that this needs, which is well before the page is complete. */
function cardPage() {
  return new Promise((done) => {
    const look = () => {
      const profile = document.querySelector(".card-profile"), details = document.querySelector(".prints-current-set-details");
      const complete = document.readyState !== "loading";
      if (!complete && !(profile && details?.nextSibling)) return;
      observer.disconnect();
      done(profile && { profile, details });
    };
    const observer = new MutationObserver(look);
    observer.observe(document, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", look, { once: true });
    look();
  });
}

/**
 * The ways this printing is sold according to the page itself, which says something like "#305 · Uncommon · English ·
 * Nonfoil/Ripplefoil". Scryfall's card object takes longer to arrive, and has the last word.
 */
function treatmentsOnPage(details) {
  const parts = details?.textContent.split("·").map((part) => part.trim()) || [];
  const set = /\/sets\/(\w+)/.exec(details?.closest("a")?.href || "")?.[1];
  const json = { set, collector_number: parts[0]?.slice(1), finishes: [], promo_types: [] };
  for (const word of (parts.at(-1) || "").toLowerCase().split("/")) {
    if (word === "nonfoil" || word === "etched") json.finishes.push(word);
    // The page calls the metallic ink of the first Mystical Archive foil.
    else if (word === "foil") json.finishes.push(set === "sta" ? "etched" : "foil");
    else if (foild.isFoilPattern(word)) {
      json.finishes.push("foil");
      json.promo_types.push(word);
    }
  }
  return foild.treatmentsOf(json);
}

/** A button that steps through the ways the card is sold. It is only on the page for printings that come in more than one. */
class Switch {
  constructor(actions, treatments) {
    this.actions = actions;
    this.current = 0;
    this.button = document.createElement("button");
    this.button.type = "button";
    this.button.className = "button-n foild-switch";
    this.label = this.button.appendChild(document.createElement("b"));
    this.button.addEventListener("click", () => {
      this.current = (this.current + 1) % this.treatments.length;
      this.write();
      this.onChange?.();
    });
    this.update(treatments);
  }

  get foil() { return this.treatments[this.current].foil; }

  /** Keeps what is picked if the new list has it too. Starts without foil, unless the card only comes in foil. */
  update(treatments) {
    const picked = this.treatments?.[this.current]?.label ?? "Nonfoil";
    this.treatments = treatments;
    this.current = Math.max(treatments.findIndex((t) => t.label === picked), 0);
    if (treatments.length < 2) return this.button.remove();
    this.write();
    if (!this.button.isConnected) this.actions?.append(this.button);
  }

  write() {
    this.label.textContent = "✦ " + this.treatments[this.current].label;
    this.button.title = `Show as ${this.treatments[(this.current + 1) % this.treatments.length].label}`;
  }
}

async function start() {
  const page = await cardPage();
  const pictures = [...(page?.profile.querySelectorAll(".card-image img.card") || [])].filter(readPicture);
  if (!pictures.length) return;
  const button = new Switch(page.profile.querySelector(".card-actions"), treatmentsOnPage(page.details));
  // Without the foil there is nothing to switch.
  await showFoils(pictures, button).catch((error) => {
    button.button.remove();
    throw error;
  });
}

async function showFoils(pictures, button) {
  const [json, frames] = await Promise.all([cardObject(readPicture(pictures[0]).id), specialFrames(), loadShaders()]);
  if (!json) throw new Error("Scryfall doesn't know this card");
  const sides = (await Promise.all(pictures.map(async (img) => {
    const card = foild.parseCard(json, frames, readPicture(img).back);
    return card && { card, draw: await cover(img, card) };
  }))).filter(Boolean);
  button.update(sides[0].card.treatments);
  if (!button.treatments.length) return;

  button.onChange = () => sides.forEach((side) => attempt("no foil", side.draw(button.foil)));
  button.onChange();
}

start().catch((error) => console.warn("Foild:", error));
