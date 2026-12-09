(() => {
  'use strict';

  const peligros = [
    { peligro: "Piso mojado en zona de cuajado", area: "Producción", clasificacion: "Condiciones de seguridad", riesgo: "Alto", control: "Piso antideslizante, señalización y calzado adecuado" },
    { peligro: "Quemaduras en la pasteurización", area: "Producción", clasificacion: "Condiciones de seguridad", riesgo: "Alto", control: "Guantes térmicos y procedimiento de manejo de calderas" },
    { peligro: "Productos de limpieza y desinfección", area: "Producción", clasificacion: "Químico", riesgo: "Medio", control: "Fichas de seguridad, EPP y almacenamiento rotulado" },
    { peligro: "Contaminación bacteriana de la leche", area: "Producción", clasificacion: "Biológico", riesgo: "Medio", control: "Higiene del personal y control de temperatura" },
    { peligro: "Frío en cuarto de maduración", area: "Cuarto frío", clasificacion: "Físico", riesgo: "Medio", control: "Ropa térmica y rotación de turnos" },
    { peligro: "Levantamiento de canastillas de queso", area: "Empaque y despachos", clasificacion: "Biomecánico", riesgo: "Alto", control: "Carros transportadores y capacitación en manejo de cargas" },
    { peligro: "Ruido de maquinaria de empaque", area: "Empaque y despachos", clasificacion: "Físico", riesgo: "Medio", control: "Protección auditiva y mantenimiento de equipos" },
    { peligro: "Postura sentada prolongada", area: "Desarrollo de software", clasificacion: "Biomecánico", riesgo: "Medio", control: "Silla ajustable y pausas activas" },
    { peligro: "Fatiga visual por pantallas", area: "Desarrollo de software", clasificacion: "Físico", riesgo: "Medio", control: "Regla 20-20-20 y control de reflejos" },
    { peligro: "Carga mental y estrés por entregas", area: "Desarrollo de software", clasificacion: "Psicosocial", riesgo: "Medio", control: "Planeación de tareas y límites de jornada" },
    { peligro: "Cables en el paso", area: "Cuarto de servidores", clasificacion: "Condiciones de seguridad", riesgo: "Bajo", control: "Canalizar cables y despejar rutas" },
    { peligro: "Riesgo eléctrico en el rack", area: "Cuarto de servidores", clasificacion: "Condiciones de seguridad", riesgo: "Alto", control: "Solo personal autorizado y bloqueo y etiquetado" },
    { peligro: "Sismo", area: "Administración", clasificacion: "Fenómenos naturales", riesgo: "Bajo", control: "Plan de emergencias y simulacros" }
  ];

  const $fRiesgo = document.getElementById('fRiesgo');
  const $fArea = document.getElementById('fArea');
  const $fClase = document.getElementById('fClase');
  const $cuerpo = document.getElementById('cuerpoMatriz');
  const $estadoMatriz = document.getElementById('estadoMatriz');

  
  function llenarSelect(select, opciones) {
    opciones.forEach(valor => {
      const op = document.createElement('option');
      op.value = valor;
      op.textContent = valor;
      select.appendChild(op);
    });
  }

  
  const unicos = prop => [...new Set(peligros.map(p => p[prop]))];

  llenarSelect($fRiesgo, ['Alto', 'Medio', 'Bajo']);
  llenarSelect($fArea, unicos('area'));
  llenarSelect($fClase, unicos('clasificacion'));

  function pintarMatriz() {
    
    const lista = peligros.filter(p =>
      (!$fRiesgo.value || p.riesgo === $fRiesgo.value) &&
      (!$fArea.value || p.area === $fArea.value) &&
      (!$fClase.value || p.clasificacion === $fClase.value)
    );

    $cuerpo.innerHTML = lista.map(p => `
      <tr>
        <td>${p.peligro}</td>
        <td>${p.area}</td>
        <td>${p.clasificacion}</td>
        <td><span class="nivel nivel-${p.riesgo}">${p.riesgo}</span></td>
        <td>${p.control}</td>
      </tr>`).join('') ||
      '<tr><td colspan="5">No hay peligros con esos filtros.</td></tr>';

    $estadoMatriz.textContent = `Mostrando ${lista.length} de ${peligros.length} peligros`;
  }

  [$fRiesgo, $fArea, $fClase].forEach(s => s.addEventListener('change', pintarMatriz));
  pintarMatriz();
  const rutinas = {
    "Manos": [
      "Abre y cierra los puños 10 veces.",
      "Gira las muñecas 10 veces hacia cada lado.",
      "Estira cada dedo con suavidad durante 10 segundos.",
      "Junta las palmas frente al pecho y empuja 15 segundos."
    ],
    "Tronco": [
      "Sentado y con la espalda recta, gira el tronco a la derecha 15 segundos.",
      "Repite hacia la izquierda 15 segundos.",
      "Entrelaza las manos y estira los brazos hacia arriba 15 segundos.",
      "Levántate y camina un minuto."
    ],
    "Vista": [
      "Mira algo a 6 metros durante 20 segundos.",
      "Parpadea despacio 10 veces.",
      "Mueve los ojos a los lados sin mover la cabeza.",
      "Cubre los ojos con las palmas 20 segundos."
    ]
  };

  const $tabs = document.getElementById('tabsPausas');
  const $rutina = document.getElementById('rutina');

  function mostrarRutina(nombre) {
    
    $tabs.querySelectorAll('button').forEach(b =>
      b.classList.toggle('activa', b.textContent === nombre));

    $rutina.innerHTML = `<h3>Rutina para ${nombre.toLowerCase()}</h3>
      <ol>${rutinas[nombre].map(paso => `<li>${paso}</li>`).join('')}</ol>`;
  }

  Object.keys(rutinas).forEach(nombre => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = nombre;
    b.addEventListener('click', () => mostrarRutina(nombre));
    $tabs.appendChild(b);
  });
  $rutina.addEventListener('click', e => {
    const li = e.target.closest('li');
    if (li) li.classList.toggle('hecho');
  });

  mostrarRutina('Manos');
  const $reloj = document.getElementById('reloj');
  const $fase = document.getElementById('faseFatiga');
  const $tiempo = document.getElementById('tiempoFatiga');
  const $msg = document.getElementById('mensajeFatiga');
  const $btn = document.getElementById('btnFatiga');
  const $prueba = document.getElementById('modoPrueba');

  let fase = 'trabajo';
  let restante = 0;
  let intervalo = null;

  const duracionTrabajo = () => ($prueba.checked ? 10 : 20 * 60);
  const DURACION_DESCANSO = 20;

  function formato(seg) {
    const m = String(Math.floor(seg / 60)).padStart(2, '0');
    const s = String(seg % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function mostrarFatiga() {
    $tiempo.textContent = formato(restante);
    $reloj.classList.toggle('descanso', fase === 'descanso');
    if (fase === 'descanso') {
      $fase.textContent = '👀 ¡Descanso visual!';
      $msg.textContent = 'Mira algo a 6 metros de distancia.';
    } else {
      $fase.textContent = '💻 Trabajando';
      $msg.textContent = 'Próximo descanso visual en...';
    }
  }

  function tick() {
    restante--;
    if (restante < 0) {
      
      fase = fase === 'trabajo' ? 'descanso' : 'trabajo';
      restante = fase === 'trabajo' ? duracionTrabajo() : DURACION_DESCANSO;
    }
    mostrarFatiga();
  }

  $btn.addEventListener('click', () => {
    if (intervalo) {
      
      clearInterval(intervalo);
      intervalo = null;
      fase = 'trabajo';
      restante = duracionTrabajo();
      mostrarFatiga();
      $fase.textContent = 'Detenido';
      $btn.textContent = 'Iniciar';
    } else {
      fase = 'trabajo';
      restante = duracionTrabajo();
      mostrarFatiga();
      intervalo = setInterval(tick, 1000);   
      $btn.textContent = 'Detener';
    }
  });

  $prueba.addEventListener('change', () => {
    if (!intervalo) $tiempo.textContent = formato(duracionTrabajo());
  });

  const titulos = Array.from({ length: 20 }, (_, i) => `Peligro ${i + 1}`);
const fotos = titulos.map((titulo, i) => {
  const n = String(i + 1).padStart(2, '0');
  return {
    titulo,
    antes: encodeURI(`imagenes/peligro${n}-antes (${i + 1}).jpeg`),
    despues: `imagenes/peligro${n}-despues.jpeg`
  };
});
  const $grid = document.getElementById('galeriaGrid');

  $grid.innerHTML = fotos.map((f, i) => `
    <article class="foto" data-i="${i}" data-vista="antes">
      <div class="espacio-img" data-etiqueta="Falta ${f.antes}">
        <img src="${f.antes}" alt="${f.titulo} (antes)">
      </div>
      <h3>${f.titulo} · Antes</h3>
      <button type="button" class="btn-foto">Ver después</button>
    </article>`).join('');

  
  $grid.addEventListener('error', e => {
    if (e.target.tagName === 'IMG') {
      e.target.closest('.espacio-img').classList.add('sin-imagen');
    }
  }, true);


  $grid.addEventListener('click', e => {
    const boton = e.target.closest('.btn-foto');
    if (!boton) return;

    const tarjeta = boton.closest('.foto');
    const f = fotos[tarjeta.dataset.i];
    const nueva = tarjeta.dataset.vista === 'antes' ? 'despues' : 'antes';
    const etiqueta = nueva === 'antes' ? 'Antes' : 'Después';

    tarjeta.dataset.vista = nueva;
    const caja = tarjeta.querySelector('.espacio-img');
    caja.classList.remove('sin-imagen');
    caja.dataset.etiqueta = `Falta ${f[nueva]}`;
    const img = tarjeta.querySelector('img');
    img.src = f[nueva];
    img.alt = `${f.titulo} (${etiqueta.toLowerCase()})`;
    tarjeta.querySelector('h3').textContent = `${f.titulo} · ${etiqueta}`;
    boton.textContent = nueva === 'antes' ? 'Ver después' : 'Ver antes';
  });
})();
