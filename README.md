# 🌤️ Clima Ahora

Buscador de clima en tiempo real: escribes una ciudad y te muestra el clima actual y el pronóstico de los próximos 7 días.

## Demo
👉 [Ver proyecto en vivo](https://github.com/BrayanMontalvo/Busqueda-climas/)

## Funciones
- Buscar cualquier ciudad del mundo
- Clima actual: temperatura, sensación térmica, humedad y viento
- Ícono y descripción según el tipo de clima
- Pronóstico de 7 días con máxima y mínima
- Mensajes de "Cargando..." y de error (ciudad no encontrada o sin internet)
- Recuerda la última ciudad buscada
- Diseño adaptable a celular

## Cómo funciona
La app hace 2 pedidos seguidos a la API gratuita de Open-Meteo:
1. **Geocodificación:** convierte el nombre de la ciudad en coordenadas (latitud y longitud).
2. **Clima:** con esas coordenadas, trae el clima actual y el pronóstico.

## Tecnologías
- HTML
- CSS (Grid, Flexbox y efecto glassmorphism)
- JavaScript (fetch, async/await, localStorage)
- API de [Open-Meteo](https://open-meteo.com/)

## Autor
Brayan Montalvo
