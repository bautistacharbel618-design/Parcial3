// ================== CONFIGURACIÓN ==================
const API_KEY = "5be93516e8184673e54f22564859b1de"; // Pégala desde https://home.openweathermap.org/api_keys
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";


// ================== UTILIDADES ==================
const $ = (id) => document.getElementById(id);

function mostrarAlerta(mensaje, tipo = "danger") {
  $("alerta").innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}

async function pedirClima(params) {
  const query = new URLSearchParams({
    ...params,
    appid: API_KEY,
    units: "metric",
    lang: "es",
  });
  const resp = await fetch(`${BASE_URL}?${query}`);
  if (resp.status === 401) throw new Error("API key inválida o aún no activada (puede tardar un rato).");
  if (resp.status === 404) throw new Error("No encontré ese lugar. Revisa el nombre.");
  if (!resp.ok) throw new Error("Error al consultar el clima.");
  return resp.json();
}

function hora(unix, offset) {
  const d = new Date((unix + offset) * 1000);
  return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
}

// ================== TARJETAS ==================
function tarjetaGrande(d, clave) {
  const icono = `https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png`;
  return `
    <div class="card shadow border-0">
      <div class="card-body">
        <div class="row align-items-center">
          <div class="col-md-5 text-center text-md-start">
            <h3 class="card-title mb-0">${d.name}, ${d.sys.country}</h3>
            <p class="text-muted text-capitalize mb-0">${d.weather[0].description}</p>
            <div class="d-flex align-items-center justify-content-center justify-content-md-start">
              <img src="${icono}" alt="" width="100" height="100">
              <span class="display-3 fw-bold">${Math.round(d.main.temp)}°C</span>
            </div>
          </div>
          <div class="col-md-7">
            <div class="row g-2 text-center">
              ${dato("bi-thermometer-half", "Sensación", Math.round(d.main.feels_like) + "°C")}
              ${dato("bi-droplet-fill", "Humedad", d.main.humidity + "%")}
              ${dato("bi-wind", "Viento", Math.round(d.wind.speed * 3.6) + " km/h")}
              ${dato("bi-speedometer2", "Presión", d.main.pressure + " hPa")}
              ${dato("bi-arrow-down-up", "Mín / Máx", Math.round(d.main.temp_min) + "° / " + Math.round(d.main.temp_max) + "°")}
              ${dato("bi-sunrise", "Amanecer", hora(d.sys.sunrise, d.timezone))}
              ${dato("bi-sunset", "Atardecer", hora(d.sys.sunset, d.timezone))}
              ${dato("bi-eye", "Visibilidad", (d.visibility / 1000).toFixed(1) + " km")}
            </div>
          </div>
        </div>
        <div class="text-end mt-3">
          <button type="button" class="btn btn-outline-primary btn-sm" onclick="abrirModal('${clave}')">
            <i class="bi bi-list-ul"></i> Ver todo
          </button>
        </div>
      </div>
    </div>`;
}

function dato(icono, titulo, valor) {
  return `
    <div class="col-6 col-lg-3">
      <div class="bg-body-tertiary rounded p-2 h-100">
        <i class="bi ${icono} text-primary"></i>
        <div class="small text-muted">${titulo}</div>
        <div class="fw-semibold">${valor}</div>
      </div>
    </div>`;
}

const CLIMA_WMO = {
  0: ["Despejado", "bi-sun-fill text-warning"],
  1: ["Mayormente despejado", "bi-cloud-sun-fill text-warning"],
  2: ["Parcialmente nublado", "bi-cloud-sun-fill text-secondary"],
  3: ["Nublado", "bi-cloud-fill text-secondary"],
  45: ["Niebla", "bi-cloud-fog2-fill text-secondary"],
  48: ["Niebla con escarcha", "bi-cloud-fog2-fill text-secondary"],
  51: ["Llovizna ligera", "bi-cloud-drizzle-fill text-primary"],
  53: ["Llovizna", "bi-cloud-drizzle-fill text-primary"],
  55: ["Llovizna intensa", "bi-cloud-drizzle-fill text-primary"],
  61: ["Lluvia ligera", "bi-cloud-rain-fill text-primary"],
  63: ["Lluvia", "bi-cloud-rain-fill text-primary"],
  65: ["Lluvia fuerte", "bi-cloud-rain-heavy-fill text-primary"],
  71: ["Nieve ligera", "bi-snow text-info"],
  73: ["Nieve", "bi-snow text-info"],
  75: ["Nieve fuerte", "bi-snow text-info"],
  80: ["Chubascos ligeros", "bi-cloud-rain-fill text-primary"],
  81: ["Chubascos", "bi-cloud-rain-fill text-primary"],
  82: ["Chubascos fuertes", "bi-cloud-rain-heavy-fill text-primary"],
  95: ["Tormenta", "bi-cloud-lightning-rain-fill text-danger"],
  96: ["Tormenta con granizo", "bi-cloud-lightning-rain-fill text-danger"],
  99: ["Tormenta fuerte con granizo", "bi-cloud-lightning-rain-fill text-danger"],
};

function tarjetaDia(fecha, codigo, max, min, lluvia, esHoy) {
  const [texto, icono] = CLIMA_WMO[codigo] || ["Variable", "bi-cloud-fill text-secondary"];
  const dia = esHoy
    ? "Hoy"
    : new Date(fecha + "T12:00:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric" });
  return `
    <div class="col-6 col-md-4 col-lg">
      <div class="card h-100 shadow-sm border-0 text-center ${esHoy ? "border border-primary" : ""}">
        <div class="card-body">
          <h6 class="card-title text-capitalize">${dia}</h6>
          <i class="bi ${icono} fs-1"></i>
          <div class="small text-muted">${texto}</div>
          <div class="mt-2">
            <span class="fw-bold">${Math.round(max)}°</span>
            <span class="text-muted">${Math.round(min)}°</span>
          </div>
          <div class="small text-primary mt-1"><i class="bi bi-droplet-fill"></i> ${lluvia ?? 0}%</div>
        </div>
      </div>
    </div>`;
}

// ================== MODAL "VER TODO" ==================
// Guarda la última consulta de cada tarjeta: { params, data }
const consultas = {};
let claveAbierta = null;

const DESTINO = { mi: "miClima", busqueda: "resultadoBusqueda" };

function cardinal(grados) {
  if (grados == null) return "—";
  const puntos = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  return puntos[Math.round(grados / 45) % 8];
}

function campo(titulo, valor, columnas = "col-6 col-md-3") {
  return `
    <div class="${columnas}">
      <label class="form-label small text-muted mb-1">${titulo}</label>
      <input type="text" class="form-control" value="${valor ?? "—"}" readonly>
    </div>`;
}

function seccion(titulo, contenido) {
  return `
    <h6 class="text-primary border-bottom pb-2 mt-4">${titulo}</h6>
    <div class="row g-3">${contenido}</div>`;
}

function detalleHTML(d) {
  const w = d.weather[0];
  const utc = d.timezone / 3600;
  const zona = "UTC" + (utc >= 0 ? "+" : "") + utc;
  const viento = d.wind.speed;
  const grados = d.wind.deg;
  const sea = d.main.sea_level != null ? d.main.sea_level + " hPa" : null;
  const grnd = d.main.grnd_level != null ? d.main.grnd_level + " hPa" : null;

  return `
    <div class="card bg-body-tertiary mb-2">
      <div class="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div class="d-flex align-items-center">
          <img src="https://openweathermap.org/img/wn/${w.icon}@2x.png" alt="" width="80" height="80">
          <div class="ms-2">
            <div class="display-5 fw-bold">${Math.round(d.main.temp)}°C</div>
            <div class="text-muted text-capitalize">${w.description}</div>
          </div>
        </div>
        <div class="text-end small text-muted">
          <div>Actualizado: <strong>${hora(d.dt, d.timezone)}</strong></div>
          <div>Zona horaria: <strong>${zona}</strong></div>
        </div>
      </div>
    </div>

    ${seccion("Ubicación y coordenadas",
      campo("Lugar / Municipio", d.name, "col-12 col-md-4") +
      campo("País", d.sys.country, "col-6 col-md-4") +
      campo("ID de ciudad", d.id, "col-6 col-md-4") +
      campo("Latitud", d.coord.lat, "col-6 col-md-4") +
      campo("Longitud", d.coord.lon, "col-6 col-md-4"))}

    ${seccion("Temperatura (°C)",
      campo("Actual", d.main.temp.toFixed(2) + " °C") +
      campo("Sensación", d.main.feels_like.toFixed(2) + " °C") +
      campo("Mínima", d.main.temp_min.toFixed(2) + " °C") +
      campo("Máxima", d.main.temp_max.toFixed(2) + " °C"))}

    ${seccion("Atmósfera, viento y presión",
      campo("Humedad (%)", d.main.humidity + " %") +
      campo("Nubosidad (%)", d.clouds.all + " %") +
      campo("Visibilidad (km)", (d.visibility / 1000).toFixed(1) + " km") +
      campo("Presión (hPa)", d.main.pressure + " hPa") +
      campo("Presión nivel mar", sea) +
      campo("Presión nivel suelo", grnd) +
      campo("Viento (m/s)", viento.toFixed(2) + " m/s (" + (viento * 3.6).toFixed(1) + " km/h)") +
      campo("Dirección / Ráfaga",
        cardinal(grados) + (grados != null ? " (" + grados + "°)" : "") +
        (d.wind.gust != null ? " / " + (d.wind.gust * 3.6).toFixed(1) + " km/h" : "")))}

    ${seccion("Ciclo solar (hora local)",
      campo("Amanecer", hora(d.sys.sunrise, d.timezone), "col-6") +
      campo("Atardecer", hora(d.sys.sunset, d.timezone), "col-6"))}`;
}

function pintarModal(d) {
  $("modalTitulo").textContent = `Clima en ${d.name}`;
  $("modalCuerpo").innerHTML = detalleHTML(d);
}

function abrirModal(clave) {
  const consulta = consultas[clave];
  if (!consulta) return;
  claveAbierta = clave;
  pintarModal(consulta.data);
  bootstrap.Modal.getOrCreateInstance($("modalDetalle")).show();
}

async function actualizarModal() {
  const consulta = consultas[claveAbierta];
  if (!consulta) return;
  const boton = $("btnActualizar");
  boton.disabled = true;
  boton.innerHTML = `<span class="spinner-border spinner-border-sm"></span> Actualizando...`;
  try {
    const d = await pedirClima(consulta.params);
    consulta.data = d;
    pintarModal(d);
    $(DESTINO[claveAbierta]).innerHTML = tarjetaGrande(d, claveAbierta);
  } catch (e) {
    $("modalCuerpo").insertAdjacentHTML("afterbegin",
      `<div class="alert alert-danger">${e.message}</div>`);
  } finally {
    boton.disabled = false;
    boton.innerHTML = `<i class="bi bi-arrow-clockwise"></i> Actualizar`;
  }
}

// ================== FUNCIONES PRINCIPALES ==================
function cargarMiClima() {
  if (!navigator.geolocation) {
    $("miClima").innerHTML = `<div class="alert alert-warning">Tu navegador no soporta geolocalización.</div>`;
    return;
  }
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      cargarPronostico(pos.coords.latitude, pos.coords.longitude);
      try {
        const params = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        const d = await pedirClima(params);
        consultas.mi = { params, data: d };
        $("miClima").innerHTML = tarjetaGrande(d, "mi");
      } catch (e) {
        $("miClima").innerHTML = `<div class="alert alert-danger">${e.message}</div>`;
      }
    },
    () => {
      $("miClima").innerHTML = `
        <div class="alert alert-warning mb-0">
          No pude obtener tu ubicación. Permite el acceso en el navegador o usa el buscador.
        </div>`;
      $("pronostico").innerHTML = "";
    },
    { timeout: 10000 }
  );
}

async function cargarPronostico(lat, lon) {
  $("pronostico").innerHTML = `<div class="text-center py-3"><div class="spinner-border text-primary"></div></div>`;
  try {
    const q = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto",
      forecast_days: 7,
    });
    const resp = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`);
    if (!resp.ok) throw new Error("No pude cargar el pronóstico.");
    const { daily } = await resp.json();
    $("pronostico").innerHTML = daily.time
      .map((f, i) =>
        tarjetaDia(f, daily.weather_code[i], daily.temperature_2m_max[i],
          daily.temperature_2m_min[i], daily.precipitation_probability_max[i], i === 0))
      .join("");
  } catch (e) {
    $("pronostico").innerHTML = `<div class="col-12"><div class="alert alert-danger">${e.message}</div></div>`;
  }
}

async function buscar(evento) {
  evento.preventDefault();
  const texto = $("inputBuscar").value.trim();
  if (!texto) return;
  $("alerta").innerHTML = "";
  try {
    const d = await pedirClima({ q: texto });
    // Al actualizar se vuelve a pedir por ID para obtener exactamente el mismo lugar
    consultas.busqueda = { params: { id: d.id }, data: d };
    $("resultadoBusqueda").innerHTML = tarjetaGrande(d, "busqueda");
    $("seccionBusqueda").classList.remove("d-none");
    $("seccionBusqueda").scrollIntoView({ behavior: "smooth" });
  } catch (e) {
    $("seccionBusqueda").classList.add("d-none");
    mostrarAlerta(e.message);
  }
}

// ================== INICIO ==================
$("formBuscar").addEventListener("submit", buscar);
$("btnActualizar").addEventListener("click", actualizarModal);
cargarMiClima();