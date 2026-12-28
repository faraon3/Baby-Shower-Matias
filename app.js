import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://llkrqmvcohtwhmxqeeep.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_2GGnl4RYi7T5oid6hn_8EA_29AzFfXo";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const app = document.querySelector("#app");

const brandLink = document.querySelector(".brand");
if (brandLink) {
  brandLink.addEventListener("click", event => {
    event.preventDefault();
    if (brandLink.dataset.animating === "true") return;
    brandLink.dataset.animating = "true";
    const rain = document.createElement("div");
    rain.className = "teddy-rain";
    rain.setAttribute("aria-hidden", "true");
    const bears = ["🧸","♡","🧸","✦","🧸","♥"];
    for (let i = 0; i < 22; i++) {
      const bear = document.createElement("span");
      bear.className = "teddy-rain-piece";
      bear.textContent = bears[i % bears.length];
      bear.style.left = (2 + Math.random() * 96) + "%";
      bear.style.animationDelay = (Math.random() * 420) + "ms";
      bear.style.animationDuration = (950 + Math.random() * 650) + "ms";
      bear.style.setProperty("--drift", ((Math.random() - .5) * 150) + "px");
      bear.style.fontSize = (18 + Math.random() * 20) + "px";
      rain.appendChild(bear);
    }
    document.body.appendChild(rain);
    window.setTimeout(() => {
      rain.remove();
      brandLink.dataset.animating = "false";
    }, 1900);
  });
}


// Elimina emojis y caracteres de unión/variación para evitar problemas de codificación en nombres.
const removeEmojis = (value = "") => String(value)
  .normalize("NFC")
  .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20E3\uFFFD\u25C6\u25C7]/gu, "")
  .replace(/\s{2,}/g, " ")
  .trim();

const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));
const titleCaseName = (value = "") => String(value).trim().toLocaleLowerCase("es-CO").replace(/(^|[\s-])([\p{L}])/gu, (_, separator, letter) => separator + letter.toLocaleUpperCase("es-CO"));
const sentenceCaseName = (value = "") => { const text = String(value).trim().toLocaleLowerCase("es-CO"); return text ? text.charAt(0).toLocaleUpperCase("es-CO") + text.slice(1) : ""; };

const prettyDate = value => value ? new Date(value + "T12:00:00").toLocaleDateString("es-CO", {
  weekday:"long", day:"numeric", month:"long", year:"numeric"
}) : "Por confirmar";
const params = new URLSearchParams(location.search);
const code = params.get("codigo");

function setError(message) {
  app.innerHTML = '<section class="panel-card"><div class="error">' + escapeHtml(message) + '</div></section>';
}

async function loadInvitation() {
  if (!code) {
    app.innerHTML = `
      <section class="invite-card">
        <div class="invite-hero">
          <div class="eyebrow">Una dulce espera · 2027</div>
          <div class="bear-mark" aria-hidden="true">🧸</div>
          <h1>Baby Shower</h1>
          <div class="subtitle">Celebramos la llegada de</div>
          <h1>Matias</h1>
          <p class="muted">Esta invitación es personal. Ingresa mediante el enlace que recibiste.</p>
        </div>
      </section>`;
    return;
  }
  const { data, error } = await supabase.rpc("consultar_invitacion", { p_codigo: code });
  if (error) return setError("No fue posible consultar esta invitación. Verifica el enlace o contacta a los anfitriones.");
  if (!data || !data.invitacion) return setError("Este enlace no corresponde a una invitación válida.");
  const inv = data.invitacion;
  const evento = data.evento || {};
  const personas = Array.isArray(data.personas) ? data.personas : [];
  const allConfirmed = personas.length > 0 && personas.every(p => p.estado === "confirmado");
  const bogotaDate = new Intl.DateTimeFormat("en-CA", { timeZone:"America/Bogota", year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date());
  const deadlinePassed = bogotaDate > "2027-01-05";
  const greetingName = inv.nombre_invitacion || inv.nombre || "familia";
  const eventAddress = evento.direccion || "Casas del Prado, calle 168 # 65-50, Bogotá";
  app.innerHTML = `
    <section class="invite-card invitation-premium">
      <div class="invite-hero">
        <div class="floating-star star-one">✦</div><div class="floating-star star-two">✧</div>
        <div class="eyebrow">Una dulce espera · Una alegría para compartir</div>
        <div class="bear-mark" aria-hidden="true">🧸</div>
        <p class="script-line">Con mucha ilusión te invitamos a celebrar…</p>
        <h1>La llegada de</h1>
        <h1 class="baby-name">Matias Soto Herrera</h1>
        <div class="event-countdown">
          <div class="section-kicker">FALTAN PARA CELEBRAR JUNTOS</div>
          <div id="event-countdown-value" class="countdown-value"></div>
        </div>
        <div class="hero-flourish">♡ · ✦ · ♡</div>
      </div>
      <div class="invite-body">
        <p class="welcome">Hola ${escapeHtml(greetingName)},</p>
        <p class="invitation-message">Hay momentos que se esperan con el corazón lleno de amor. Muy pronto llegará nuestro pequeño Matias y queremos compartir contigo la alegría de esta nueva aventura. Tu compañía hará que este día sea aún más especial. Nos encantará abrazarte y celebrar juntos su llegada.</p>
        <div class="cover-diaper-note" role="note" aria-label="Información importante">
          <span class="cover-note-icon" aria-hidden="true">♡</span>
          <div><strong>IMPORTANTE</strong><p>Para celebrar con Matias, el cover será en pañales. 🧸💙</p></div>
        </div>
        <div class="event-grid">
          <div class="info"><small>✧ CUÁNDO</small><strong>${escapeHtml(prettyDate(evento.fecha || "2027-01-16"))}</strong><span>3:00 p. m.</span></div>
          <div class="info"><small>✧ DÓNDE</small><strong>Casas del Prado</strong><span>Salón comunal · Bogotá</span></div>
          <div class="info address-info" style="grid-column:1/-1"><small>Dirección del evento</small><strong class="address">${escapeHtml(eventAddress)}</strong><div class="map-actions"><a class="map-link google" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventAddress)}"><img class="map-logo google-logo" src="./assets/google-maps.png" alt="" aria-hidden="true"><span>Maps</span></a><a class="map-link waze" target="_blank" rel="noopener" href="https://waze.com/ul?q=${encodeURIComponent(eventAddress)}&navigate=yes"><img class="map-logo waze-logo" src="./assets/waze.png" alt="" aria-hidden="true"><span>Waze</span></a></div></div>
        </div>
        <div class="guest-list">
          
          <div class="guest-response-list">
            ${personas.length > 1
              ? `<div class="guest-response" data-person-ids="${escapeHtml(JSON.stringify(personas.map(p => p.id)))}"><span class="guest-response-name">${escapeHtml(removeEmojis(inv.nombre_invitacion || inv.nombre || greetingName))}</span><div class="guest-choice-group" role="group" aria-label="Confirmación de asistencia para toda la familia"><button type="button" class="guest-choice attend ${personas.every(p => p.estado === "confirmado") ? "is-selected" : ""}" data-state="confirmado" ${deadlinePassed ? "disabled" : ""}>Sí, asistiremos</button><button type="button" class="guest-choice decline ${personas.every(p => p.estado === "no_asiste") ? "is-selected" : ""}" data-state="no_asiste" ${deadlinePassed ? "disabled" : ""}>No podremos asistir</button></div></div>`
              : personas.map(p => `<div class="guest-response"><span class="guest-response-name">${escapeHtml(removeEmojis(p.nombre))}</span><div class="guest-choice-group" role="group" aria-label="Confirmación de ${escapeHtml(removeEmojis(p.nombre))}"><button type="button" class="guest-choice attend ${p.estado === "confirmado" ? "is-selected" : ""}" data-person-id="${escapeHtml(p.id)}" data-state="confirmado" ${deadlinePassed ? "disabled" : ""}>Sí, asistiré</button><button type="button" class="guest-choice decline ${p.estado === "no_asiste" ? "is-selected" : ""}" data-person-id="${escapeHtml(p.id)}" data-state="no_asiste" ${deadlinePassed ? "disabled" : ""}>No podré asistir</button></div></div>`).join("")}
          </div>
        </div>
        <div id="rsvp-status" aria-live="polite">
          ${personas.length && personas.every(p => p.estado && p.estado !== "pendiente") ? (() => { const allYes = personas.every(p => p.estado === "confirmado"); return '<div class="rsvp-success"><span class="rsvp-success-icon">♡</span><strong>' + (allYes ? '¡Qué alegría que nos acompañes!' : '¡Gracias por avisarnos!') + '</strong><span>' + (allYes ? 'Estamos felices de compartir este día contigo.' : 'Te enviaremos todo nuestro cariño ese día.') + '</span></div>'; })() : ""}
        </div>
        ${deadlinePassed ? "" : '<div class="confirmation-deadline-note" role="note"><span aria-hidden="true">♡</span><div><strong>¡Tu respuesta es muy importante!</strong><p>Confírmanos si nos acompañas antes del <strong>5 de enero de 2027</strong>. ¡Gracias por ayudarnos a preparar este día tan especial!</p></div></div>'}
        <div class="actions invitation-actions">
          <a class="button secondary" href="#regalos">Ver lista de regalos</a>
        </div>
        ${deadlinePassed ? '<div class="notice">El plazo de confirmación terminó el 5 de enero. ¡Gracias por tu cariño y por ser parte de esta dulce espera!</div>' : ""}
        <div id="feedback" aria-live="polite"></div>
        <p class="closing-note">Con todo nuestro cariño,<br><strong>La familia de Matias</strong> ♡</p>
      </div>
    </section>`;
  startEventCountdown();
  document.querySelectorAll(".guest-choice").forEach(button => button.addEventListener("click", async () => {
    const row = button.closest(".guest-response");
    row.querySelectorAll(".guest-choice").forEach(choice => choice.classList.remove("is-selected"));
    button.classList.add("is-selected");
    await saveInvitationResponses();
  }));
}

async function loadGiftCatalog() {
  if (!code) return setError("Abre la lista desde el enlace de tu invitación personalizada.");
  const { data, error } = await supabase.rpc("consultar_catalogo_regalos", { p_codigo: code });
  if (error || !data?.success) {
    const message = data?.mensaje || error?.message || "";
    return setError(message || "No fue posible cargar la lista de regalos. Intenta nuevamente.");
  }
  const gifts = Array.isArray(data.regalos) ? data.regalos : [];
  const selected = gifts.filter(g => g.seleccionado_por_mi);
  app.innerHTML = `
    <section class="panel-card gift-catalog-page">
      <div class="gift-catalog-heading">
        <div class="bear-mark" aria-hidden="true">🧸</div>
        <p class="section-kicker">BABY SHOWER DE MATÍAS</p>
        <h2>Detalles para Matias</h2>
        <p class="muted">Preparamos algunas ideas con mucho cariño.</p>
        <div class="gift-note"><span class="gift-note-heart" aria-hidden="true">♡</span><p>Si deseas regalarle algo diferente a Matias, puedes traerlo con mucho cariño. ¡Lo más bonito es compartir este día contigo! 💙</p></div>
        <a class="button secondary" href="./?codigo=${encodeURIComponent(code)}">Volver a mi invitación</a>
      </div>
      <div class="gift-my-selections">
        <h3>Tu detalle para Matias</h3>
        ${selected.length ? `<div class="gift-selected-list">${selected.map(g => { const photo = Array.isArray(g.image_urls) && g.image_urls.length ? g.image_urls[0] : g.image_url; return `<div class="gift-selected-item"><div class="gift-selected-thumb">${photo ? `<img src="${escapeHtml(photo)}" alt="" loading="lazy">` : '<span aria-hidden="true">🧸</span>'}</div><span class="gift-selected-name">${escapeHtml(sentenceCaseName(g.nombre))}</span><button class="gift-selected-remove" type="button" data-cancel-gift-id="${escapeHtml(g.id)}" data-gift-name="${escapeHtml(g.nombre)}" aria-label="Quitar ${escapeHtml(g.nombre)} de mis detalles" title="Quitar este detalle">×</button></div>`; }).join("")}</div>` : '<p class="muted">Aún no has elegido un detalle. Puedes escoger el que más te guste.</p>'}
      </div>
      <div class="gift-catalog-grid">
        ${gifts.map((g, index) => {
          const available = Number(g.disponibles || 0);
          const total = Number(g.cantidad_total || 0);
          const reserved = Number(g.reservados || 0);
          const mine = !!g.seleccionado_por_mi;
          const giftKey = removeEmojis(g.nombre).toUpperCase().trim();
          const unlimited = (giftKey.startsWith("ROPA DE 6") && giftKey.includes("ADELANTE")) || (giftKey.includes("LLUVIA") && giftKey.includes("SOBRES"));
          const defined = unlimited || total > 0;
          const soldOut = !unlimited && defined && available <= 0;
          const status = mine ? "Tu elección" : soldOut ? "Este detalle ya tiene quien lo regale" : "";
          const disabled = !defined || soldOut || mine;
          return `
          <article class="gift-card ${soldOut ? "is-reserved" : ""}">
            <div class="gift-image-wrap gift-carousel" data-gift-carousel="${escapeHtml(g.id)}">
              ${(() => { const photos = Array.isArray(g.image_urls) && g.image_urls.length ? g.image_urls : (g.image_url ? [g.image_url] : []); return photos.length ? `
                <img class="gift-carousel-image" src="${escapeHtml(photos[0])}" alt="${escapeHtml(sentenceCaseName(g.nombre))}" loading="lazy" decoding="async" fetchpriority="low">
                ${photos.length > 1 ? `<button class="gift-carousel-arrow prev" type="button" data-carousel-prev aria-label="Imagen anterior">‹</button><button class="gift-carousel-arrow next" type="button" data-carousel-next aria-label="Imagen siguiente">›</button><div class="gift-carousel-count">1 / ${photos.length}</div><div class="gift-carousel-dots">${photos.map((_,i) => `<button type="button" data-carousel-dot="${i}" class="${i===0?"active":""}" aria-label="Ver imagen ${i+1}"></button>`).join("")}</div>` : ""}` : '<div class="gift-image-placeholder" aria-hidden="true">🧸</div>'; })()}
              ${status ? `<span class="gift-status ${soldOut || mine ? "reserved" : "available"}">${status}</span>` : ""}
            </div>
            <div class="gift-card-body">
              <h3>${index + 1}. ${escapeHtml(sentenceCaseName(g.nombre))}</h3>
              <p class="gift-reference-note">Imagen de inspiración. Puedes regalar algo parecido si lo prefieres.</p>
              ${g.descripcion && !/^cantidad\s+sugerida\s*:\s*\d+\s*$/i.test(String(g.descripcion).trim()) ? `<p>${escapeHtml(g.descripcion)}</p>` : ""}
               
              ${mine ? '<button class="secondary gift-select-button gift-cancel-button" type="button" data-cancel-gift-id="' + escapeHtml(g.id) + '">Cambiar mi elección</button>' : '<button class="primary gift-select-button" type="button" data-gift-id="' + escapeHtml(g.id) + '" ' + (disabled ? "disabled" : "") + '>' + (soldOut ? "Esta idea ya fue elegida" : !defined ? "Próximamente" : "Elegir este detalle") + '</button>'}
            </div>
          </article>`;
        }).join("")}
      </div>
      <div id="gift-feedback" aria-live="polite"></div>
    </section>`;
  // Permite retirar una elección desde el resumen superior.
  document.querySelector(".gift-my-selections")?.addEventListener("click", event => {
    const remove = event.target.closest("[data-cancel-gift-id]");
    if (remove) cancelGiftReservation(remove.dataset.cancelGiftId, remove);
  });
  // Un solo controlador para todos los carruseles y botones: menos listeners y mejor respuesta móvil.
  const catalogGrid = document.querySelector(".gift-catalog-grid");
  const carouselState = new Map();
  gifts.forEach(gift => {
    const photos = Array.isArray(gift?.image_urls) && gift.image_urls.length ? gift.image_urls : (gift?.image_url ? [gift.image_url] : []);
    if (photos.length > 1) carouselState.set(String(gift.id), { photos, index: 0 });
  });
  const warmImage = src => {
    if (!src) return;
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  };
  // Avance automático, foto por foto, con pausa al interactuar con la tarjeta.
  const carouselTimers = [];
  catalogGrid?.querySelectorAll("[data-gift-carousel]").forEach(box => {
    const state = carouselState.get(String(box.dataset.giftCarousel));
    if (!state || state.photos.length < 2) return;
    let paused = false;
    box.addEventListener("mouseenter", () => { paused = true; });
    box.addEventListener("mouseleave", () => { paused = false; });
    box.addEventListener("focusin", () => { paused = true; });
    box.addEventListener("focusout", () => { paused = false; });
    box.addEventListener("touchstart", () => { paused = true; }, { passive: true });
    box.addEventListener("touchend", () => { window.setTimeout(() => { paused = false; }, 1800); }, { passive: true });
    const timer = window.setInterval(() => {
      if (!box.isConnected) { window.clearInterval(timer); return; }
      if (!paused) showCarousel(box, state.index + 1);
    }, 2500);
    carouselTimers.push(timer);
  });
  const showCarousel = (box, next) => {
    const state = carouselState.get(String(box.dataset.giftCarousel));
    if (!state) return;
    state.index = (next + state.photos.length) % state.photos.length;
    const image = box.querySelector(".gift-carousel-image");
    const src = state.photos[state.index];
    if (image.dataset.currentSrc !== src) {
      image.classList.add("is-changing");
      window.setTimeout(() => {
        if (!image.isConnected) return;
        image.dataset.currentSrc = src;
        image.src = src;
        window.requestAnimationFrame(() => image.classList.remove("is-changing"));
      }, 110);
    }
    const count = box.querySelector(".gift-carousel-count");
    if (count) count.textContent = (state.index + 1) + " / " + state.photos.length;
    box.querySelectorAll("[data-carousel-dot]").forEach((dot,i) => dot.classList.toggle("active", i === state.index));
    warmImage(state.photos[(state.index + 1) % state.photos.length]);
  };
  catalogGrid?.addEventListener("click", event => {
    const arrow = event.target.closest("[data-carousel-prev], [data-carousel-next], [data-carousel-dot]");
    if (arrow) {
      const box = arrow.closest("[data-gift-carousel]");
      const state = box && carouselState.get(String(box.dataset.giftCarousel));
      if (!state) return;
      if (arrow.hasAttribute("data-carousel-prev")) showCarousel(box, state.index - 1);
      else if (arrow.hasAttribute("data-carousel-next")) showCarousel(box, state.index + 1);
      else showCarousel(box, Number(arrow.dataset.carouselDot));
      return;
    }
    const reserve = event.target.closest("[data-gift-id]");
    if (reserve) { reserveGift(reserve.dataset.giftId, reserve); return; }
    const cancel = event.target.closest("[data-cancel-gift-id]");
    if (cancel) cancelGiftReservation(cancel.dataset.cancelGiftId, cancel);
  });
  // Gestos táctiles sencillos para cambiar fotos con el dedo.
  catalogGrid?.querySelectorAll("[data-gift-carousel]").forEach(box => {
    let startX = 0, startY = 0;
    box.addEventListener("touchstart", event => {
      const touch = event.changedTouches[0]; startX = touch.clientX; startY = touch.clientY;
    }, { passive: true });
    box.addEventListener("touchend", event => {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - startX, dy = touch.clientY - startY;
      if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const state = carouselState.get(String(box.dataset.giftCarousel));
      if (state) showCarousel(box, state.index + (dx < 0 ? 1 : -1));
    }, { passive: true });
  });
}

function showGiftConfirm({ title, message, confirmLabel = "Sí, elegir este detalle", image = "" }) {
  return new Promise(resolve => {
    const overlay = document.createElement("div");
    overlay.className = "gift-confirm-overlay";
    overlay.innerHTML = `
      <section class="gift-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="gift-confirm-title" aria-describedby="gift-confirm-message">
        <button class="gift-confirm-close" type="button" aria-label="Cerrar">×</button>
        <div class="gift-confirm-icon">${image ? '<img src="' + escapeHtml(image) + '" alt="">' : '<span aria-hidden="true">🧸</span>'}</div>
        <div class="gift-confirm-kicker">UN DETALLE LLENO DE CARIÑO</div>
        <h2 id="gift-confirm-title">${escapeHtml(title)}</h2>
        <p id="gift-confirm-message">${escapeHtml(message)}</p>
        <div class="gift-confirm-actions">
          <button class="gift-confirm-cancel" type="button">Ahora no</button>
          <button class="gift-confirm-accept" type="button">${escapeHtml(confirmLabel)}</button>
        </div>
      </section>`;
    document.body.appendChild(overlay);
    const finish = value => { overlay.classList.add("is-closing"); window.setTimeout(() => overlay.remove(), 160); resolve(value); };
    overlay.querySelector(".gift-confirm-close").addEventListener("click", () => finish(false));
    overlay.querySelector(".gift-confirm-cancel").addEventListener("click", () => finish(false));
    overlay.querySelector(".gift-confirm-accept").addEventListener("click", () => finish(true));
    overlay.addEventListener("click", event => { if (event.target === overlay) finish(false); });
    const onKey = event => { if (event.key === "Escape") { finish(false); document.removeEventListener("keydown", onKey); } };
    document.addEventListener("keydown", onKey);
    overlay.querySelector(".gift-confirm-accept").focus();
  });
}

async function cancelGiftReservation(giftId, button) {
  const giftName = button.dataset.giftName || button.closest(".gift-card")?.querySelector("h3")?.textContent || "este detalle";
  const accepted = await showGiftConfirm({ title: "¿Quieres cambiar tu detalle?", message: "Si lo quitas, este regalo volverá a estar disponible para otra familia.", confirmLabel: "Sí, quitar detalle" });
  if (!accepted) return;
  button.disabled = true;
  button.textContent = "Actualizando…";
  const { data, error } = await supabase.rpc("cancelar_reserva_regalo", { p_codigo: code, p_regalo_id: giftId });
  if (error || !data?.success) {
    await loadGiftCatalog();
    const feedback = document.querySelector("#gift-feedback");
    if (feedback) feedback.innerHTML = '<div class="error">' + escapeHtml(data?.mensaje || error?.message || "No fue posible modificar la reserva.") + '</div>';
    return;
  }
  await loadGiftCatalog();
  const feedback = document.querySelector("#gift-feedback");
  if (feedback) feedback.innerHTML = '<div class="notice">La reserva de ' + escapeHtml(data.regalo || "el regalo") + ' fue retirada. Ya puedes elegir otro producto.</div>';
}

function launchGiftCelebration() {
  const layer = document.createElement("div");
  layer.className = "gift-celebration-burst";
  layer.setAttribute("aria-hidden", "true");
  const pieces = ["♡","✦","🧸","✧","💙","♡","✦","🤍","🧸","✧","♡","✦","💫","♡"];
  pieces.forEach((symbol, index) => {
    const piece = document.createElement("span");
    piece.textContent = symbol;
    piece.style.setProperty("--angle", (index * (360 / pieces.length)) + "deg");
    piece.style.setProperty("--delay", (index % 4 * 24) + "ms");
    layer.appendChild(piece);
  });
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 1500);
}

async function reserveGift(giftId, button) {
  const giftName = button.closest(".gift-card")?.querySelector("h3")?.textContent || "este regalo";
  const photo = button.closest(".gift-card")?.querySelector(".gift-carousel-image")?.src || "";
  const accepted = await showGiftConfirm({ title: "¡Qué lindo detalle!", message: "¿Te gustaría regalar " + giftName + " a Matias? Tu elección quedará guardada para esta invitación.", confirmLabel: "Sí, elegir este regalo", image: photo });
  if (!accepted) return;
  button.disabled = true;
  button.textContent = "Guardando tu elección…";
  const { data, error } = await supabase.rpc("reservar_regalo", {
    p_codigo: code,
    p_regalo_id: giftId
  });
  if (error || !data?.success) {
    await loadGiftCatalog();
    const feedback = document.querySelector("#gift-feedback");
    if (feedback) feedback.innerHTML = '<div class="error">' + escapeHtml(data?.mensaje || error?.message || "No fue posible reservar el regalo.") + '</div>';
    return;
  }
  const selectedCard = button.closest(".gift-card");
  const selectedName = selectedCard?.querySelector("h3")?.textContent || data.regalo || "Tu detalle";
  const selectedPhoto = selectedCard?.querySelector(".gift-carousel-image")?.getAttribute("src") || "";
  selectedCard?.classList.add("gift-just-selected", "is-mine");
  const status = selectedCard?.querySelector(".gift-status");
  if (status) { status.textContent = "Tu elección"; status.className = "gift-status reserved"; }
  else if (selectedCard?.querySelector(".gift-image-wrap")) {
    const label = document.createElement("span");
    label.className = "gift-status reserved";
    label.textContent = "Tu elección";
    selectedCard.querySelector(".gift-image-wrap").appendChild(label);
  }
  button.className = "secondary gift-select-button gift-cancel-button";
  button.disabled = false;
  button.removeAttribute("disabled");
  button.removeAttribute("data-gift-id");
  button.dataset.cancelGiftId = String(giftId);
  button.dataset.giftName = selectedName;
  button.textContent = "Cambiar mi elección";
  const selectedList = document.querySelector(".gift-selected-list");
  const emptyText = document.querySelector(".gift-my-selections > .muted");
  if (emptyText) emptyText.remove();
  const item = document.createElement("div");
  item.className = "gift-selected-item";
  item.dataset.selectedGiftId = String(giftId);
  item.innerHTML = '<div class="gift-selected-thumb">' + (selectedPhoto ? '<img src="' + escapeHtml(selectedPhoto) + '" alt="" loading="lazy">' : '<span aria-hidden="true">🧸</span>') + '</div><span class="gift-selected-name">' + escapeHtml(sentenceCaseName(selectedName)) + '</span><button class="gift-selected-remove" type="button" data-cancel-gift-id="' + escapeHtml(giftId) + '" data-gift-name="' + escapeHtml(selectedName) + '" aria-label="Quitar ' + escapeHtml(selectedName) + ' de mis detalles" title="Quitar este detalle">×</button>';
  if (selectedList) selectedList.appendChild(item);
  else {
    const list = document.createElement("div");
    list.className = "gift-selected-list";
    list.appendChild(item);
    document.querySelector(".gift-my-selections")?.appendChild(list);
  }
  launchGiftCelebration();
  const feedback = document.querySelector("#gift-feedback");
  if (feedback) feedback.innerHTML = '<div class="gift-celebration-message"><span aria-hidden="true">♡ ✦ 🧸 ✦ ♡</span><strong>¡Qué bonito detalle!</strong><span>' + escapeHtml(data.regalo || selectedName) + ' será parte de esta dulce celebración.</span></div>';
}

function startEventCountdown() {
  // 16 de enero de 2027, 3:00 p. m. en Bogotá (UTC-5).
  const target = new Date("2027-01-16T20:00:00Z").getTime();
  const node = document.querySelector("#event-countdown-value");
  if (!node) return;
  const update = () => {
    const remaining = Math.max(0, target - Date.now());
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    node.textContent = remaining === 0
      ? "¡Llegó el gran día!"
      : days + " días · " + hours + " horas · " + minutes + " minutos · " + seconds + " segundos";
  };
  update();
  window.setInterval(update, 1000);
}

async function saveInvitationResponses() {
  const button = document.querySelector("#save-responses");
  const feedback = document.querySelector("#feedback");
  const statusPanel = document.querySelector("#rsvp-status");
  const rows = [...document.querySelectorAll(".guest-response")];
  const respuestas = rows.flatMap(row => {
    const selected = row.querySelector(".guest-choice.is-selected");
    const estado = selected?.dataset.state || "pendiente";
    const personIds = row.dataset.personIds ? JSON.parse(row.dataset.personIds) : [row.querySelector(".guest-choice")?.dataset.personId];
    return personIds.filter(Boolean).map(id => ({ id, estado }));
  });
  if (!respuestas.length) {
    feedback.innerHTML = '<div class="error">No encontramos integrantes para actualizar.</div>';
    return;
  }
  if (button) { button.disabled = true; button.textContent = "Guardando…"; }
  const { data, error } = await supabase.rpc("guardar_respuestas_invitacion", {
    p_codigo: code,
    p_respuestas: respuestas
  });
  if (error || !data?.success) {
    if (button) { button.disabled = false; button.textContent = "Guardar respuestas"; }
    const errorMessage = data?.mensaje || error?.message || "No pudimos guardar las respuestas. Inténtalo nuevamente.";
    feedback.innerHTML = '<div class="error">' + escapeHtml(errorMessage) + '</div>';
    return;
  }
  const chosen = respuestas.every(r => r.estado === "confirmado");
  if (statusPanel) statusPanel.innerHTML = '<div class="rsvp-success"><span class="rsvp-success-icon">♡</span><strong>' + (chosen ? '¡Qué alegría que nos acompañes!' : '¡Gracias por avisarnos!') + '</strong><span>' + (chosen ? 'Estamos felices de compartir este día contigo.' : 'Te enviaremos todo nuestro cariño ese día.') + '</span></div>';
  if (feedback) feedback.innerHTML = "";
  if (button) { button.textContent = "¡Respuesta guardada!"; button.classList.add("rsvp-saved"); }
  const celebration = document.createElement("div");
  celebration.className = "rsvp-celebration";
  celebration.setAttribute("aria-hidden", "true");
  ["♡","✦","🧸","♡","✧","💙","♡","✦","🧸","♡","✧","💙"].forEach((symbol, index) => {
    const piece = document.createElement("span");
    piece.textContent = symbol;
    piece.style.left = (5 + index * 8) + "%";
    piece.style.animationDelay = (index * 55) + "ms";
    celebration.appendChild(piece);
  });
  document.body.appendChild(celebration);
  window.setTimeout(() => { celebration.remove(); }, 2100);
}

function renderLogin() {
  app.innerHTML = `
    <section class="panel-card">
      <h2>Panel de administración</h2>
      <p class="muted">Ingresa con la cuenta autorizada para gestionar las invitaciones.</p>
      <form class="form" id="login-form">
        <label>Correo electrónico<input type="email" id="email" autocomplete="username" required value="sotofaiber@gmail.com"></label>
        <label>Contraseña<input type="password" id="password" autocomplete="current-password" required></label>
        <button class="primary" type="submit">Ingresar</button>
        <div id="login-feedback" aria-live="polite"></div>
      </form>
    </section>`;
  document.querySelector("#login-form").addEventListener("submit", signIn);
}

async function signIn(event) {
  event.preventDefault();
  const feedback = document.querySelector("#login-feedback");
  feedback.textContent = "Verificando acceso…";
  const { error } = await supabase.auth.signInWithPassword({
    email: document.querySelector("#email").value.trim(),
    password: document.querySelector("#password").value
  });
  if (error) {
    feedback.innerHTML = '<div class="error">No fue posible iniciar sesión. Revisa el correo y la contraseña.</div>';
    return;
  }
  await loadAdmin();
}

async function loadAdmin() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return renderLogin();
  // Verificar el permiso mediante una función SECURITY DEFINER.
  // Evita depender de una consulta directa a admin_users desde el navegador.
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || isAdmin !== true) {
    const detail = adminError
      ? "Error al consultar is_admin: " + adminError.message + " (" + (adminError.code || "sin código") + ")"
      : "La función is_admin devolvió: " + JSON.stringify(isAdmin) + ". UID autenticado: " + user.id;
    await supabase.auth.signOut();
    return setError("No se pudo validar el acceso de administrador. " + detail);
  }
  const [summaryResult, invitationsResult, guestsResult, giftsResult, giftReservationsResult] = await Promise.all([
    supabase.rpc("admin_resumen_evento"),
    supabase.from("invitaciones").select("id,nombre_invitacion,codigo,tipo,estado,telefono_whatsapp,estado_envio,fecha_envio").order("nombre_invitacion"),
    supabase.from("invitados").select("id,invitacion_id,nombre,estado,relacion").order("nombre"),
    supabase.from("regalos").select("id,nombre,descripcion,categoria,estado,cantidad_total,image_url,image_urls").order("nombre"),
    supabase.rpc("admin_resumen_reservas_regalos")
  ]);
  const fail = [summaryResult, invitationsResult, guestsResult, giftsResult, giftReservationsResult].find(r => r.error);
  if (fail) return setError("No se pudieron cargar los datos del panel. " + (fail.error?.message || ""));
  const s = summaryResult.data || {};
  const invitations = invitationsResult.data || [];
  const guests = guestsResult.data || [];
  const gifts = giftsResult.data || [];
  const giftReservations = giftReservationsResult.data?.reservas || [];
  const enviados = invitations.filter(i => i.estado_envio === "enviado").length;
  const pendientesEnvio = invitations.filter(i => i.estado_envio !== "enviado" && !!i.telefono_whatsapp).length;
  const sinTelefono = invitations.filter(i => !i.telefono_whatsapp).length;
  const totalPersonas = guests.length;
  const confirmadosPersonas = guests.filter(g => g.estado === "confirmado").length;
  const pendientesPersonas = guests.filter(g => !g.estado || g.estado === "pendiente").length;
  const noAsistenPersonas = guests.filter(g => g.estado === "no_asiste").length;
  const porcentajeConfirmado = totalPersonas ? Math.round(confirmadosPersonas / totalPersonas * 100) : 0;
  const porcentajePendiente = totalPersonas ? Math.round(pendientesPersonas / totalPersonas * 100) : 0;
  const porcentajeNoAsiste = totalPersonas ? Math.round(noAsistenPersonas / totalPersonas * 100) : 0;
  window.__matiasAdmin = { invitations, guests, gifts };
  app.innerHTML = `
    <section class="panel-card admin-panel" style="width:min(100%,1320px)">
      <div class="toolbar"><div><h2>Panel de Matias</h2><div class="muted">Sesión: ${escapeHtml(user.email)}</div></div><button class="secondary" id="logout">Cerrar sesión</button></div>
      <nav class="admin-section-tabs" aria-label="Secciones del panel">
        <button type="button" class="admin-tab is-active" data-admin-tab="guests"><span>♙</span> Invitados</button>
        <button type="button" class="admin-tab" data-admin-tab="gifts"><span>🎁</span> Regalos</button>
        <button type="button" class="admin-tab" data-admin-tab="reservations"><span>▣</span> Reservas <small>${giftReservations.length}</small></button>
      </nav>
      <div class="stats">
        <button class="stat" type="button" data-filter="confirmado"><strong>${confirmadosPersonas}</strong><span>Confirmados</span></button>
        <button class="stat" type="button" data-filter="pendiente"><strong>${pendientesPersonas}</strong><span>Pendientes</span></button>
        <button class="stat" type="button" data-filter="no_asiste"><strong>${noAsistenPersonas}</strong><span>No asistirán</span></button>
        <button class="stat" type="button" data-filter="all"><strong>${totalPersonas}</strong><span>Total de personas</span></button>
        <button class="stat" type="button" data-filter="enviado"><strong>${enviados}</strong><span>WhatsApp enviados</span></button>
        <button class="stat" type="button" data-filter="envio_pendiente"><strong>${pendientesEnvio}</strong><span>Listos por enviar</span></button>
        <button class="stat" type="button" data-filter="sin_telefono"><strong>${sinTelefono}</strong><span>Sin teléfono</span></button>
      </div>
      <section class="attendance-summary" aria-label="Resumen de asistencia">
        <div class="attendance-heading">
          <div><h3>Resumen de asistencia</h3><p>Estado actualizado de todas las personas invitadas</p></div>
          <strong>${porcentajeConfirmado}% confirmados</strong>
        </div>
        <div class="attendance-bar" role="img" aria-label="${confirmadosPersonas} confirmados, ${pendientesPersonas} pendientes y ${noAsistenPersonas} no asistirán">
          <span class="bar-confirmed" style="width:${porcentajeConfirmado}%"></span>
          <span class="bar-pending" style="width:${porcentajePendiente}%"></span>
          <span class="bar-absent" style="width:${porcentajeNoAsiste}%"></span>
        </div>
        <div class="attendance-legend">
          <div><span class="legend-dot confirmed-dot"></span><strong>${confirmadosPersonas}</strong><small>Confirmados</small></div>
          <div><span class="legend-dot pending-dot"></span><strong>${pendientesPersonas}</strong><small>Pendientes</small></div>
          <div><span class="legend-dot absent-dot"></span><strong>${noAsistenPersonas}</strong><small>No asistirán</small></div>
          <div><span class="legend-dot total-dot"></span><strong>${totalPersonas}</strong><small>Total personas</small></div>
        </div>
        <div class="send-summary">
          <span><strong>${enviados}</strong> invitaciones enviadas</span>
          <span><strong>${pendientesEnvio}</strong> listas por enviar</span>
          <span><strong>${sinTelefono}</strong> sin teléfono</span>
        </div>
      </section>
      <div class="toolbar"><h3>Personas invitadas</h3><div class="admin-toolbar-actions"><button class="secondary" id="export-attendance" type="button">Descargar informe CSV</button><button class="primary" id="add-guest" type="button">＋ Agregar invitado</button><input id="search" type="search" placeholder="Buscar persona o familia…"></div></div>
      <div class="table-wrap">
        <table><thead><tr><th>Nombre en la invitación</th><th>Integrantes</th><th>Asistencia</th><th>WhatsApp</th><th>Enviar a WhatsApp</th><th>Envío</th><th>Gestionar</th></tr></thead><tbody id="guest-rows"></tbody></table>
      </div>
      </div>
      <div class="admin-tab-panel" data-admin-panel="gifts">
      <div class="toolbar"><h3>Regalos (${gifts.length})</h3><button class="primary" id="add-gift" type="button">＋ Agregar</button></div>
      <div class="table-wrap gift-admin-wrap" id="gifts-table"><table class="gift-admin-table"><thead><tr><th>Foto</th><th>Nombre <small>(doble clic para editar)</small></th><th>Total</th><th>Reserv.</th><th>Disp.</th><th>Acciones</th></tr></thead><tbody>${gifts.map(g => { const total = Number(g.cantidad_total || 0); const reserved = giftReservations.filter(r => r.regalo_id === g.id).length; const imgs = g.image_urls?.length ? g.image_urls : (g.image_url ? [g.image_url] : []); return `<tr><td>${imgs[0] ? '<img class="admin-gift-thumb" src="' + escapeHtml(imgs[0]) + '" alt="">' : "🧸"}</td><td><span class="gift-name-edit" data-inline-gift-name="${g.id}" title="Doble clic para cambiar el nombre">${escapeHtml(sentenceCaseName(removeEmojis(g.nombre)))}</span><small>${escapeHtml(g.categoria || "")}</small></td><td>${total || "—"}</td><td>${reserved}</td><td>${total ? Math.max(0,total-reserved) : "—"}</td><td><div class="gift-row-actions"><button class="small-btn secondary" data-gift-photos="${g.id}" type="button">Fotos ${imgs.length ? "(" + imgs.length + ")" : ""}</button><button class="small-btn secondary" data-edit-gift="${g.id}" type="button">Más</button><button class="small-btn danger" data-delete-gift="${g.id}" type="button" ${reserved ? "disabled title='Tiene reservas'" : ""}>×</button></div></td></tr>`; }).join("")}</tbody></table></div>
      <div id="gift-admin-feedback" aria-live="polite"></div>
      </div>
      <div class="admin-tab-panel" data-admin-panel="reservations">
      <div class="toolbar"><h3>Regalos reservados (${giftReservations.length})</h3></div>
      <div class="table-wrap" id="gift-reservations-table"><table><thead><tr><th>Regalo</th><th>Familia / invitación</th><th>Fecha de selección</th></tr></thead><tbody>${giftReservations.map(r => `<tr><td>${escapeHtml(r.regalo)}</td><td>${escapeHtml(r.invitacion)}</td><td>${r.fecha ? escapeHtml(new Date(r.fecha).toLocaleString("es-CO")) : "—"}</td></tr>`).join("") || '<tr><td colspan="3">Todavía no hay regalos reservados.</td></tr>'}</tbody></table></div>
      </div>
    </section>`;
  document.querySelector("#logout").addEventListener("click", async () => { await supabase.auth.signOut(); renderLogin(); });
  document.querySelectorAll("[data-admin-tab]").forEach(tab => tab.addEventListener("click", () => {
    const target = tab.dataset.adminTab;
    document.querySelectorAll("[data-admin-tab]").forEach(item => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-admin-panel]").forEach(panel => {
      const active = panel.dataset.adminPanel === target;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }));
  document.querySelectorAll("[data-admin-panel]").forEach(panel => { panel.hidden = panel.dataset.adminPanel !== "guests"; });

  document.querySelector("#add-guest").addEventListener("click", addGuestFlow);
  document.querySelector("#add-gift").addEventListener("click", () => editGiftFlow());
  document.querySelectorAll("[data-edit-gift]").forEach(b => b.addEventListener("click", () => editGiftFlow(gifts.find(g => g.id === b.dataset.editGift))));
  document.querySelectorAll("[data-delete-gift]").forEach(b => b.addEventListener("click", () => deleteGift(b.dataset.deleteGift)));
  document.querySelectorAll("[data-inline-gift-name]").forEach(node => node.addEventListener("dblclick", () => inlineEditGiftName(node)));
  document.querySelectorAll("[data-gift-photos]").forEach(b => b.addEventListener("click", () => uploadGiftPhotos(b.dataset.giftPhotos)));
  document.querySelector("#export-attendance").addEventListener("click", exportAttendanceCsv);
  document.querySelector("#search").addEventListener("input", renderGuestRows);
  document.querySelectorAll("[data-filter]").forEach(card => card.addEventListener("click", () => {
    const guestsTab = document.querySelector('[data-admin-tab="guests"]');
    if (guestsTab && !guestsTab.classList.contains("is-active")) guestsTab.click();
    const filter = card.dataset.filter;
    window.__matiasGuestFilter = filter === "all" ? "all" : (window.__matiasGuestFilter === filter ? "all" : filter);
    document.querySelectorAll("[data-filter]").forEach(item => item.classList.toggle("active", item.dataset.filter === window.__matiasGuestFilter));
    renderGuestRows();
  }));
  renderGuestRows();
}




async function inlineEditGiftName(node) {
  const oldName = node.textContent.trim();
  const input = document.createElement("input"); input.className = "gift-name-input"; input.value = oldName; input.maxLength = 120;
  node.replaceWith(input); input.focus(); input.select(); let done = false;
  const save = async () => { if (done) return; done = true; const value = input.value.trim(); if (!value || value === oldName) return loadAdmin(); input.disabled = true;
    const { error } = await supabase.from("regalos").update({ nombre: value }).eq("id", node.dataset.inlineGiftName);
    if (error) alert("No se pudo cambiar el nombre: " + error.message); await loadAdmin(); };
  input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); save(); } if (e.key === "Escape") { done = true; loadAdmin(); } });
  input.addEventListener("blur", save);
}
async function uploadGiftPhotos(giftId) {
  const gift = (window.__matiasAdmin?.gifts || []).find(g => g.id === giftId);
  if (!gift) return;
  const currentUrls = [...(gift.image_urls || (gift.image_url ? [gift.image_url] : []))];
  const overlay = document.createElement("div");
  overlay.className = "gift-photo-manager-backdrop";
  overlay.innerHTML = `
    <section class="gift-photo-manager" role="dialog" aria-modal="true" aria-label="Administrar fotografías">
      <div class="gift-photo-manager-head"><div><small>CATÁLOGO DE MATÍAS</small><h3>Fotografías del regalo</h3><p>${escapeHtml(gift.nombre)}</p></div><button type="button" class="gift-photo-close" aria-label="Cerrar">×</button></div>
      <p class="gift-photo-help">Selecciona las fotografías que quieras eliminar. Las demás se conservarán.</p>
      <div class="gift-photo-manager-grid">
        ${currentUrls.length ? currentUrls.map((url,index) => `<label class="gift-photo-choice"><img src="${escapeHtml(url)}" alt="Fotografía ${index+1}" loading="lazy" decoding="async"><span><input type="checkbox" value="${index}"> Eliminar foto ${index+1}</span></label>`).join("") : '<p class="muted">Este regalo todavía no tiene fotografías.</p>'}
      </div>
      <div class="gift-photo-manager-actions"><button type="button" class="secondary gift-photo-close">Cerrar</button><button type="button" class="secondary gift-photo-add">＋ Agregar fotos</button><button type="button" class="danger gift-photo-delete" ${currentUrls.length ? "" : "disabled"}>Eliminar seleccionadas</button></div>
      <p class="gift-photo-manager-status" aria-live="polite"></p>
    </section>`;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelectorAll(".gift-photo-close").forEach(button => button.addEventListener("click", close));
  overlay.addEventListener("click", event => { if (event.target === overlay) close(); });
  overlay.querySelector(".gift-photo-add").addEventListener("click", () => {
    close();
    addGiftPhotos(giftId);
  });
  overlay.querySelector(".gift-photo-delete").addEventListener("click", async buttonEvent => {
    const button = buttonEvent.currentTarget;
    const indexes = [...overlay.querySelectorAll('input[type="checkbox"]:checked')].map(input => Number(input.value));
    if (!indexes.length) return alert("Selecciona al menos una fotografía para eliminar.");
    if (!confirm("¿Eliminar " + indexes.length + " fotografía(s) seleccionada(s)? Esta acción también las borrará de Supabase Storage.")) return;
    button.disabled = true; button.textContent = "Eliminando…";
    const remaining = currentUrls.filter((_,index) => !indexes.includes(index));
    const bucket = supabase.storage.from("regalos-matias");
    const paths = indexes.map(index => {
      const marker = "/storage/v1/object/public/regalos-matias/";
      const url = currentUrls[index];
      const position = url.indexOf(marker);
      return position >= 0 ? decodeURIComponent(url.slice(position + marker.length).split("?")[0]) : null;
    }).filter(Boolean);
    const status = overlay.querySelector(".gift-photo-manager-status");
    if (paths.length) {
      const { error: storageError } = await bucket.remove(paths);
      if (storageError) {
        button.disabled = false; button.textContent = "Eliminar seleccionadas";
        status.textContent = "No se pudieron borrar los archivos: " + storageError.message;
        return;
      }
    }
    const { error } = await supabase.from("regalos").update({ image_urls: remaining, image_url: remaining[0] || null }).eq("id", giftId);
    if (error) {
      button.disabled = false; button.textContent = "Eliminar seleccionadas";
      status.textContent = "Los archivos se borraron, pero no se pudo actualizar el registro: " + error.message;
      return;
    }
    close();
    await loadAdmin();
    const msg = document.querySelector("#gift-admin-feedback");
    if (msg) msg.innerHTML = '<div class="notice">Fotografías seleccionadas eliminadas correctamente.</div>';
  });
}
async function addGiftPhotos(giftId) {
  const gift = (window.__matiasAdmin?.gifts || []).find(g => g.id === giftId);
  if (!gift) return;
  const picker = document.createElement("input");
  picker.type = "file"; picker.accept = "image/jpeg,image/png,image/webp"; picker.multiple = true;
  picker.addEventListener("change", async () => {
    const files = [...picker.files]; if (!files.length) return;
    if (files.some(file => file.size > 5 * 1024 * 1024)) return alert("Cada imagen debe pesar máximo 5 MB.");
    const urls = [...(gift.image_urls || (gift.image_url ? [gift.image_url] : []))];
    const feedback = document.querySelector("#gift-admin-feedback");
    if (feedback) feedback.innerHTML = '<div class="notice">Subiendo fotografías…</div>';
    for (const file of files) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = giftId + "/" + crypto.randomUUID() + "." + ext;
      const { error } = await supabase.storage.from("regalos-matias").upload(path,file,{upsert:false,contentType:file.type});
      if (error) return alert("No se pudo subir " + file.name + ": " + error.message);
      urls.push(supabase.storage.from("regalos-matias").getPublicUrl(path).data.publicUrl);
    }
    const { error } = await supabase.from("regalos").update({image_urls:urls,image_url:urls[0]||null}).eq("id",giftId);
    if (error) return alert("No se pudieron asociar las imágenes: " + error.message);
    await loadAdmin();
    const msg = document.querySelector("#gift-admin-feedback");
    if (msg) msg.innerHTML = '<div class="notice">Fotografías agregadas correctamente.</div>';
  });
  picker.click();
}
async function editGiftFlow(gift = null) {
  const name = prompt("Nombre del regalo:", gift?.nombre || "");
  if (name === null) return;
  if (!name.trim()) return alert("Escribe el nombre del regalo.");
  const description = prompt("Descripción:", gift?.descripcion || "") ;
  if (description === null) return;
  const category = prompt("Categoría:", gift?.categoria || "") ;
  if (category === null) return;
  const quantityText = prompt("Cantidad total disponible (número entero):", String(gift?.cantidad_total ?? 1));
  if (quantityText === null) return;
  const quantity = Number(quantityText);
  if (!Number.isInteger(quantity) || quantity < 1) return alert("La cantidad debe ser un número entero mayor que cero.");

  const picker = document.createElement("input");
  picker.type = "file";
  picker.accept = "image/jpeg,image/png,image/webp";
  picker.multiple = true;
  const choose = confirm("¿Deseas agregar fotografías ahora?\n\nAceptar: seleccionar una o varias imágenes.\nCancelar: guardar sin agregar imágenes.");
  let files = [];
  if (choose) {
    const selected = await new Promise(resolve => {
      picker.addEventListener("change", () => resolve([...picker.files]));
      picker.click();
    });
    files = selected;
  }
  const feedback = document.querySelector("#gift-admin-feedback");
  if (feedback) feedback.innerHTML = '<div class="notice">Guardando regalo…</div>';
  const payload = { nombre: name.trim(), descripcion: description.trim(), categoria: category.trim(), cantidad_total: quantity };
  let giftId = gift?.id;
  if (giftId) {
    const { error } = await supabase.from("regalos").update(payload).eq("id", giftId);
    if (error) return alert("No se pudo actualizar el regalo: " + error.message);
  } else {
    const { data, error } = await supabase.from("regalos").insert(payload).select("id").single();
    if (error) return alert("No se pudo crear el regalo: " + error.message);
    giftId = data.id;
  }
  const uploaded = [...(gift?.image_urls || (gift?.image_url ? [gift.image_url] : []))];
  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) return alert("La imagen " + file.name + " supera el límite de 5 MB.");
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = giftId + "/" + crypto.randomUUID() + "." + ext;
    const { error } = await supabase.storage.from("regalos-matias").upload(path, file, { upsert: false, contentType: file.type });
    if (error) return alert("El regalo se guardó, pero falló la carga de una imagen: " + error.message);
    const { data: publicData } = supabase.storage.from("regalos-matias").getPublicUrl(path);
    uploaded.push(publicData.publicUrl);
  }
  const { error: imageError } = await supabase.from("regalos").update({
    image_urls: uploaded,
    image_url: uploaded[0] || null
  }).eq("id", giftId);
  if (imageError) return alert("El regalo se guardó, pero no se pudieron asociar las imágenes: " + imageError.message);
  await loadAdmin();
  const msg = document.querySelector("#gift-admin-feedback");
  if (msg) msg.innerHTML = '<div class="notice">El regalo se guardó correctamente.</div>';
}

async function deleteGift(giftId) {
  const gift = (window.__matiasAdmin?.gifts || []).find(g => g.id === giftId);
  if (!gift) return;
  if (!confirm('¿Eliminar definitivamente "' + gift.nombre + '"? Esta acción no se puede deshacer.')) return;
  const { count, error: countError } = await supabase.from("reservas_regalos").select("id", { count: "exact", head: true }).eq("regalo_id", giftId);
  if (countError) return alert("No se pudo verificar si tiene reservas: " + countError.message);
  if (count > 0) return alert("No se puede eliminar este regalo porque tiene " + count + " reserva(s). Primero deben cancelarse desde la gestión de reservas.");
  const { error } = await supabase.from("regalos").delete().eq("id", giftId);
  if (error) return alert("No se pudo eliminar el regalo: " + error.message);
  await loadAdmin();
  const feedback = document.querySelector("#gift-admin-feedback");
  if (feedback) feedback.innerHTML = '<div class="notice">El regalo fue eliminado.</div>';
}

function exportAttendanceCsv() {
  const { invitations, guests } = window.__matiasAdmin || {};
  if (!Array.isArray(guests) || !guests.length) {
    return alert("No hay personas invitadas para exportar.");
  }
  const invitationMap = new Map((invitations || []).map(item => [String(item.id), item]));
  const rows = [
    ["Familia / invitación", "Nombre de la persona", "Tipo", "Asistencia", "Teléfono WhatsApp", "Estado de envío", "Enlace personalizado"]
  ];
  guests.forEach(person => {
    const invitation = invitationMap.get(String(person.invitacion_id)) || {};
    const state = person.estado === "confirmado" ? "Confirmado" :
      person.estado === "no_asiste" ? "No asistirá" : "Pendiente";
    rows.push([
      invitation.nombre_invitacion || "",
      person.nombre || "",
      invitation.tipo || "",
      state,
      invitation.telefono_whatsapp || "",
      invitation.estado_envio === "enviado" ? "Enviado" : "Pendiente",
      invitation.codigo ? invitationUrl(invitation) : ""
    ]);
  });
  const csvCell = value => '"' + String(value ?? "").replace(/"/g, '""') + '"';
  const csv = "\uFEFF" + rows.map(row => row.map(csvCell).join(";")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "Asistencia_Baby_Shower_Matias.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function renderInvitationRows() {
  const { invitations } = window.__matiasAdmin;
  const q = document.querySelector("#invite-search").value.toLowerCase();
  const rows = invitations.filter(i => (i.nombre_invitacion || "").toLowerCase().includes(q));
  document.querySelector("#invitation-rows").innerHTML = rows.map(i =>
    "<tr><td><input data-invite-name=\"" + i.id + "\" value=\"" + escapeHtml(i.nombre_invitacion || "") + "\" aria-label=\"Nombre de invitación\"></td><td>" +
    escapeHtml(i.tipo || "—") + "</td><td>" + escapeHtml(i.estado || "pendiente") +
    "</td><td><button class=\"small-btn secondary\" data-save-invite=\"" + i.id + "\">Guardar nombre</button></td></tr>"
  ).join("");
  document.querySelectorAll("[data-save-invite]").forEach(button => button.addEventListener("click", () => {
    const input = document.querySelector('[data-invite-name="' + button.dataset.saveInvite + '"]');
    updateInvitationName(button.dataset.saveInvite, input.value.trim());
  }));
}

function renderGuestRows() {
  const { invitations, guests } = window.__matiasAdmin;
  const q = document.querySelector("#search").value.toLocaleLowerCase("es");
  const inviteMap = new Map(invitations.map(i => [String(i.id), i]));
  const groups = new Map();

  guests.forEach(g => {
    const key = g.invitacion_id ? String(g.invitacion_id) : "sin-invitacion-" + g.id;
    if (!groups.has(key)) groups.set(key, { invitation: inviteMap.get(String(g.invitacion_id)) || {}, guests: [] });
    groups.get(key).guests.push(g);
  });

  const activeFilter = window.__matiasGuestFilter || "all";
  const filtered = [...groups.entries()].filter(([key, group]) => {
    const isVirtual = String(group.invitation.tipo || "").toLowerCase().includes("virtual");
    if (activeFilter === "virtual" && !isVirtual) return false;
    if (activeFilter === "presencial" && isVirtual) return false;
    if (["confirmado", "pendiente", "no_asiste"].includes(activeFilter) && !group.guests.some(g => g.estado === activeFilter)) return false;
    if (activeFilter === "enviado" && group.invitation.estado_envio !== "enviado") return false;
    if (activeFilter === "envio_pendiente" && (group.invitation.estado_envio === "enviado" || !group.invitation.telefono_whatsapp)) return false;
    if (activeFilter === "sin_telefono" && group.invitation.telefono_whatsapp) return false;
    const label = group.invitation.nombre_invitacion || group.guests.map(g => g.nombre).join(" ");
    return (label + " " + group.guests.map(g => g.nombre).join(" ")).toLocaleLowerCase("es").includes(q);
  });

  document.querySelector("#guest-rows").innerHTML = filtered.map(([key, group]) => {
    const inv = group.invitation;
    const members = group.guests;
    const confirmed = members.filter(g => g.estado === "confirmado").length;
    const absent = members.filter(g => g.estado === "no_asiste").length;
    const pending = members.length - confirmed - absent;
    const label = inv.nombre_invitacion || members[0]?.nombre || "Invitación";
    const singular = members.length === 1;
    const status = singular
      ? (confirmed === 1 ? "Confirmado" : absent === 1 ? "No asiste" : "Pendiente")
      : confirmed === members.length ? "Todos confirmados"
      : absent === members.length ? "Ninguno asistirá"
      : confirmed + absent === 0 ? "Todos pendientes" : "Confirmación parcial";
    const attendanceDetail = [
      confirmed + (confirmed === 1 ? " confirmado" : " confirmados"),
      pending + (pending === 1 ? " pendiente" : " pendientes"),
      absent + (absent === 1 ? " no asiste" : " no asisten")
    ].join(" · ");
    const statusClass = confirmed === members.length ? "confirmado"
      : absent === members.length ? "no_asiste"
      : confirmed + absent === 0 ? "pendiente" : "parcial";
    const codeAttr = escapeHtml(inv.codigo || "");
    const details = members.map(g => {
      const stateLabel = g.estado === "confirmado" ? "Confirmado" : g.estado === "no_asiste" ? "No asiste" : "Pendiente";
      return `<div class="family-member">
        <span class="family-member-name">${escapeHtml(sentenceCaseName(removeEmojis(g.nombre)))}</span>
        <span class="member-state">${stateLabel}</span>
        <div class="row-actions">
          <button class="small-btn secondary" type="button" data-edit-guest="${g.id}" title="Editar nombre">Editar</button>
          <button class="small-btn icon-btn state-confirmado ${g.estado === "confirmado" ? "is-active" : ""}" title="Confirmar" aria-label="Confirmar" data-id="${g.id}" data-state="confirmado">✓</button>
          <button class="small-btn icon-btn state-no-asiste ${g.estado === "no_asiste" ? "is-active" : ""}" title="No asiste" aria-label="No asiste" data-id="${g.id}" data-state="no_asiste">×</button>
          <button class="small-btn icon-btn state-pendiente ${g.estado === "pendiente" ? "is-active" : ""}" title="Pendiente" aria-label="Pendiente" data-id="${g.id}" data-state="pendiente">◷</button>
          <button class="small-btn danger" type="button" data-remove-guest="${g.id}" title="Quitar integrante">Quitar</button>
        </div>
      </div>`;
    }).join("");
    return `<tr class="family-summary">
      <td class="invitation-name-cell"><button type="button" class="invitation-edit-trigger" data-edit-invitation="${inv.id || ""}" title="Editar nombre que aparece en la invitación"><span>${escapeHtml(titleCaseName(removeEmojis(inv.nombre_invitacion || label)))}</span><span class="edit-pencil" aria-hidden="true">✎</span></button></td>
      <td>${members.length}</td>
      <td><span class="status ${statusClass}">${status}</span><small class="group-count">${attendanceDetail}</small></td>
      <td><button class="small-btn secondary" type="button" data-edit-phone="${inv.id || ""}">${inv.telefono_whatsapp ? escapeHtml(inv.telefono_whatsapp) : "＋ Añadir número"}</button></td>
      <td><button class="small-btn secondary whatsapp-send-btn" type="button" data-whatsapp="${escapeHtml(inv.id || "")}" aria-label="Enviar WhatsApp" title="Enviar WhatsApp" ${inv.codigo && inv.telefono_whatsapp ? "" : "disabled"}><svg class="whatsapp-row-icon" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#25D366"/><path fill="#fff" d="M23.1 19.2c-.4-.2-2.1-1-2.4-1.1-.3-.1-.6-.2-.8.2-.2.4-.9 1.1-1.1 1.3-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.8-1.7-1-.9-1.7-2-1.9-2.3-.2-.4 0-.5.2-.7l.6-.7c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6-.1-.2-.8-1.9-1.1-2.6-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.8 5.2.8.3 1.4.5 1.9.7.8.2 1.6.2 2.2.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.5.2-1.7-.1-.1-.3-.2-.7-.4z"/></svg></button></td><td><span class="status ${inv.estado_envio === "enviado" ? "confirmado" : "pendiente"}">${inv.estado_envio === "enviado" ? "Enviado" : "Pendiente"}</span><div class="row-actions">${inv.estado_envio === "enviado" ? "" : `<button class="small-btn secondary" type="button" data-mark-sent="${escapeHtml(inv.id || "")}" ${inv.telefono_whatsapp ? "" : "disabled"}>Marcar</button>`}</div></td>
      <td><div class="invitation-manage-actions">
        <button class="small-btn secondary manage-btn" type="button" data-toggle-group="${escapeHtml(key)}">Integrantes ▾</button>
        <button class="small-btn danger invitation-delete-btn" type="button" data-delete-invitation="${escapeHtml(inv.id || "")}" title="Eliminar toda esta invitación">Eliminar</button>
      </div></td>
    </tr>
    <tr class="family-details" data-group-details="${escapeHtml(key)}" hidden><td colspan="7"><div class="family-details-inner"><strong>Integrantes de ${escapeHtml(removeEmojis(label))} (${members.length})</strong>${details}<button class="small-btn secondary" type="button" data-add-member="${escapeHtml(inv.id || "")}">＋ Agregar integrante</button></div></td></tr>`;
  }).join("");

  document.querySelectorAll("[data-id][data-state]").forEach(button =>
    button.addEventListener("click", () => updateGuest(button.dataset.id, button.dataset.state)));
  document.querySelectorAll("[data-copy-invite]").forEach(button => button.addEventListener("click", async () => {
    const url = location.origin + location.pathname + "?codigo=" + encodeURIComponent(button.dataset.copyInvite);
    try { await navigator.clipboard.writeText(url); button.textContent = "¡Copiado!"; }
    catch { prompt("Copia este enlace:", url); }
  }));
  document.querySelectorAll("[data-delete-invitation]").forEach(button => button.addEventListener("click", () => deleteInvitation(button.dataset.deleteInvitation)));
  document.querySelectorAll("[data-toggle-group]").forEach(button => button.addEventListener("click", () => {
    const row = document.querySelector('[data-group-details="' + CSS.escape(button.dataset.toggleGroup) + '"]');
    if (!row) return;
    row.hidden = !row.hidden;
    button.textContent = row.hidden ? "Gestionar ▾" : "Cerrar ▴";
  }));
  document.querySelectorAll("[data-edit-phone]").forEach(button => button.addEventListener("click", () => editWhatsAppPhone(button.dataset.editPhone)));
  document.querySelectorAll("[data-whatsapp]").forEach(button => button.addEventListener("click", () => openWhatsApp(button.dataset.whatsapp)));
  document.querySelectorAll("[data-mark-sent]").forEach(button => button.addEventListener("click", () => markWhatsAppSent(button.dataset.markSent)));
  document.querySelectorAll("[data-edit-invitation]").forEach(button => button.addEventListener("click", () => editInvitationName(button)));
  document.querySelectorAll("[data-edit-guest]").forEach(button => button.addEventListener("click", () => editGuestName(button)));
  document.querySelectorAll("[data-remove-guest]").forEach(button => button.addEventListener("click", () => removeGuest(button.dataset.removeGuest)));
  document.querySelectorAll("[data-add-member]").forEach(button => button.addEventListener("click", () => addFamilyMember(button.dataset.addMember)));
}

function invitationUrl(invitation) {
  return location.origin + location.pathname + "?codigo=" + encodeURIComponent(invitation.codigo || "");
}

function normalizeWhatsAppPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 10 && digits.startsWith("3")) digits = "57" + digits;
  return digits;
}

async function editWhatsAppPhone(invitationId) {
  const invitation = window.__matiasAdmin.invitations.find(item => String(item.id) === String(invitationId));
  if (!invitation) return;
  const value = prompt("Número de WhatsApp con indicativo de país si aplica. Para Colombia puedes escribir 3001234567:", invitation.telefono_whatsapp || "");
  if (value === null) return;
  const phone = value.trim();
  const digits = normalizeWhatsAppPhone(phone);
  if (phone && (digits.length < 10 || digits.length > 15)) return alert("El número parece incompleto. Revisa el indicativo y los dígitos.");
  const { error } = await supabase.from("invitaciones").update({ telefono_whatsapp: phone || null }).eq("id", invitationId);
  if (error) return alert("No se pudo guardar el teléfono: " + error.message);
  invitation.telefono_whatsapp = phone || null;
  renderGuestRows();
}

function openWhatsApp(invitationId) {
  const invitation = window.__matiasAdmin.invitations.find(item => String(item.id) === String(invitationId));
  if (!invitation) return;
  const phone = normalizeWhatsAppPhone(invitation.telefono_whatsapp);
  if (!phone) return alert("Primero registra un número de WhatsApp válido.");
  const link = invitationUrl(invitation);
  const name = removeEmojis(invitation.nombre_invitacion || "familia") || "familia";
  const message = "Hola, " + name + ".\n\n" +
    "Muy pronto llegará el pequeño Matias y queremos celebrarlo contigo.\n\n" +
    "Te compartimos tu invitación personalizada. Entra al enlace para ver quiénes están invitados y confirmar quiénes nos acompañarán.\n\n" +
    "Tu invitación:\n" + link + "\n\n" +
    "Confirma antes del 5 de enero de 2027.\n\n" +
    "Te esperamos.\n\n" +
    "Con cariño,\nLa familia de Matias";
  const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  window.open(url, "_blank", "noopener,noreferrer");
}
async function markWhatsAppSent(invitationId) {
  const invitation = window.__matiasAdmin.invitations.find(item => String(item.id) === String(invitationId));
  if (!invitation) return;
  if (!invitation.telefono_whatsapp) return alert("Registra primero el número de WhatsApp.");
  if (!confirm("¿Confirmas que ya enviaste la invitación a " + (invitation.nombre_invitacion || "este invitado") + "?")) return;
  const fechaEnvio = new Date().toISOString();
  const { error } = await supabase.from("invitaciones").update({ estado_envio: "enviado", fecha_envio: fechaEnvio }).eq("id", invitationId);
  if (error) return alert("No se pudo actualizar el estado de envío: " + error.message);
  invitation.estado_envio = "enviado";
  invitation.fecha_envio = fechaEnvio;
  renderGuestRows();
}
async function editGuestName(element) {
  const id = element.dataset.editGuest;
  const guest = window.__matiasAdmin?.guests.find(item => String(item.id) === String(id));
  if (!guest) return;

  const current = guest.nombre || "";
  const value = prompt("Modificar nombre de la persona:", current);
  if (value === null) return;

  const cleanName = removeEmojis(value).trim();
  if (!cleanName) return alert("El nombre no puede quedar vacío.");
  if (cleanName === current) return;

  element.disabled = true;
  element.textContent = "Guardando…";
  const { error } = await supabase.from("invitados").update({ nombre: cleanName }).eq("id", id);

  if (error) {
    element.disabled = false;
    element.textContent = "Editar";
    return alert("No se pudo guardar el nombre: " + error.message);
  }

  // Actualizar el registro y únicamente el nombre visible, sin reconstruir
  // la tabla ni cerrar el grupo de integrantes.
  guest.nombre = cleanName;
  const nameNode = element.closest(".family-member")?.querySelector(".family-member-name");
  if (nameNode) nameNode.textContent = sentenceCaseName(cleanName);

  element.disabled = false;
  element.textContent = "Editar";
  element.title = "Nombre guardado";
}

async function addFamilyMember(invitationId) {
  if (!invitationId) return;
  const value = prompt("Nombre del nuevo integrante:");
  if (value === null) return;
  const name = removeEmojis(value);
  if (!name) return alert("Escribe el nombre del integrante.");
  const { data, error } = await supabase.from("invitados").insert({
    invitacion_id: invitationId,
    nombre: name,
    estado: "pendiente",
    relacion: "acompañante"
  }).select("id,invitacion_id,nombre,estado,relacion").single();
  if (error) return alert("No se pudo agregar el integrante: " + error.message);
  // Actualizar solo la lista local: no recargar el panel ni perder el grupo abierto.
  window.__matiasAdmin.guests.push(data);
  renderGuestRows();
  const details = document.querySelector('[data-group-details="' + CSS.escape(String(invitationId)) + '"]');
  if (details) {
    details.hidden = false;
    const toggle = document.querySelector('[data-toggle-group="' + CSS.escape(String(invitationId)) + '"]');
    if (toggle) toggle.textContent = "Integrantes ▴";
  }
}
async function removeGuest(guestId) {
  const guest = window.__matiasAdmin?.guests.find(item => String(item.id) === String(guestId));
  if (!guest) return;
  if (!confirm("¿Quitar a " + guest.nombre + " de esta invitación?")) return;
  const { error } = await supabase.from("invitados").delete().eq("id", guestId);
  if (error) return alert("No se pudo quitar el integrante: " + error.message);
  await loadAdmin();
}

async function editInvitationName(element) {
  const id = element.dataset.editInvitation;
  if (!id) return;
  const current = element.textContent.trim().replace(/^[💻🏠]\s*/, "");
  const value = prompt("Modificar nombre de la invitación o familia:", current);
  if (value === null) return;
  const cleanName = removeEmojis(value);
  if (!cleanName || cleanName === current) return;
  await updateInvitationName(id, cleanName);
}

async function updateInvitationName(id, name) {
  const cleanName = removeEmojis(name);
  if (!cleanName) return alert("El nombre de la invitación no puede quedar vacío.");

  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) return alert("La sesión expiró. Cierra sesión e ingresa nuevamente.");

    const payload = {
      p_id: String(id).trim(),
      p_nombre: cleanName
    };
    const jsonBody = JSON.stringify(payload);
    if (!jsonBody || jsonBody === "{}") {
      return alert("No se pudo preparar la información del cambio. Vuelve a intentarlo.");
    }

    const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/admin_renombrar_invitacion", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Accept": "application/json",
        "Accept-Profile": "public",
        "Content-Profile": "public",
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + accessToken
      },
      body: new Blob([jsonBody], { type: "application/json" })
    });

    const raw = await response.text();
    let result = null;
    try { result = raw ? JSON.parse(raw) : null; } catch { result = raw; }

    if (!response.ok) {
      const detail = typeof result === "string" ? result : (result?.message || result?.details || result?.hint || JSON.stringify(result));
      return alert("Supabase rechazó el cambio (" + response.status + "): " + detail);
    }
    if (!result || result.success !== true) {
      return alert(result?.message || "Supabase respondió, pero no confirmó el cambio.");
    }
    const invitation = window.__matiasAdmin.invitations.find(item => String(item.id) === String(id));
    const search = document.querySelector("#search");
    if (invitation && search?.value && invitation.nombre_invitacion.toLocaleLowerCase("es").includes(search.value.toLocaleLowerCase("es"))) search.value = cleanName;
    if (invitation) invitation.nombre_invitacion = cleanName;
    renderGuestRows();
  } catch (error) {
    alert("No se pudo guardar el nombre: " + (error?.message || String(error)));
  }
}

async function deleteInvitation(invitationId) {
  const invitation = (window.__matiasAdmin?.invitations || []).find(item => String(item.id) === String(invitationId));
  if (!invitation) return;
  const name = removeEmojis(invitation.nombre_invitacion || invitation.nombre || "esta invitación");
  if (!confirm("¿Eliminar la invitación «" + name + "» y todos sus integrantes? También se quitarán sus confirmaciones y reservas de regalos. Esta acción no se puede deshacer.")) return;
  const button = document.querySelector('[data-delete-invitation="' + CSS.escape(String(invitationId)) + '"]');
  if (button) { button.disabled = true; button.textContent = "…"; }
  const { data, error } = await supabase.rpc("admin_eliminar_invitacion", { p_id: String(invitationId) });
  if (error) { alert("No se pudo eliminar la invitación: " + error.message); if (button) { button.disabled = false; button.textContent = "Eliminar"; } return; }
  if (!data || data.success !== true) { alert(data?.message || "No se confirmó la eliminación."); if (button) { button.disabled = false; button.textContent = "Eliminar"; } return; }
  await loadAdmin();
}
async function updateGuest(id, state) {
  const { error } = await supabase.from("invitados").update({ estado: state }).eq("id", id);
  if (error) return alert("No se pudo actualizar la asistencia: " + error.message);
  await loadAdmin();
}


async function addGuestFlow() {
  const groupNameInput = prompt("Nombre de la invitación (persona, pareja o familia):");
  if (groupNameInput === null) return;
  const groupName = removeEmojis(groupNameInput);
  if (!groupName) return alert("Debes escribir el nombre de la invitación.");

  const mainInput = prompt("Nombre del invitado principal:");
  if (mainInput === null) return;
  const mainName = removeEmojis(mainInput);
  if (!mainName) return alert("Debes escribir al menos un invitado.");

  const companionsInput = prompt("Nombres de acompañantes (pareja e hijos), separados por comas. Si no tiene, deja vacío:");
  if (companionsInput === null) return;
  const companions = companionsInput.split(",").map(removeEmojis).filter(Boolean);

  const typeInput = prompt("Tipo de invitación: escribe PRESENCIAL o VIRTUAL.", "PRESENCIAL");
  if (typeInput === null) return;
  const type = typeInput.trim().toLowerCase().startsWith("v") ? "virtual" : "presencial";

  const people = [mainName, ...companions];
  const confirmText = "Se creará: " + groupName + "\n" + people.length + " integrante(s):\n• " + people.join("\n• ") + "\nTipo: " + type + "\n\n¿Continuar?";
  if (!confirm(confirmText)) return;

  const code = "MAT" + crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
  const { data: invitation, error: invitationError } = await supabase
    .from("invitaciones")
    .insert({
      nombre_invitacion: groupName,
      codigo: code,
      tipo: type,
      estado: "pendiente"
    })
    .select("id,codigo")
    .single();

  if (invitationError || !invitation) {
    return alert("No se pudo crear la invitación: " + (invitationError?.message || "No se recibió el registro creado."));
  }

  const guestRows = people.map((name, index) => ({
    invitacion_id: invitation.id,
    nombre: name,
    estado: "pendiente",
    relacion: index === 0 ? "principal" : "acompañante"
  }));

  const { error: guestsError } = await supabase.from("invitados").insert(guestRows);
  if (guestsError) {
    await supabase.from("invitaciones").delete().eq("id", invitation.id);
    return alert("No se pudieron guardar los integrantes. Se intentó cancelar la invitación nueva. Detalle: " + guestsError.message);
  }

  await loadAdmin();
  alert("¡Invitación creada! Ya aparece en la lista con su enlace y controles de asistencia.");
}

async function route() {
  if (location.hash === "#regalos") {
    // Al entrar desde la invitación, iniciar siempre el catálogo desde su encabezado.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    await loadGiftCatalog();
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  } else if (location.hash === "#admin") {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await loadAdmin(); else renderLogin();
  } else {
    await loadInvitation();
  }
}
window.addEventListener("hashchange", route);
route().catch(error => setError("Ocurrió un error inesperado. " + error.message))      <div class="stats">
        <button class="stat" type="button" data-filter="confirmado"><strong>${confirmadosPersonas}</strong><span>Confirmados</span></button>
        <button class="stat" type="button" data-filter="pendiente"><strong>${pendientesPersonas}</strong><span>Pendientes</span></button>
        <button class="stat" type="button" data-filter="no_asiste"><strong>${noAsistenPersonas}</strong><span>No asistirán</span></button>
        <button class="stat" type="button" data-filter="all"><strong>${totalPersonas}</strong><span>Total de personas</span></button>
        <button class="stat" type="button" data-filter="enviado"><strong>${enviados}</strong><span>WhatsApp enviados</span></button>
        <button class="stat" type="button" data-filter="envio_pendiente"><strong>${pendientesEnvio}</strong><span>Listos por enviar</span></button>
        <button class="stat" type="button" data-filter="sin_telefono"><strong>${sinTelefono}</strong><span>Sin teléfono</span></button>
      </div>
      <section class="attendance-summary" aria-label="Resumen de asistencia">
        <div class="attendance-heading">
          <div><h3>Resumen de asistencia</h3><p>Estado actualizado de todas las personas invitadas</p></div>
          <strong>${porcentajeConfirmado}% confirmados</strong>
        </div>
        <div class="attendance-bar" role="img" aria-label="${confirmadosPersonas} confirmados, ${pendientesPersonas} pendientes y ${noAsistenPersonas} no asistirán">
          <span class="bar-confirmed" style="width:${porcentajeConfirmado}%"></span>
          <span class="bar-pending" style="width:${porcentajePendiente}%"></span>
          <span class="bar-absent" style="width:${porcentajeNoAsiste}%"></span>
        </div>
        <div class="attendance-legend">
          <div><span class="legend-dot confirmed-dot"></span><strong>${confirmadosPersonas}</strong><small>Confirmados</small></div>
          <div><span class="legend-dot pending-dot"></span><strong>${pendientesPersonas}</strong><small>Pendientes</small></div>
          <div><span class="legend-dot absent-dot"></span><strong>${noAsistenPersonas}</strong><small>No asistirán</small></div>
          <div><span class="legend-dot total-dot"></span><strong>${totalPersonas}</strong><small>Total personas</small></div>
        </div>
        <div class="send-summary">
          <span><strong>${enviados}</strong> invitaciones enviadas</span>
          <span><strong>${pendientesEnvio}</strong> listas por enviar</span>
          <span><strong>${sinTelefono}</strong> sin teléfono</span>
        </div>
      </section>
;