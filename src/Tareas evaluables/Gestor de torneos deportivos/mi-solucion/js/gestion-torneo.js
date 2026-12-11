let equipos = [];
let partidos = [];

function agregarEquipo(nombre) {
  if (typeof nombre !== "string" || nombre.trim() === "") {
    return false;
  }
  const limpio = nombre.trim();
  if (equipos.some(e => e.nombre.toLowerCase() === limpio.toLowerCase())) {
    return false;
  }
  let id = Date.now();
  while (equipos.some(e => e.id === id)) {
    id++;
  }
  equipos.push({ id: id, nombre: limpio });
  return true;
}

function generarEnfrentamientos() {
  partidos = [];
  if (equipos.length < 2) {
    alert("Necesitas al menos 2 equipos para generar el torneo.");
    return;
  }
  let id = 1;
  for (let i = 0; i < equipos.length; i++) {
    for (let j = i + 1; j < equipos.length; j++) {
      partidos.push({
        id: id,
        equipo1Id: equipos[i].id,
        equipo2Id: equipos[j].id,
        goles1: null,
        goles2: null,
        jugado: false
      });
      id++;
    }
  }
}

function registrarResultado(partidoId, goles1, goles2) {
  const partido = partidos.find(p => p.id === partidoId);
  if (!partido) {
    return false;
  }
  if (!Number.isInteger(goles1) || !Number.isInteger(goles2) || goles1 < 0 || goles2 < 0) {
    alert("Los goles deben ser números enteros mayores o iguales que 0.");
    return false;
  }
  partido.goles1 = goles1;
  partido.goles2 = goles2;
  partido.jugado = true;
  return true;
}

function calcularTablaPosiciones() {
  const tabla = equipos.map(e => ({
    id: e.id, nombre: e.nombre, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, puntos: 0
  }));

  for (const p of partidos) {
    if (!p.jugado) {
      continue;
    }
    const local = tabla.find(t => t.id === p.equipo1Id);
    const visitante = tabla.find(t => t.id === p.equipo2Id);
    if (!local || !visitante) {
      continue;
    }
    local.pj++;
    visitante.pj++;
    local.gf += p.goles1;
    local.gc += p.goles2;
    visitante.gf += p.goles2;
    visitante.gc += p.goles1;

    if (p.goles1 > p.goles2) {
      local.pg++;
      visitante.pp++;
      local.puntos += 3;
    } else if (p.goles1 < p.goles2) {
      visitante.pg++;
      local.pp++;
      visitante.puntos += 3;
    } else {
      local.pe++;
      visitante.pe++;
      local.puntos++;
      visitante.puntos++;
    }
  }

  tabla.sort((a, b) => {
    if (b.puntos !== a.puntos) {
      return b.puntos - a.puntos;
    }
    const difA = a.gf - a.gc;
    const difB = b.gf - b.gc;
    if (difB !== difA) {
      return difB - difA;
    }
    return b.gf - a.gf;
  });

  return tabla;
}

function nombreEquipo(id) {
  const equipo = equipos.find(e => e.id === id);
  return equipo ? equipo.nombre : "?";
}

function actualizarEstado() {
  const txt = document.getElementById("txtEstado");
  if (!txt) {
    return;
  }
  if (partidos.length === 0) {
    txt.innerText = equipos.length === 0 ? "Esperando equipos..." : `${equipos.length} equipo(s) inscrito(s). Pendiente de generar enfrentamientos.`;
    return;
  }
  const jugados = partidos.filter(p => p.jugado).length;
  const pendientes = partidos.length - jugados;
  txt.innerText = pendientes === 0
    ? `Torneo finalizado (${jugados} partidos jugados).`
    : `En juego: ${jugados} partido(s) jugado(s) y ${pendientes} pendiente(s).`;
}

function pintarListaEquipos() {
  const lista = document.getElementById("listaEquipos");
  lista.innerHTML = "";
  for (const e of equipos) {
    const li = document.createElement("li");
    li.textContent = e.nombre;
    lista.appendChild(li);
  }
  actualizarEstado();
}

function pintarPartidos() {
  const contenedor = document.getElementById("contenedorPartidos");
  contenedor.innerHTML = "";

  if (partidos.length === 0) {
    const p = document.createElement("p");
    p.textContent = "Añade equipos y genera el torneo para ver los partidos.";
    contenedor.appendChild(p);
    return;
  }

  for (const p of partidos) {
    const fila = document.createElement("div");
    fila.className = "partido-item";

    const local = document.createElement("span");
    local.textContent = nombreEquipo(p.equipo1Id);

    const input1 = document.createElement("input");
    input1.type = "number";
    input1.min = "0";
    input1.id = `goles1-${p.id}`;
    input1.value = p.goles1 === null ? "" : p.goles1;

    const separador = document.createElement("span");
    separador.textContent = "-";

    const input2 = document.createElement("input");
    input2.type = "number";
    input2.min = "0";
    input2.id = `goles2-${p.id}`;
    input2.value = p.goles2 === null ? "" : p.goles2;

    const visitante = document.createElement("span");
    visitante.textContent = nombreEquipo(p.equipo2Id);

    const boton = document.createElement("button");
    boton.textContent = p.jugado ? "Actualizar" : "Guardar";
    boton.addEventListener("click", () => {
      handlerGuardarResultado(p.id, input1.id, input2.id);
      boton.textContent = p.jugado ? "Actualizar" : "Guardar";
    });

    fila.append(local, input1, separador, input2, visitante, boton);
    contenedor.appendChild(fila);
  }
}

function pintarTablaClasificacion() {
  const tabla = calcularTablaPosiciones();
  const cuerpo = document.getElementById("tablaClasificacion");
  cuerpo.innerHTML = "";

  tabla.forEach((t, i) => {
    const tr = document.createElement("tr");
    const valores = [i + 1, t.nombre, t.pj, t.pg, t.pe, t.pp, t.gf, t.gc, t.puntos];
    for (const v of valores) {
      const td = document.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    }
    cuerpo.appendChild(tr);
  });

  actualizarEstado();
}

function obtenerEstadisticas() {
  let totalGoles = 0;
  for (const p of partidos) {
    if (p.jugado) {
      totalGoles += p.goles1 + p.goles2;
    }
  }

  const tabla = calcularTablaPosiciones();
  let maxGoleador = "-";
  if (tabla.length > 0) {
    const maxGf = Math.max(...tabla.map(t => t.gf));
    if (maxGf > 0) {
      maxGoleador = tabla
        .filter(t => t.gf === maxGf)
        .map(t => t.nombre)
        .join(", ") + ` (${maxGf} goles)`;
    }
  }

  return { totalGoles: totalGoles, maxGoleador: maxGoleador };
}

function reiniciarTorneo() {
  equipos = [];
  partidos = [];
  document.getElementById("inputEquipo").value = "";
  pintarListaEquipos();
  pintarPartidos();
  pintarTablaClasificacion();
  document.getElementById("txtTotalGoles").innerText = 0;
  document.getElementById("txtMaxGoleador").innerText = "-";
  document.getElementById("txtEstado").innerText = "Esperando equipos...";
}

function handlerAgregarEquipo() {
  const input = document.getElementById("inputEquipo");
  if (agregarEquipo(input.value)) {
    input.value = "";
    pintarListaEquipos();
  } else {
    alert("Nombre de equipo inválido o duplicado.");
  }
}

function handlerGenerarTorneo() {
  generarEnfrentamientos();
  pintarPartidos();
  pintarTablaClasificacion();
}

function handlerGuardarResultado(partidoId, inputId1, inputId2) {
  const g1 = parseInt(document.getElementById(inputId1).value);
  const g2 = parseInt(document.getElementById(inputId2).value);

  registrarResultado(partidoId, g1, g2);
  pintarTablaClasificacion();

  const stats = obtenerEstadisticas();
  document.getElementById("txtTotalGoles").innerText = stats.totalGoles;
  document.getElementById("txtMaxGoleador").innerText = stats.maxGoleador;
}

function handlerReiniciarTorneo() {
  if (confirm("¿Seguro que deseas reiniciar todo el torneo?")) {
    reiniciarTorneo();
  }
}
