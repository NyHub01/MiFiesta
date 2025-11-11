// script.js
// Control de interacción táctil para abrir los globos (separarlos lateralmente)
// - Los globos se mueven a los lados proporcionalmente al arrastre vertical del dedo
// - La página también baja (simulado) para que la invitación quede abajo
// - Cuando se completa la apertura, los globos desaparecen y se habilita scroll normal

document.addEventListener('DOMContentLoaded', () => {
  const globosContainer = document.getElementById('globos-container');
  const globosIzq = document.querySelector('.globos-izquierda');
  const globosDer = document.querySelector('.globos-derecha');
  const instruccion = document.getElementById('instruccion');
  const invitacion = document.getElementById('invitacion');

  let startY = null;
  let abierto = false;
  const MAX_OPEN = window.innerHeight * 0.6; // cuánto arrastrar para abrir por completo

  // Evita comportamiento nativo de scroll mientras arrastramos
  function preventDefaultTouch(e) { e.preventDefault(); }

  window.addEventListener('touchstart', (e) => {
    if (abierto) return;
    startY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (abierto || startY === null) return;

    const currentY = e.touches[0].clientY;
    const delta = startY - currentY; // >0 cuando el dedo se mueve hacia arriba (usuario baja la página)

    if (delta <= 0) {
      // si mueve hacia abajo o sin intención, reseteamos la vista
      globosContainer.style.transform = '';
      globosIzq.style.transform = 'translateX(0) scaleX(-1)';
      globosDer.style.transform = 'translateX(0)';
      instruccion.style.opacity = '1';
      return;
    }

    // bloquea el scroll nativo mientras arrastra
    document.body.addEventListener('touchmove', preventDefaultTouch, { passive: false });

    // porcentaje de apertura 0..1
    const pct = Math.min(delta / MAX_OPEN, 1);
    const sidePct = pct * 1.1; // 1.1 -> 110%

    // mueve los globos lateralmente (izquierda hacia la izquierda, derecha hacia la derecha)
    const movePercent = sidePct * 100; // valor en %
    globosIzq.style.transform = `translateX(-${movePercent}%) scaleX(-1)`;
    globosDer.style.transform = `translateX(${movePercent}%)`;

    // atenua el gif proporcionalmente
    instruccion.style.opacity = `${1 - pct}`;

    // simula que la página baja (para revelar la invitación)
    const scrollTarget = pct * window.innerHeight;
    window.scrollTo({ top: scrollTarget, behavior: 'auto' });

    // si completó apertura:
    if (pct >= 1) {
      abierto = true;

      // transición visual y limpieza
      globosContainer.style.transition = 'opacity 300ms ease, transform 300ms ease';
      globosContainer.style.opacity = '0';
      globosContainer.style.transform = 'translateY(30px)';
      instruccion.style.display = 'none';

      // permitir scroll nativo y quitar bloqueo
      setTimeout(() => {
        document.body.removeEventListener('touchmove', preventDefaultTouch);
        document.body.style.overflowY = 'auto';
        globosContainer.style.display = 'none';
        // desplazar a la sección invitación (asegura que se muestre)
        if (invitacion) invitacion.scrollIntoView({ behavior: 'smooth' });
      }, 320);
    }
  }, { passive: false });

  window.addEventListener('touchend', () => {
    // si no completó la apertura, volver a estado inicial
    if (!abierto) {
      document.body.removeEventListener('touchmove', preventDefaultTouch);

      globosIzq.style.transition = 'transform 300ms ease';
      globosDer.style.transition = 'transform 300ms ease';
      instruccion.style.transition = 'opacity 200ms ease';

      globosIzq.style.transform = 'translateX(0) scaleX(-1)';
      globosDer.style.transform = 'translateX(0)';
      instruccion.style.opacity = '1';

      // limpiar transiciones después
      setTimeout(() => {
        globosIzq.style.transition = '';
        globosDer.style.transition = '';
        instruccion.style.transition = '';
      }, 350);
    }
    startY = null;
  }, { passive: true });

  // soporte para rueda del mouse (testing desktop)
  window.addEventListener('wheel', (e) => {
    if (abierto) return;
    // usa deltaY positivo para avanzar
    const delta = e.deltaY;
    if (delta <= 0) return;
    // simulamos un pequeño avance con la misma lógica
    const fakeDelta = delta * 2;
    // reutilizar comportamiento de touchmove (simple)
    const pct = Math.min(fakeDelta / MAX_OPEN, 1);
    const movePercent = pct * 110;
    globosIzq.style.transform = `translateX(-${movePercent}%) scaleX(-1)`;
    globosDer.style.transform = `translateX(${movePercent}%)`;
    instruccion.style.opacity = `${1 - pct}`;
    if (pct >= 1) {
      abierto = true;
      globosContainer.style.display = 'none';
      instruccion.style.display = 'none';
      document.body.style.overflowY = 'auto';
      if (invitacion) invitacion.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// === CONTADOR SIMPLE Y BONITO ===
document.addEventListener("DOMContentLoaded", () => {
  const fechaObjetivo = new Date("2025-11-15T17:00:00").getTime();

  function actualizarContador() {
    const ahora = new Date().getTime();
    const diferencia = fechaObjetivo - ahora;

    if (diferencia <= 0) {
      document.getElementById("contador").innerHTML = "<p class='texto-info'>🎉 ¡Hoy es el gran día! 🎉</p>";
      return;
    }

    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    const segundos = Math.floor((diferencia % (1000 * 60)) / 1000);

    actualizarElemento("dias", dias);
    actualizarElemento("horas", horas);
    actualizarElemento("minutos", minutos);
    actualizarElemento("segundos", segundos);
  }

  function actualizarElemento(id, valor) {
    const elemento = document.getElementById(id);
    const nuevoValor = valor.toString().padStart(2, "0");
  
    if (elemento.textContent !== nuevoValor) {
      elemento.textContent = nuevoValor;
  
      // reinicia animación del número (sin borrar cuadro)
      elemento.style.animation = "none";
      elemento.offsetHeight; // reinicia animación
      elemento.style.animation = "smoothChange 0.6s ease-in-out";
    }
  }
    
  actualizarContador();
  setInterval(actualizarContador, 1000);
});
