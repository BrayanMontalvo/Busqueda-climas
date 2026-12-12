// ===== BUSCAMOS LOS ELEMENTOS DEL HTML =====
const buscador = document.getElementById("buscador");
const inputciudad = document.getElementById("ciudad");
const mensaje = document.getElementById("mensaje");

// elementos de la tarjeta del clima actual
const seccionactual = document.getElementById("actual");
const textolugar = document.getElementById("lugar");
const textoicono = document.getElementById("icono");
const textotemperatura = document.getElementById("temperatura");
const textodescripcion = document.getElementById("descripcion");
const textosensacion = document.getElementById("sensacion");
const textohumedad = document.getElementById("humedad");
const textoviento = document.getElementById("viento");

// (PASO 5) elementos del pronóstico
const seccionpronostico = document.getElementById("pronostico");
const contenedordias = document.getElementById("dias");


// ===== AYUDANTE: MOSTRAR MENSAJES =====
// muestra un texto; si eserror es true, lo pinta como error
function mostrarmensaje(texto, eserror) {
    mensaje.textContent = texto;
    if (eserror) {
        mensaje.classList.add("error");
    } else {
        mensaje.classList.remove("error");
    }
}


// ===== AYUDANTE: TRADUCIR EL CÓDIGO DEL CLIMA =====
// convierte el weather_code en un ícono y un texto
function interpretarclima(codigo) {
    if (codigo === 0) {
        return { icono: "\u{2600}", texto: "Despejado" };
    }
    if (codigo === 1) {
        return { icono: "\u{1F324}", texto: "Mayormente despejado" };
    }
    if (codigo === 2) {
        return { icono: "\u{26C5}", texto: "Parcialmente nublado" };
    }
    if (codigo === 3) {
        return { icono: "\u{2601}", texto: "Nublado" };
    }
    if (codigo === 45 || codigo === 48) {
        return { icono: "\u{1F32B}", texto: "Neblina" };
    }
    if (codigo >= 51 && codigo <= 57) {
        return { icono: "\u{1F326}", texto: "Llovizna" };
    }
    if (codigo >= 61 && codigo <= 67) {
        return { icono: "\u{1F327}", texto: "Lluvia" };
    }
    if (codigo >= 71 && codigo <= 77) {
        return { icono: "\u{2744}", texto: "Nieve" };
    }
    if (codigo >= 80 && codigo <= 82) {
        return { icono: "\u{1F327}", texto: "Chubascos" };
    }
    if (codigo === 85 || codigo === 86) {
        return { icono: "\u{1F328}", texto: "Chubascos de nieve" };
    }
    if (codigo >= 95) {
        return { icono: "\u{26C8}", texto: "Tormenta" };
    }
    // si llega un código que no conocemos
    return { icono: "\u{1F321}", texto: "Desconocido" };
}


// ===== (PASO 5) AYUDANTE: NOMBRE DEL DÍA =====
// convierte "2026-12-11" en "Vie"; el primer día dice "Hoy"
function nombredia(fecha, posicion) {
    if (posicion === 0) {
        return "Hoy";
    }

    // le ponemos mediodía para evitar que la zona horaria cambie el día
    const dia = new Date(fecha + "T12:00:00");

    const nombres = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    return nombres[dia.getDay()];
}


// ===== PEDIDO 1: CIUDAD → COORDENADAS =====
// le pregunta a la API dónde queda la ciudad
async function buscarcoordenadas(ciudad) {

    // armamos el link, igual que el que pegaste en el navegador
    const url = "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(ciudad)
        + "&count=1&language=es";

    // hacemos el pedido y ESPERAMOS la respuesta
    const respuesta = await fetch(url);

    // convertimos la respuesta (texto JSON) en un objeto de JS
    const datos = await respuesta.json();

    // si la API no encontró nada, no viene "results"
    if (!datos.results) {
        return null;
    }

    // devolvemos el primer resultado (la ciudad encontrada)
    return datos.results[0];
}


// ===== PEDIDO 2: COORDENADAS → CLIMA =====
// le pide a la API el clima de esas coordenadas
async function buscarclima(latitud, longitud) {

    // el mismo link largo del experimento, pero armado con las coordenadas
    const url = "https://api.open-meteo.com/v1/forecast"
        + "?latitude=" + latitud
        + "&longitude=" + longitud
        + "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature"
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
        + "&timezone=auto";

    const respuesta = await fetch(url);

    // si el servidor respondió con error, lo lanzamos para que lo atrape el catch
    if (!respuesta.ok) {
        throw new Error("La API del clima respondió con error");
    }

    return await respuesta.json();
}


// ===== DIBUJAR EL CLIMA ACTUAL =====
// llena la tarjeta con los datos que llegaron de la API
function mostrarclimaactual(nombre, datos) {

    // la parte "current" del JSON
    const actual = datos.current;

    // traducimos el código a ícono y texto
    const clima = interpretarclima(actual.weather_code);

    // llenamos cada parte de la tarjeta
    textolugar.textContent = nombre;
    textoicono.textContent = clima.icono;
    textodescripcion.textContent = clima.texto;
    textotemperatura.textContent = Math.round(actual.temperature_2m) + "°C";
    textosensacion.textContent = Math.round(actual.apparent_temperature) + "°C";
    textohumedad.textContent = actual.relative_humidity_2m + "%";
    textoviento.textContent = Math.round(actual.wind_speed_10m) + " km/h";

    // mostramos la tarjeta
    seccionactual.classList.remove("oculto");
}


// ===== (PASO 5) DIBUJAR EL PRONÓSTICO =====
// crea una tarjetita por cada día de la parte "daily"
function mostrarpronostico(datos) {

    // borramos los días que había antes
    contenedordias.innerHTML = "";

    // la parte "daily" del JSON
    const diario = datos.daily;

    // recorremos las fechas; "posicion" nos dice qué número de día es (0, 1, 2...)
    diario.time.forEach(function (fecha, posicion) {

        // con la misma posición sacamos el código, la máxima y la mínima de ese día
        const clima = interpretarclima(diario.weather_code[posicion]);
        const maxima = Math.round(diario.temperature_2m_max[posicion]);
        const minima = Math.round(diario.temperature_2m_min[posicion]);

        // creamos la tarjetita del día
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("dia");

        // al pasar el mouse muestra la descripción (ej: "Llovizna")
        tarjeta.title = clima.texto;

        // estos datos vienen de la API (números), no del usuario
        tarjeta.innerHTML = `
            <span class="dia-nombre">${nombredia(fecha, posicion)}</span>
            <span class="dia-icono">${clima.icono}</span>
            <span class="dia-max">${maxima}°</span>
            <span class="dia-min">${minima}°</span>
        `;

        contenedordias.appendChild(tarjeta);
    });

    // mostramos la sección
    seccionpronostico.classList.remove("oculto");
}


// ===== (PASO 5) ESCONDER RESULTADOS =====
// se usa cuando hay un error, para no dejar datos viejos en pantalla
function esconderresultados() {
    seccionactual.classList.add("oculto");
    seccionpronostico.classList.add("oculto");
}


// ===== (PASO 5) BUSCAR: TODO EL PROCESO =====
// la sacamos a una función para usarla desde el buscador Y al abrir la página
async function buscar(ciudad) {

    // validamos que haya escrito algo
    if (ciudad === "") {
        mostrarmensaje("Escribe el nombre de una ciudad", true);
        return;
    }

    // avisamos que estamos buscando
    mostrarmensaje("Buscando...", false);

    try {
        // PEDIDO 1: pedimos las coordenadas y esperamos
        const lugar = await buscarcoordenadas(ciudad);

        // si no la encontró, escondemos todo y avisamos
        if (lugar === null) {
            esconderresultados();
            mostrarmensaje("No encontré la ciudad \"" + ciudad + "\"", true);
            return;
        }

        // armamos el nombre: ciudad, región, país (si existen)
        let nombre = lugar.name;
        if (lugar.admin1) {
            nombre = nombre + ", " + lugar.admin1;
        }
        if (lugar.country) {
            nombre = nombre + ", " + lugar.country;
        }

        // PEDIDO 2: con las coordenadas, pedimos el clima
        mostrarmensaje("Cargando el clima...", false);
        const datos = await buscarclima(lugar.latitude, lugar.longitude);

        // dibujamos todo y borramos el mensaje
        mostrarclimaactual(nombre, datos);
        mostrarpronostico(datos);
        mostrarmensaje("", false);

        // (PASO 5) recordamos la ciudad para la próxima vez
        localStorage.setItem("ultimaciudad", ciudad);

    } catch (error) {
        // si falló la conexión (sin internet, API caída, etc.)
        esconderresultados();
        mostrarmensaje("No se pudo conectar. Revisa tu internet.", true);
    }
}


// ===== AL ENVIAR EL BUSCADOR =====
buscador.addEventListener("submit", function (evento) {
    // evitamos que la página se recargue
    evento.preventDefault();
    // buscamos lo que escribió el usuario
    buscar(inputciudad.value.trim());
});


// ===== (PASO 5) AL ABRIR LA PÁGINA =====
// si había una ciudad guardada, la buscamos sola
const ultimaciudad = localStorage.getItem("ultimaciudad");
if (ultimaciudad !== null) {
    inputciudad.value = ultimaciudad;
    buscar(ultimaciudad);
}