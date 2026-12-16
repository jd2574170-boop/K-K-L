<script setup>
/**
 * /views/InicioView.vue
 * Pantalla inicial de la plantilla. Es el punto de partida para agregar los
 * modulos del proyecto: aqui no hay logica de negocio, solo una guia corta.
 */
import EncabezadoPagina from "@/components/Encabezados/EncabezadoPagina.vue";
</script>

<template>
  <q-page>
    <div class="contenedor-app">
      <EncabezadoPagina
        titulo="Inicio"
        subtitulo="Punto de partida de la aplicacion"
        icono="home"
      />

      <q-card flat class="tarjeta q-pa-lg">
        <div class="text-h6 text-weight-bold q-mb-sm">Plantilla lista</div>

        <p class="texto-suave q-mb-md">
          Para agregar un modulo nuevo:
        </p>

        <ol class="texto-suave q-pl-md q-mb-none">
          <li>
            Crea la vista en <code>src/views/</code>.
          </li>
          <li>
            Registra su ruta en <code>src/router/index.js</code>.
          </li>
          <li>
            Suma la opcion en el menu de
            <code>src/layouts/AdminLayout.vue</code>.
          </li>
        </ol>
      </q-card>
    </div>
  </q-page>
</template>
