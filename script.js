document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 0. PANTALLA DE CARGA INICIAL (WINDOWS 7)
  // ==========================================
  const bootScreen = document.getElementById("boot-screen");
  const bootStatusText = document.getElementById("boot-status-text");

  function ocultarPantallaCarga() {
    if (!bootScreen || bootScreen.classList.contains("boot-hidden")) return;
    if (bootStatusText) bootStatusText.textContent = "Listo";
    bootScreen.classList.add("boot-hidden");
    window.setTimeout(() => {
      if (bootScreen.classList.contains("boot-hidden")) {
        bootScreen.style.display = "none";
      }
    }, 480);
  }

  window.setTimeout(() => {
    if (bootStatusText) bootStatusText.textContent = "Cargando aplicaciones...";
  }, 450);

  window.setTimeout(ocultarPantallaCarga, 1200);

  // ==========================================
  // 1. VENTANAS, BOTONES Y ARRASTRE
  // ==========================================
  let zIndexActual = 30;

  function traerAlFrente(ventana) {
    if (!ventana) return;
    zIndexActual += 1;
    ventana.style.zIndex = zIndexActual;
  }

  function mostrarCuerpo(ventana) {
    const cuerpo = ventana ? ventana.querySelector(".window-body") : null;
    if (!cuerpo) return;
    cuerpo.style.display = "block";
    requestAnimationFrame(() => {
      cuerpo.classList.remove("minimized-anim");
    });
  }

  function abrirVentana(idVentana) {
    const ventana = document.getElementById(idVentana);
    if (!ventana) return;
    ventana.classList.remove("closing");
    ventana.style.display = "block";
    mostrarCuerpo(ventana);
    requestAnimationFrame(() => {
      traerAlFrente(ventana);
    });
  }

  function cerrarVentana(idVentana) {
    const ventana = document.getElementById(idVentana);
    if (!ventana || ventana.style.display === "none" || ventana.classList.contains("closing")) return;

    ventana.classList.add("closing");
    window.setTimeout(() => {
      ventana.style.display = "none";
      ventana.classList.remove("closing");
    }, 220);
  }

  function minimizarVentana(idVentana) {
    const ventana = document.getElementById(idVentana);
    const cuerpo = ventana ? ventana.querySelector(".window-body") : null;
    if (!cuerpo) return;

    const estaOculto = cuerpo.style.display === "none" || cuerpo.classList.contains("minimized-anim");
    if (estaOculto) {
      cuerpo.style.display = "block";
      requestAnimationFrame(() => {
        cuerpo.classList.remove("minimized-anim");
      });
    } else {
      cuerpo.classList.add("minimized-anim");
      window.setTimeout(() => {
        if (cuerpo.classList.contains("minimized-anim")) {
          cuerpo.style.display = "none";
        }
      }, 180);
    }
  }

  function restaurarVentanas() {
    [
      "device-window",
      "profile-window",
      "player-window",
      "gallery-window",
      "blog-window"
    ].forEach((id) => {
      abrirVentana(id);
    });
  }

  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close]");
    if (closeBtn) {
      e.preventDefault();
      e.stopPropagation();
      cerrarVentana(closeBtn.getAttribute("data-close"));
      return;
    }

    const minBtn = e.target.closest("[data-minimize]");
    if (minBtn) {
      e.preventDefault();
      e.stopPropagation();
      minimizarVentana(minBtn.getAttribute("data-minimize"));
      return;
    }

    const openBtn = e.target.closest("[data-open]");
    if (openBtn) {
      e.preventDefault();
      abrirVentana(openBtn.getAttribute("data-open"));
      return;
    }

    if (e.target.closest("#btn-start")) {
      e.preventDefault();
      restaurarVentanas();
      return;
    }

    if (e.target.closest("#btn-fullscreen")) {
      const elem = document.documentElement;
      if (!document.fullscreenElement) {
        if (elem.requestFullscreen) elem.requestFullscreen().catch(() => {});
        else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      }
    }
  });

  const desktop = document.getElementById("desktop");
  const ventanas = document.querySelectorAll(".draggable-window");

  ventanas.forEach((ventana) => {
    ventana.addEventListener("pointerdown", () => traerAlFrente(ventana));

    const handle = ventana.querySelector(".drag-handle");
    if (!handle) return;

    let arrastrando = false;
    let offsetX = 0;
    let offsetY = 0;

    handle.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, [data-close], [data-minimize]")) return;
      if (window.innerWidth <= 540) return;

      arrastrando = true;
      traerAlFrente(ventana);

      const rect = ventana.getBoundingClientRect();
      const desktopRect = desktop.getBoundingClientRect();

      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;

      if (handle.setPointerCapture) {
        try {
          handle.setPointerCapture(e.pointerId);
        } catch (_) {}
      }

      const alMover = (moveEvent) => {
        if (!arrastrando) return;
        let nuevaLeft = moveEvent.clientX - desktopRect.left - offsetX;
        let nuevaTop = moveEvent.clientY - desktopRect.top - offsetY;

        const maxLeft = Math.max(0, desktopRect.width - ventana.offsetWidth);
        const maxTop = Math.max(0, desktopRect.height - 40);

        nuevaLeft = Math.max(0, Math.min(nuevaLeft, maxLeft));
        nuevaTop = Math.max(0, Math.min(nuevaTop, maxTop));

        ventana.style.left = `${nuevaLeft}px`;
        ventana.style.top = `${nuevaTop}px`;
      };

      const alSoltar = () => {
        arrastrando = false;
        window.removeEventListener("pointermove", alMover);
        window.removeEventListener("pointerup", alSoltar);
        window.removeEventListener("pointercancel", alSoltar);
      };

      window.addEventListener("pointermove", alMover);
      window.addEventListener("pointerup", alSoltar);
      window.addEventListener("pointercancel", alSoltar);
    });
  });

  // ==========================================
  // 2. REPRODUCTOR DE MÚSICA (RAN KAN KAN)
  // ==========================================
  const playlist = [
    {
      titulo: "RAN KAN KAN",
      artista: "Sayuri y Sopholov, Fuentes Prod.",
      src: "sayuri--sopholov-fuentes-prod.mp3"
    },
    {
      titulo: "OBVIAMENTE!",
      artista: "RIXXIA ft. Maria Daniela y Su Sonido Lasser",
      src: "OBVIAMENTE! ft. Maria Daniela y Su Sonido Lasser (Video Oficial) - RIXXIA.mp3"
    }
  ];

  let indiceActual = 0;
  let arrastrandoProgreso = false;

  const audio = document.getElementById("audio-player");
  const tituloEl = document.getElementById("track-title");
  const artistaEl = document.getElementById("track-artist");
  const contadorEl = document.getElementById("track-counter");
  const estadoEl = document.getElementById("player-status");
  const tiempoEl = document.getElementById("track-time");
  const progressBar = document.getElementById("progress-bar");
  const volumeBar = document.getElementById("volume-bar");
  const volumePercent = document.getElementById("volume-percent");
  const btnPrev = document.getElementById("btn-prev");
  const btnPlay = document.getElementById("btn-play");
  const btnPause = document.getElementById("btn-pause");
  const btnNext = document.getElementById("btn-next");
  const botonSonido = document.getElementById("sound-toggle");

  function formatearTiempo(seg) {
    if (!isFinite(seg) || seg < 0) return "0:00";
    const m = Math.floor(seg / 60);
    const s = Math.floor(seg % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function actualizarUIProgreso() {
    if (!audio || !progressBar || !tiempoEl) return;
    const actual = audio.currentTime || 0;
    const duracion = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;

    tiempoEl.textContent = `${formatearTiempo(actual)} / ${formatearTiempo(duracion)}`;

    if (!arrastrandoProgreso) {
      progressBar.value = duracion > 0 ? (actual / duracion) * 100 : 0;
    }
  }

  function cargarPista(indice, autoPlay = false) {
    if (!audio || !playlist.length) return;
    indiceActual = ((indice % playlist.length) + playlist.length) % playlist.length;
    const pista = playlist[indiceActual];

    audio.src = pista.src;
    if (tituloEl) tituloEl.textContent = pista.titulo;
    if (artistaEl) artistaEl.textContent = pista.artista;
    if (contadorEl) contadorEl.textContent = `Pista ${indiceActual + 1} de ${playlist.length}`;
    if (estadoEl) estadoEl.textContent = "Listo";
    if (progressBar) progressBar.value = 0;
    if (tiempoEl) tiempoEl.textContent = "0:00 / 0:00";

    if (autoPlay) {
      audio.play().catch(() => {
        if (estadoEl) estadoEl.textContent = `No se encontró "${pista.src}" en la carpeta`;
      });
    }
  }

  function actualizarIconoSonido() {
    if (!botonSonido || !audio) return;
    if (audio.muted || audio.volume === 0) {
      botonSonido.textContent = "🔇";
    } else if (audio.volume < 0.5) {
      botonSonido.textContent = "🔉";
    } else {
      botonSonido.textContent = "🔊";
    }
  }

  if (audio) {
    const volumenInicial = volumeBar ? Number(volumeBar.value) / 100 : 0.8;
    audio.volume = volumenInicial;
    if (volumePercent) volumePercent.textContent = `${Math.round(volumenInicial * 100)}%`;
    actualizarIconoSonido();

    if (btnPrev) {
      btnPrev.addEventListener("click", () => {
        cargarPista(indiceActual - 1, true);
      });
    }

    if (btnPlay) {
      btnPlay.addEventListener("click", () => {
        if (!audio.src) cargarPista(indiceActual, false);
        audio.play().catch(() => {
          const pista = playlist[indiceActual];
          if (estadoEl) estadoEl.textContent = `No se encontró "${pista.src}" en la carpeta`;
        });
      });
    }

    if (btnPause) {
      btnPause.addEventListener("click", () => audio.pause());
    }

    if (btnNext) {
      btnNext.addEventListener("click", () => {
        cargarPista(indiceActual + 1, true);
      });
    }

    if (progressBar) {
      progressBar.addEventListener("pointerdown", () => {
        arrastrandoProgreso = true;
      });

      progressBar.addEventListener("input", () => {
        if (!isFinite(audio.duration) || audio.duration <= 0) return;
        const nuevoTiempo = (Number(progressBar.value) / 100) * audio.duration;
        if (tiempoEl) {
          tiempoEl.textContent = `${formatearTiempo(nuevoTiempo)} / ${formatearTiempo(audio.duration)}`;
        }
      });

      const aplicarPosicion = () => {
        if (isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = (Number(progressBar.value) / 100) * audio.duration;
        }
        arrastrandoProgreso = false;
      };

      progressBar.addEventListener("change", aplicarPosicion);
      progressBar.addEventListener("pointerup", aplicarPosicion);
    }

    if (volumeBar) {
      volumeBar.addEventListener("input", () => {
        const valor = Number(volumeBar.value);
        audio.volume = valor / 100;
        if (valor > 0 && audio.muted) audio.muted = false;
        if (volumePercent) volumePercent.textContent = `${valor}%`;
        actualizarIconoSonido();
      });
    }

    audio.addEventListener("error", () => {
      const pista = playlist[indiceActual];
      if (estadoEl) estadoEl.textContent = `No se encontró "${pista.src}" en la carpeta`;
    });

    audio.addEventListener("loadedmetadata", actualizarUIProgreso);
    audio.addEventListener("timeupdate", actualizarUIProgreso);

    audio.addEventListener("play", () => {
      if (estadoEl) estadoEl.textContent = "Reproduciendo...";
    });

    audio.addEventListener("pause", () => {
      if (estadoEl) estadoEl.textContent = "En pausa";
    });

    audio.addEventListener("ended", () => {
      if (playlist.length > 1) {
        cargarPista(indiceActual + 1, true);
      } else {
        if (estadoEl) estadoEl.textContent = "Finalizado";
      }
    });

    if (botonSonido) {
      botonSonido.addEventListener("click", () => {
        audio.muted = !audio.muted;
        if (!audio.muted && audio.volume === 0 && volumeBar) {
          audio.volume = 0.8;
          volumeBar.value = 80;
          if (volumePercent) volumePercent.textContent = "80%";
        }
        actualizarIconoSonido();
      });
    }

    cargarPista(0, false);
  }

  // ==========================================
  // 3. APP GALERÍA DE FOTOS
  // ==========================================
  const fotosGaleria = [
    { nombre: "DSC02369.JPG", url: "DSC02369.JPG", miniatura: "gallery-thumbnails/DSC02369.jpg" },
    { nombre: "DSC02365.JPG", url: "DSC02365.JPG", miniatura: "gallery-thumbnails/DSC02365.jpg" },
    { nombre: "DSC02220.JPG", url: "DSC02220.JPG", miniatura: "gallery-thumbnails/DSC02220.jpg" },
    { nombre: "DSC02306.JPG", url: "DSC02306.JPG", miniatura: "gallery-thumbnails/DSC02306.jpg" },
    { nombre: "DSC02299.JPG", url: "DSC02299.JPG", miniatura: "gallery-thumbnails/DSC02299.jpg" },
    { nombre: "DSC02300.JPG", url: "DSC02300.JPG", miniatura: "gallery-thumbnails/DSC02300.jpg" },
    { nombre: "DSC02301.JPG", url: "DSC02301.JPG", miniatura: "gallery-thumbnails/DSC02301.jpg" },
    { nombre: "DSC02302.JPG", url: "DSC02302.JPG", miniatura: "gallery-thumbnails/DSC02302.jpg" },
    { nombre: "DSC02303.JPG", url: "DSC02303.JPG", miniatura: "gallery-thumbnails/DSC02303.jpg" }
  ];
  let indiceFoto = 0;

  const galleryStage = document.getElementById("gallery-stage");
  const galleryCaption = document.getElementById("gallery-caption");
  const galleryCounter = document.getElementById("gallery-counter");
  const galleryThumbs = document.getElementById("gallery-thumbs");
  const btnPrevPhoto = document.getElementById("btn-prev-photo");
  const btnNextPhoto = document.getElementById("btn-next-photo");

  function renderizarGaleria() {
    if (!galleryStage) return;
    if (!fotosGaleria.length) {
      galleryStage.innerHTML = '<p class="empty-msg">No hay fotos en la galería.</p>';
      galleryCaption.textContent = "Sin fotos";
      galleryCounter.textContent = "0 / 0";
      galleryThumbs.innerHTML = "";
      return;
    }

    indiceFoto = ((indiceFoto % fotosGaleria.length) + fotosGaleria.length) % fotosGaleria.length;
    const actual = fotosGaleria[indiceFoto];

    galleryStage.innerHTML = `<img src="${actual.url}" alt="${actual.nombre}" />`;
    galleryCaption.textContent = actual.nombre;
    galleryCounter.textContent = `${indiceFoto + 1} / ${fotosGaleria.length}`;

    galleryThumbs.innerHTML = "";
    fotosGaleria.forEach((foto, idx) => {
      const thumb = document.createElement("img");
      thumb.src = foto.miniatura;
      thumb.alt = foto.nombre;
      thumb.className = `gallery-thumb ${idx === indiceFoto ? "active-thumb" : ""}`;
      thumb.loading = "lazy";
      thumb.addEventListener("click", () => {
        indiceFoto = idx;
        renderizarGaleria();
      });
      galleryThumbs.appendChild(thumb);
    });
  }

  if (btnPrevPhoto) {
    btnPrevPhoto.addEventListener("click", () => {
      if (!fotosGaleria.length) return;
      indiceFoto -= 1;
      renderizarGaleria();
    });
  }

  if (btnNextPhoto) {
    btnNextPhoto.addEventListener("click", () => {
      if (!fotosGaleria.length) return;
      indiceFoto += 1;
      renderizarGaleria();
    });
  }

  renderizarGaleria();

  // ==========================================
  // 4. APP BLOG (CON GUARDADO LOCAL)
  // ==========================================
  const STORAGE_BLOG_KEY = "win7_desktop_blog_posts_v1";
  const BLOG_POST_INICIAL_ID = "primer-blog-aaron";
  const BLOG_POST_INICIAL = {
    id: BLOG_POST_INICIAL_ID,
    titulo: "Mi primer blog",
    contenido:
      "HOLAAA a todos, si estas leyendo esto o me estas stalkeando muy fuerte o eres una amiga/o que realmente le intereso lo que hago en mi tiempo libre.....",
    fecha: "Primera publicación",
    likes: 0,
    liked: false,
    comentarios: [],
    esInicial: true
  };
  const blogForm = document.getElementById("blog-form");
  const blogTitleInput = document.getElementById("blog-title");
  const blogContentInput = document.getElementById("blog-content");
  const blogPostsContainer = document.getElementById("blog-posts");

  let entradasBlog = [];

  try {
    const guardadas = localStorage.getItem(STORAGE_BLOG_KEY);
    if (guardadas) {
      const datosGuardados = JSON.parse(guardadas);
      if (Array.isArray(datosGuardados)) {
        entradasBlog = datosGuardados.filter(
          (post) =>
            post &&
            typeof post.id === "string" &&
            typeof post.titulo === "string" &&
            typeof post.contenido === "string" &&
            typeof post.fecha === "string"
        );
      } else {
        console.error("Los datos guardados del blog no tienen un formato válido.");
      }
    }
  } catch (error) {
    console.error("No se pudieron leer las publicaciones guardadas del blog.", error);
  }

  if (!entradasBlog.some((post) => post.id === BLOG_POST_INICIAL_ID)) {
    entradasBlog.unshift({ ...BLOG_POST_INICIAL });
  }

  entradasBlog = entradasBlog.map((post) => ({
    ...post,
    likes: Number.isInteger(post.likes) && post.likes >= 0 ? post.likes : 0,
    liked: post.liked === true,
    comentarios: Array.isArray(post.comentarios)
      ? post.comentarios.filter((comentario) => comentario && typeof comentario.texto === "string")
      : []
  }));

  function guardarEntradasBlog() {
    try {
      localStorage.setItem(STORAGE_BLOG_KEY, JSON.stringify(entradasBlog));
    } catch (error) {
      console.error("No se pudieron guardar las publicaciones del blog en este navegador.", error);
    }
  }

  function escaparTexto(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }

  function escaparAtributo(texto) {
    return escaparTexto(texto).replace(/"/g, "&quot;");
  }

  function renderizarBlog() {
    if (!blogPostsContainer) return;
    if (!entradasBlog.length) {
      blogPostsContainer.innerHTML = '<p class="empty-msg">Todavía no has escrito ninguna entrada.</p>';
      return;
    }

    blogPostsContainer.innerHTML = entradasBlog
      .map(
        (post) => {
          const postId = escaparAtributo(post.id);
          const comentariosHtml = post.comentarios.length
            ? `<ul class="blog-comment-list">${post.comentarios
                .map((comentario) => `<li>${escaparTexto(comentario.texto)}</li>`)
                .join("")}</ul>`
            : '<p class="blog-no-comments">Aún no hay comentarios.</p>';

          return `
        <article class="blog-post">
          <div class="blog-post-header">
            <h4 class="blog-post-title">${escaparTexto(post.titulo)}</h4>
            <span class="blog-post-date">${escaparTexto(post.fecha)}</span>
          </div>
          <p class="blog-post-body">${escaparTexto(post.contenido)}</p>
          <div class="blog-post-actions">
            <button type="button" class="blog-like-btn" data-like-post="${postId}" aria-pressed="${post.liked}">
              ${post.liked ? "❤️ Te gusta" : "♡ Me gusta"} (${post.likes})
            </button>
          </div>
          <section class="blog-comments" aria-label="Comentarios">
            <h5>Comentarios (${post.comentarios.length})</h5>
            ${comentariosHtml}
            <form class="blog-comment-form" data-comment-form="${postId}">
              <textarea name="comentario" rows="2" maxlength="500" placeholder="Escribe un comentario..." required></textarea>
              <button type="submit">Comentar</button>
            </form>
          </section>
          ${
            post.esInicial
              ? ""
              : `<button type="button" class="delete-post-btn" data-delete-post="${postId}">Eliminar</button>`
          }
        </article>
      `;
        }
      )
      .join("");
  }

  if (blogPostsContainer) {
    blogPostsContainer.addEventListener("click", (e) => {
      const likeBtn = e.target.closest("[data-like-post]");
      if (likeBtn) {
        const post = entradasBlog.find((entrada) => entrada.id === likeBtn.getAttribute("data-like-post"));
        if (!post) return;

        post.liked = !post.liked;
        post.likes = Math.max(0, post.likes + (post.liked ? 1 : -1));
        guardarEntradasBlog();
        renderizarBlog();
        return;
      }

      const delBtn = e.target.closest("[data-delete-post]");
      if (!delBtn) return;
      const id = delBtn.getAttribute("data-delete-post");
      entradasBlog = entradasBlog.filter((post) => post.id !== id);
      guardarEntradasBlog();
      renderizarBlog();
    });
  }

  if (blogPostsContainer) {
    blogPostsContainer.addEventListener("submit", (e) => {
      const form = e.target.closest("[data-comment-form]");
      if (!form) return;
      e.preventDefault();

      const postId = form.getAttribute("data-comment-form");
      const post = entradasBlog.find((entrada) => entrada.id === postId);
      const commentInput = form.elements.namedItem("comentario");
      const texto = commentInput.value.trim();
      if (!post || !texto) return;

      post.comentarios.push({ texto });
      guardarEntradasBlog();
      renderizarBlog();
    });
  }

  if (blogForm) {
    blogForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const titulo = blogTitleInput.value.trim();
      const contenido = blogContentInput.value.trim();
      if (!titulo || !contenido) return;

      const ahora = new Date();
      const fecha = `${ahora.getDate()}/${ahora.getMonth() + 1}/${ahora.getFullYear()} ${String(
        ahora.getHours()
      ).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`;

      entradasBlog.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        titulo,
        contenido,
        fecha
      });

      guardarEntradasBlog();
      renderizarBlog();
      blogForm.reset();
    });
  }

  renderizarBlog();

  // ==========================================
  // 5. MASCOTA DE ESCRITORIO INTERACTIVA
  // ==========================================
  const petEl = document.getElementById("desktop-pet");
  const petSprite = document.getElementById("pet-sprite");
  const petShadow = document.getElementById("pet-shadow");

  if (petEl && petSprite) {
    let petX = 40;
    let petY = 0; // altura sobre el suelo (0 = piso)
    let dir = 1; // 1 = derecha, -1 = izquierda
    let fasePaso = 0;
    let enGranSalto = false;
    let vy = 0;
    let vxExtra = 0;
    let rebotesRestantes = 0;
    let squashTimer = 0;
    let ultimoTiempo = performance.now();

    function dispararGranSalto() {
      enGranSalto = true;
      vy = window.innerWidth <= 540 ? 300 : 360;
      vxExtra = dir * (window.innerWidth <= 540 ? 85 : 105);
      rebotesRestantes = 1;
      squashTimer = 0.14;
    }

    petEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dispararGranSalto();
    });

    petEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        dispararGranSalto();
      }
    });

    function animarMascota(ahora) {
      const dt = Math.min((ahora - ultimoTiempo) / 1000, 0.05);
      ultimoTiempo = ahora;

      const anchoPet = petEl.offsetWidth || 132;
      const margen = 10;
      const maxX = Math.max(margen, window.innerWidth - anchoPet - margen);

      if (squashTimer > 0) {
        squashTimer = Math.max(0, squashTimer - dt);
      }

      if (!enGranSalto) {
        // Da un paso corto y espera antes de dar el siguiente.
        const duracionCiclo = 0.82;
        const duracionPaso = 0.28;
        const avancePaso = 18;
        fasePaso += dt;
        const faseCiclo = fasePaso % duracionCiclo;
        if (faseCiclo < duracionPaso) {
          petX += dir * (avancePaso / duracionPaso) * dt;
          petY = Math.sin((faseCiclo / duracionPaso) * Math.PI) * 4;
        } else {
          petY = 0;
        }

        if (petX >= maxX) {
          petX = maxX;
          dir = -1;
        } else if (petX <= margen) {
          petX = margen;
          dir = 1;
        }
      } else {
        // Física de gran salto y rebote al tocarla
        const gravedad = 1550;
        petY += vy * dt;
        vy -= gravedad * dt;

        petX += vxExtra * dt;
        if (petX >= maxX) {
          petX = maxX;
          dir = -1;
          vxExtra = -Math.abs(vxExtra) * 0.85;
        } else if (petX <= margen) {
          petX = margen;
          dir = 1;
          vxExtra = Math.abs(vxExtra) * 0.85;
        }

        if (petY <= 0) {
          petY = 0;
          squashTimer = 0.12;
          if (rebotesRestantes > 0) {
            vy = Math.abs(vy) * 0.52;
            vxExtra *= 0.65;
            rebotesRestantes -= 1;
          } else {
            enGranSalto = false;
            vy = 0;
            vxExtra = 0;
            fasePaso = 0;
          }
        }
      }

      // Aplica posición y efecto squash/stretch
      petEl.style.left = `${petX}px`;
      petEl.style.transform = `translate3d(0, ${-petY}px, 0)`;

      let scaleX = dir === 1 ? -1 : 1; // La imagen mira ligeramente a la izquierda; se voltea al ir a la derecha
      let scaleY = 1;

      if (squashTimer > 0) {
        scaleX *= 1.14;
        scaleY = 0.86;
      } else if (enGranSalto && vy > 80) {
        scaleX *= 0.92;
        scaleY = 1.09;
      }

      petSprite.style.transform = `scale(${scaleX}, ${scaleY})`;

      if (petShadow) {
        const factorAltura = Math.max(0.35, 1 - petY / 240);
        petShadow.style.left = `${petX + (anchoPet - petShadow.offsetWidth) / 2}px`;
        petShadow.style.transform = `scale(${factorAltura})`;
        petShadow.style.opacity = `${0.9 * factorAltura}`;
      }

      requestAnimationFrame(animarMascota);
    }

    requestAnimationFrame(animarMascota);
  }

  // ==========================================
  // 6. RELOJ Y DETECCIÓN DE DISPOSITIVO
  // ==========================================
  function actualizarReloj() {
    const ahora = new Date();
    let horas = ahora.getHours();
    const minutos = String(ahora.getMinutes()).padStart(2, "0");
    const ampm = horas >= 12 ? "PM" : "AM";
    horas = horas % 12;
    horas = horas ? horas : 12;

    const clockEl = document.getElementById("live-clock");
    const dateEl = document.getElementById("live-date");
    if (clockEl) clockEl.textContent = `${String(horas).padStart(2, "0")}:${minutos} ${ampm}`;
    if (dateEl) dateEl.textContent = `${ahora.getDate()}/${ahora.getMonth() + 1}/${ahora.getFullYear()}`;
  }

  setInterval(actualizarReloj, 1000);
  actualizarReloj();

  function detectarDispositivo() {
    const esMovil =
      window.innerWidth <= 540 ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const textoDispositivo = document.getElementById("device-msg");
    if (!textoDispositivo) return;

    if (esMovil) {
      textoDispositivo.textContent =
        "Se ha detectado un celular o pantalla pequeña. La vista está adaptada para móvil y puedes activar pantalla completa.";
    } else {
      textoDispositivo.textContent =
        "Se ha detectado una computadora. Puedes mover las ventanas desde su barra superior o activar pantalla completa.";
    }
  }

  detectarDispositivo();
  window.addEventListener("resize", detectarDispositivo);
});