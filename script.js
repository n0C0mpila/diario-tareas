// ── REFERENCIAS AL DOM ──
const inputTarea = document.querySelector("#inputTarea")
const botonAgregar = document.querySelector("#botonAgregar")
const listaTareas = document.querySelector("#listaTareas")
const toggleModo = document.querySelector("#toggleModo")
const fecha = document.querySelector("#fecha")
const selectPrioridad = document.querySelector("#selectPrioridad")
const inputDescripcion = document.querySelector("#inputDescripcion")

// ── ESTADO ──
const tareas = []

// ── CARGAR TAREAS GUARDADAS ──
const tareasGuardadas = localStorage.getItem("tareas")
if (tareasGuardadas) {
  tareas.push(...JSON.parse(tareasGuardadas))
}

// ── MOSTRAR FECHA ──
fecha.textContent = new Date().toLocaleDateString("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
})

// ── DARK MODE ──
let modoOscuro = localStorage.getItem("modoOscuro") === "true"

if (modoOscuro) {
  document.getElementById("app").classList.add("dark")
  document.body.classList.add("dark")
}

toggleModo.addEventListener("click", function() {
  modoOscuro = !modoOscuro
  document.getElementById("app").classList.toggle("dark", modoOscuro)
  document.body.classList.toggle("dark", modoOscuro)
  localStorage.setItem("modoOscuro", modoOscuro)
})
// ---FILTRO TAREA ---
let filtroActivo = "pendientes"
// ── AGREGAR TAREA ──
botonAgregar.addEventListener("click", agregarTarea)

inputTarea.addEventListener("keydown", function(e) {
  if (e.key === "Enter") agregarTarea()
})

function agregarTarea() {
  const texto = inputTarea.value.trim()
  if (texto === "") return

 tareas.push({
  texto: texto,
  completada: false,
  prioridad: selectPrioridad.value || "media",
  descripcion: inputDescripcion.value.trim()
})

  inputTarea.value = ""
  selectPrioridad.value = "media"
  inputDescripcion.value = ""
  guardarTareas()
  renderizarTareas()
}

// ── TOGGLE COMPLETADA ──
function toggleCompletada(indice) {
  tareas[indice].completada = !tareas[indice].completada
  guardarTareas()
  renderizarTareas()
}

// ── ELIMINAR TAREA ──
function eliminarTarea(indice) {
  tareas.splice(indice, 1)
  guardarTareas()
  renderizarTareas()
}

// ── GUARDAR EN LOCALSTORAGE ──
function guardarTareas() {
  localStorage.setItem("tareas", JSON.stringify(tareas))
}

// ── ACTUALIZAR STATS Y BADGES ──
function actualizarStats() {
  const pendientes = tareas.filter(function(t) { return !t.completada }).length
  const completadas = tareas.filter(function(t) { return t.completada }).length
  const total = tareas.length
  const progreso = total === 0 ? 0 : Math.round(completadas / total * 100)

  document.getElementById("stat-pendientes").textContent = pendientes
  document.getElementById("stat-completadas").textContent = completadas
  document.getElementById("stat-progreso").textContent = progreso + "%"
  document.getElementById("badge-pendientes").textContent = pendientes
  document.getElementById("badge-completadas").textContent = completadas
}

// ── RENDER PRINCIPAL ──
function renderizarTareas() {
  const pendientes = tareas.filter(function(t) { return !t.completada })
  const completadas = tareas.filter(function(t) { return t.completada })

  let html = ""

  if (filtroActivo === "pendientes") {
    if (pendientes.length === 0) {
      html = `<p style="color: var(--tinta3); font-style: italic; font-size: 13px; margin-top: 20px; text-align: center;">No hay tareas pendientes</p>`
    } else {
      html += `<div class="seccion-label">Pendiente · ${pendientes.length}</div>`
      pendientes.forEach(function(tarea) {
        const indice = tareas.indexOf(tarea)
        html += construirTareaHTML(tarea, indice)
      })
    }
  }

  if (filtroActivo === "completadas") {
    if (completadas.length === 0) {
      html = `<p style="color: var(--tinta3); font-style: italic; font-size: 13px; margin-top: 20px; text-align: center;">Nada completado aún</p>`
    } else {
      html += `<div class="seccion-label">Completada · ${completadas.length}</div>`
      completadas.forEach(function(tarea) {
        const indice = tareas.indexOf(tarea)
        html += construirTareaHTML(tarea, indice)
      })
    }
  }

  listaTareas.innerHTML = html
  actualizarStats()
}




// ── CONSTRUIR HTML DE UNA TAREA ──
function construirTareaHTML(tarea, indice) {
  const colores = {
    alta:  { bg: "#9e3b2a", texto: "#f5ede0" },
    media: { bg: "#8b5e3c", texto: "#f5ede0" },
    baja:  { bg: "#d9c8b0", texto: "#6b4a2a" }
  }

  const color = colores[tarea.prioridad] || colores.media

  return `
    <div class="tarea ${tarea.completada ? "completada" : ""}">
      <div class="check" onclick="toggleCompletada(${indice})">
        ${tarea.completada ? '<i class="ti ti-check"></i>' : ""}
      </div>
      <div class="tarea-contenido">
        <span class="tarea-texto">${tarea.texto}</span>
        ${tarea.descripcion ? `<p class="tarea-descripcion">${tarea.descripcion}</p>` : ""}
      </div>
      <span style="
        font-size: 12px;
        background: ${color.bg};
        color: ${color.texto};
        padding: 4px 12px;
        border-radius: 99px;
        font-family: Georgia, serif;
        flex-shrink: 0;
        font-style: italic;
      ">${tarea.prioridad}</span>
      <button class="boton-eliminar" onclick="eliminarTarea(${indice})">
        <i class="ti ti-x"></i>
      </button>
    </div>
  `
}

// ── ARRANCAR ──
renderizarTareas()

function cambiarFiltro(filtro) {
  filtroActivo = filtro

  document.querySelectorAll(".nav-item").forEach(function(item) {
    item.classList.remove("activo")
  })

  event.currentTarget.classList.add("activo")

  renderizarTareas()
}