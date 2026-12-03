/* ==========================================================================
   El Rincón del Arte - Interacciones y UX (js/main.js)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  /* 1. Año automático en el footer */
  document.querySelectorAll(".anio").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* 2. Botón "volver arriba" con aparición suave */
  var btnArriba = document.getElementById("btnArriba");
  if (btnArriba) {
    window.addEventListener("scroll", function () {
      btnArriba.classList.toggle("visible", window.scrollY > 360);
    }, { passive: true });

    btnArriba.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* 3. Revelado progresivo de secciones al hacer scroll */
  var elementosReveal = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observadorReveal = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observadorReveal.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12 });

    elementosReveal.forEach(function (el) {
      observadorReveal.observe(el);
    });
  } else {
    elementosReveal.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  /* 4. Contadores animados en Inicio */
  var contadores = document.querySelectorAll("[data-contar]");
  if (contadores.length && "IntersectionObserver" in window) {
    var observadorContadores = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var el = entrada.target;
        var meta = parseInt(el.getAttribute("data-contar"), 10);
        var actual = 0;
        var paso = Math.max(1, Math.ceil(meta / 50));

        var intervalo = setInterval(function () {
          actual += paso;
          if (actual >= meta) {
            actual = meta;
            clearInterval(intervalo);
          }
          el.textContent = actual.toLocaleString("es-PE");
        }, 25);

        observadorContadores.unobserve(el);
      });
    }, { threshold: 0.4 });

    contadores.forEach(function (c) {
      observadorContadores.observe(c);
    });
  }

  /* 5. Filtro de obras por categoría en productos.html */
  var botonesFiltro = document.querySelectorAll(".btn-filtro-arte");
  var tarjetasObra = document.querySelectorAll(".item-obra");

  botonesFiltro.forEach(function (boton) {
    boton.addEventListener("click", function () {
      var categoria = boton.getAttribute("data-filtro");
      botonesFiltro.forEach(function (b) { b.classList.remove("activo"); });
      boton.classList.add("activo");

      tarjetasObra.forEach(function (tarjeta) {
        var coincide = categoria === "todos" || tarjeta.getAttribute("data-categoria") === categoria;
        tarjeta.classList.toggle("oculto", !coincide);
      });
    });
  });

  /* 6. Modal de consulta de obra (galería profesional) */
  var modalEl = document.getElementById("modalConsultaObra");
  var obraActiva = "";
  var servicioActivo = "";

  if (modalEl && typeof bootstrap !== "undefined") {
    var modalInstancia = new bootstrap.Modal(modalEl);
    var modalTitulo = document.getElementById("modalObraTitulo");
    var modalImg = document.getElementById("modalObraImg");
    var modalTecnica = document.getElementById("modalObraTecnica");
    var modalFormato = document.getElementById("modalObraFormato");
    var modalEstimado = document.getElementById("modalObraEstimado");
    var modalAlerta = document.getElementById("modalAlertaEnvio");
    var formModal = document.getElementById("formModalConsulta");
    var btnIrContacto = document.getElementById("btnIrContactoCompleto");

    document.querySelectorAll(".btn-consultar-obra").forEach(function (btn) {
      btn.addEventListener("click", function () {
        obraActiva = btn.getAttribute("data-titulo") || "Obra de autor";
        servicioActivo = btn.getAttribute("data-servicio") || "";
        var tecnica = btn.getAttribute("data-tecnica") || "";
        var formato = btn.getAttribute("data-formato") || "";
        var estimado = btn.getAttribute("data-estimado") || "";
        var imagen = btn.getAttribute("data-imagen") || "img/cielo.jpeg";

        if (modalTitulo) modalTitulo.textContent = "Consulta: " + obraActiva;
        if (modalImg) {
          modalImg.src = imagen;
          modalImg.alt = obraActiva;
        }
        if (modalTecnica) modalTecnica.textContent = tecnica;
        if (modalFormato) modalFormato.textContent = formato;
        if (modalEstimado) modalEstimado.textContent = estimado;
        if (modalAlerta) modalAlerta.innerHTML = "";
        if (formModal) {
          formModal.reset();
          formModal.classList.remove("was-validated");
        }

        try {
          sessionStorage.setItem("obraConsultada", obraActiva);
          sessionStorage.setItem("servicioConsultado", servicioActivo);
        } catch (e) {
          /* Ignorar si el navegador bloquea storage */
        }

        modalInstancia.show();
      });
    });

    if (btnIrContacto) {
      btnIrContacto.addEventListener("click", function () {
        try {
          sessionStorage.setItem("obraConsultada", obraActiva);
          sessionStorage.setItem("servicioConsultado", servicioActivo);
        } catch (e) {
          /* Ignorar si storage no está disponible */
        }
      });
    }

    if (formModal) {
      formModal.addEventListener("submit", function (evento) {
        evento.preventDefault();
        evento.stopPropagation();
        formModal.classList.add("was-validated");

        if (formModal.checkValidity() && modalAlerta) {
          var nombreCliente = document.getElementById("modalNombre").value.trim();
          modalAlerta.innerHTML =
            '<div class="alert alert-success py-2 small" role="alert">' +
            '<strong>¡Consulta registrada, ' + nombreCliente + '!</strong> Te responderemos sobre <strong>' + obraActiva + '</strong> con detalles de medidas y presupuesto estimado.' +
            '</div>';
          formModal.reset();
          formModal.classList.remove("was-validated");
        }
      });
    }
  }

  /* 7. Autocompletado y validación moderna del formulario de contacto */
  var formContacto = document.getElementById("formContacto");
  var textareaMensaje = document.getElementById("mensaje");
  var contadorChars = document.getElementById("contadorChars");

  if (textareaMensaje && contadorChars) {
    var actualizarContador = function () {
      contadorChars.textContent = textareaMensaje.value.length;
    };
    textareaMensaje.addEventListener("input", actualizarContador);
    actualizarContador();
  }

  if (formContacto) {
    try {
      var obraGuardada = sessionStorage.getItem("obraConsultada");
      var servicioGuardado = sessionStorage.getItem("servicioConsultado");
      var selectServicio = document.getElementById("servicio");

      if (servicioGuardado && selectServicio) {
        selectServicio.value = servicioGuardado;
      }
      if (obraGuardada && textareaMensaje && !textareaMensaje.value) {
        textareaMensaje.value = "Hola Agnes, me gustaría consultar información y cotización estimada para la obra: " + obraGuardada + ".";
        if (contadorChars) contadorChars.textContent = textareaMensaje.value.length;
      }
      sessionStorage.removeItem("obraConsultada");
      sessionStorage.removeItem("servicioConsultado");
    } catch (e) {
      /* Ignorar si storage no está disponible */
    }

    var btnLimpiar = document.getElementById("btnLimpiarForm");
    if (btnLimpiar) {
      btnLimpiar.addEventListener("click", function () {
        formContacto.classList.remove("was-validated");
        var msg = document.getElementById("mensajeForm");
        if (msg) msg.innerHTML = "";
        setTimeout(function () {
          if (contadorChars) contadorChars.textContent = "0";
        }, 0);
      });
    }

    formContacto.addEventListener("submit", function (evento) {
      evento.preventDefault();
      evento.stopPropagation();

      formContacto.classList.add("was-validated");
      var zonaMensaje = document.getElementById("mensajeForm");

      if (formContacto.checkValidity()) {
        var nombre = document.getElementById("nombre").value.trim();
        var canal = document.getElementById("canal").value;

        zonaMensaje.innerHTML =
          '<div class="alert alert-success alert-dismissible fade show" role="alert">' +
          '<strong>¡Solicitud enviada, ' + nombre + '!</strong> Registramos tu consulta y te contactaremos por <strong>' + canal + '</strong> para afinar detalles, medidas y presupuesto estimado.' +
          '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button></div>';

        formContacto.reset();
        formContacto.classList.remove("was-validated");
        if (contadorChars) contadorChars.textContent = "0";
      } else {
        zonaMensaje.innerHTML =
          '<div class="alert alert-danger alert-dismissible fade show" role="alert">' +
          'Por favor completa correctamente los campos obligatorios marcados.' +
          '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button></div>';
      }
    });
  }

  /* 8. Resaltado automático de enlace activo según página */
  var paginaActual = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar-arte .nav-link").forEach(function (enlace) {
    enlace.classList.toggle("active", enlace.getAttribute("href") === paginaActual);
  });
});