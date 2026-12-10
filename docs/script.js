// Rotación automática de las fotos del arco
document.querySelectorAll('.story-arch').forEach(arch => {
  const slides = arch.querySelectorAll('.sl');
  let current = 0;

  if (slides.length <= 1) return;

  setInterval(() => {
    slides[current].classList.remove('on');
    current = (current + 1) % slides.length;
    slides[current].classList.add('on');
  }, 4000);
});



// Cuenta regresiva (la fecha se cambia en config.js)
var meta = new Date(CONFIG.fecha).getTime();
function tick(){
  var r = Math.max(0, meta - Date.now()), v = {d:864e5, h:36e5, m:6e4, s:1e3};
  for (var k in v){ var x = Math.floor(r/v[k]); r -= x*v[k]; document.getElementById(k).textContent = k === "d" ? x : String(x).padStart(2,"0"); }
}
tick(); setInterval(tick, 1000);

// Tarjetas que voltean
document.querySelectorAll("[data-flip]").forEach(function(b){ b.addEventListener("click", function(){ b.closest(".flip").classList.toggle("on"); }); });

// Ventanitas de recomendaciones
document.querySelectorAll("[data-open]").forEach(function(b){ b.addEventListener("click", function(){ document.getElementById(b.dataset.open).showModal(); }); });
document.querySelectorAll("dialog").forEach(function(d){ d.addEventListener("click", function(e){ if (e.target === d || e.target.hasAttribute("data-close")) d.close(); }); });

// RSVP → Google Forms (los datos se cambian en config.js)

document.addEventListener("DOMContentLoaded", function () {
  const idioma = document.documentElement.lang;
  const esFrances = idioma.startsWith("fr");
  
  const form = document.getElementById("f");
  if (!form) return;

  const asistencia = document.getElementById("asistencia");
  const acompa = document.getElementById("acompa");
  const ninos = document.getElementById("ninos");

  const datosAsistencia = document.getElementById("datosAsistencia");
  const datosAcompa = document.getElementById("datosAcompa");
  const datosNinos = document.getElementById("datosNinos");

  // Mostrar u ocultar preguntas
  function mostrar(elemento, visible) {
    elemento.hidden = !visible;

    if (!visible) {
      elemento.querySelectorAll("input").forEach(campo => {
        campo.value = "";
      });
    }
  }


function actualizarFormulario() {
  const asiste = asistencia.value === "Sí, ¡ahí estaré!";

  mostrar(datosAsistencia, asiste);

  const restricciones = form.querySelector('[name="restricciones_1"]');
  const nombreAcompa = form.querySelector('[name="nombreacompa"]');
  const restriccionesAcompa = form.querySelector('[name="restriccionesAcompa"]');
  const infoNinos = form.querySelector('[name="ninoinfo"]');
  const hacienda = form.querySelector('[name="hacienda"]');

  // Campos obligatorios solo si asiste
  restricciones.required = asiste;
  acompa.required = asiste;
  ninos.required = asiste;
  hacienda.required = asiste;

  if (!asiste) {
    mostrar(datosAcompa, false);
    mostrar(datosNinos, false);
    nombreAcompa.required = false;
    restriccionesAcompa.required = false;
    infoNinos.required = false;
    return;
  }

  // Acompañante
  const llevaAcompa = acompa.value === "Sí, claro";
  mostrar(datosAcompa, llevaAcompa);
  nombreAcompa.required = llevaAcompa;
  restriccionesAcompa.required = llevaAcompa;

  // Niños
  const cantidadNinos = Number(ninos.value);
  mostrar(datosNinos, cantidadNinos > 0);
  infoNinos.required = cantidadNinos > 0;
}


  asistencia.addEventListener("change", actualizarFormulario);
  acompa.addEventListener("change", actualizarFormulario);
  ninos.addEventListener("change", actualizarFormulario);

  actualizarFormulario();

  // Enviar respuestas a Google Forms
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();

    const msg = document.getElementById("msg");
    const fd = new FormData(form);
    const body = new URLSearchParams();

    const GF = {
      url: CONFIG.googleForm.url,
      e: CONFIG.googleForm.campos
    };

    if (!GF.url) {
      msg.textContent = esFrances
      ? "Mode test : le formulaire n'est pas encore connecté."
      : "Modo de prueba: el formulario aún no está conectado.";
      return;
    }

    for (const k in GF.e) {
  body.append(GF.e[k], fd.get(k) || "");
}

const paginas = asistencia.value === "Sí, ¡ahí estaré!"
  ? (
      acompa.value === "Sí, claro"
        ? (Number(ninos.value) > 0 ? "0,1,2,3,4,5" : "0,1,2,3,5")
        : (Number(ninos.value) > 0 ? "0,1,3,4,5" : "0,1,3,5")
    )
  : "0";

body.append("pageHistory", paginas);

   msg.textContent = esFrances ? "Envoi en cours…" : "Enviando…";

    fetch(GF.url, {
      method: "POST",
      mode: "no-cors",
      body: body
    })
    .then(function () {
      msg.textContent = esFrances
      ? "Merci ! Nous avons bien reçu votre réponse."
      : "¡Gracias! Recibimos tu respuesta.";
      form.reset();
      actualizarFormulario();
    })
    .catch(function () {
      msg.textContent = esFrances
      ? "L'envoi a échoué. Veuillez réessayer."
      : "No se pudo enviar. Inténtalo de nuevo.";
    });

  });

});


// Imagen blanco y negro
document.addEventListener("DOMContentLoaded", () => {

  document.querySelectorAll(".curtain").forEach(curtain => {

    const photo = curtain.querySelector(".photo");
    const pic = curtain.querySelector(".pic");
    const space = curtain.querySelector(".pan-space");

    if (!photo || !pic || !space) return;

    let ticking = false;

    function updateCurtain() {

      const rect = space.getBoundingClientRect();

      // Progreso del desplazamiento: de 0 a 1
      const progress = Math.max(
        0,
        Math.min(
          1,
          (photo.offsetHeight - rect.top) / space.offsetHeight
        )
      );

      // Desplazamiento vertical de la imagen
      const distance = pic.offsetHeight - photo.offsetHeight;

      pic.style.transform =
        `translateY(${-progress * distance}px)`;

      ticking = false;
    }

    function requestUpdate() {
      if (!ticking) {
        window.requestAnimationFrame(updateCurtain);
        ticking = true;
      }
    }

    window.addEventListener("scroll", requestUpdate, {
      passive: true
    });

    window.addEventListener("resize", updateCurtain);

    updateCurtain();

  });

});
