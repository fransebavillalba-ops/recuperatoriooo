// Lógica de la demo del Tótem de Autogestión Médica

let modoActual = "nuevo"; // 'nuevo' | 'llegada'
let turnos = [];
let contador = 1;

function mostrarPantalla(id) {
  document.querySelectorAll(".screen").forEach((s) => {
    s.classList.remove("active");
  });
  const destino = document.getElementById(id);
  if (destino) {
    destino.classList.add("active");
  }
}

function irAFormulario(modo) {
  modoActual = modo;
  const subtitulo = document.getElementById("form-subtitle");
  if (modo === "nuevo") {
    subtitulo.textContent =
      "Complete los datos para solicitar un nuevo turno.";
  } else {
    subtitulo.textContent =
      "Complete los datos para confirmar su llegada al turno reservado.";
  }
  document.getElementById("form-turno").reset();
  mostrarPantalla("screen-formulario");
}

function enviarFormulario() {
  const form = document.getElementById("form-turno");
  if (form.reportValidity()) {
    generarTurno();
  }
}

function generarTurno() {
  const dni = document.getElementById("dni").value.trim();
  const nombre = document.getElementById("nombre").value.trim();
  const motivo = document.getElementById("motivo").value;
  const prioridad = document.getElementById("prioridad").value;

  if (!dni || !nombre || !motivo || !prioridad) return;

  const numero = "T-" + String(contador).padStart(3, "0");
  contador++;

  const fecha = new Date();
  const hora = fecha.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const turno = {
    numero,
    dni,
    nombre,
    motivo,
    prioridad,
    hora,
    contexto: modoActual === "nuevo" ? "Nuevo turno" : "Confirmación de llegada",
  };

  turnos.push(turno);
  actualizarListaTurnos();

  // Mostrar datos en la pantalla de turno
  document.getElementById("turno-numero").textContent = numero;
  document.getElementById(
    "turno-nombre"
  ).textContent = `Paciente: ${nombre} (DNI ${dni})`;
  document.getElementById(
    "turno-motivo"
  ).textContent = `Motivo: ${motivo}`;
  document.getElementById(
    "turno-contexto"
  ).textContent = `Registro: ${turno.contexto} — ${hora}`;

  const pill = document.getElementById("turno-prioridad-pill");
  pill.className = "pill";
  if (prioridad === "normal") {
    pill.classList.add("pill-normal");
    pill.textContent = "Normal";
  } else if (prioridad === "preferencial") {
    pill.classList.add("pill-preferencial");
    pill.textContent = "Preferencial";
  } else {
    pill.classList.add("pill-urgente");
    pill.textContent = "Urgente";
  }

  mostrarPantalla("screen-turno");
}

function prioridadPeso(p) {
  if (p === "urgente") return 3;
  if (p === "preferencial") return 2;
  return 1; // normal
}

function ordenarTurnos() {
  turnos.sort((a, b) => prioridadPeso(b.prioridad) - prioridadPeso(a.prioridad));
  actualizarListaTurnos();
}

function simularTurnos() {
  if (turnos.length > 0) return;
  turnos = [
    {
      numero: "T-005",
      dni: "30111222",
      nombre: "María López",
      motivo: "Guardia / Emergencias",
      prioridad: "urgente",
      hora: "08:35",
      contexto: "Confirmación de llegada",
    },
    {
      numero: "T-006",
      dni: "28123456",
      nombre: "Juan Pérez",
      motivo: "Consulta clínica general",
      prioridad: "normal",
      hora: "08:40",
      contexto: "Nuevo turno",
    },
    {
      numero: "T-007",
      dni: "15222333",
      nombre: "Ana Gómez",
      motivo: "Control de estudios",
      prioridad: "preferencial",
      hora: "08:42",
      contexto: "Confirmación de llegada",
    },
  ];
  ordenarTurnos();
}

function atenderTurno(indice) {
  turnos.splice(indice, 1);
  actualizarListaTurnos();
}

function actualizarListaTurnos() {
  const contenedor = document.getElementById("lista-turnos");
  contenedor.innerHTML = "";

  if (turnos.length === 0) {
    const vacio = document.createElement("div");
    vacio.className = "empty";
    vacio.textContent =
      "No hay turnos cargados. Genere un turno desde la pantalla principal o cargue ejemplos.";
    contenedor.appendChild(vacio);
    return;
  }

  const header = document.createElement("div");
  header.className = "lista-header";
  header.innerHTML =
    "<span>Turno</span><span>Paciente</span><span>Prioridad</span><span></span>";
  contenedor.appendChild(header);

  turnos.forEach((t, idx) => {
    const row = document.createElement("div");
    row.className = "turno-row";

    const colTurno = document.createElement("span");
    colTurno.textContent = `${t.numero} · ${t.hora}`;

    const colPaciente = document.createElement("span");
    colPaciente.textContent = t.nombre;

    const colPrioridad = document.createElement("span");
    const badge = document.createElement("span");
    badge.className = "badge";
    if (t.prioridad === "normal") {
      badge.classList.add("badge-normal");
      badge.textContent = "Normal";
    } else if (t.prioridad === "preferencial") {
      badge.classList.add("badge-preferencial");
      badge.textContent = "Preferencial";
    } else {
      badge.classList.add("badge-urgente");
      badge.textContent = "Urgente";
    }
    colPrioridad.appendChild(badge);

    const colAccion = document.createElement("span");
    const btnAtender = document.createElement("button");
    btnAtender.className = "btn btn-primario btn-pequeño";
    btnAtender.textContent = "Atender";
    btnAtender.onclick = () => atenderTurno(idx);
    colAccion.appendChild(btnAtender);

    row.appendChild(colTurno);
    row.appendChild(colPaciente);
    row.appendChild(colPrioridad);
    row.appendChild(colAccion);

    contenedor.appendChild(row);
  });
}

// Inicializar vista por si acaso
document.addEventListener("DOMContentLoaded", () => {
  mostrarPantalla("screen-inicio");
});
