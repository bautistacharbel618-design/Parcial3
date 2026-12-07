const API = 'https://jsonplaceholder.typicode.com';

let usuarios = [];
let usuarioSeleccionado = null;


// FUNCIONES AUXILIARES

function escapar(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, letra => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[letra]);
}

function mostrarMensaje(texto) {
    document.getElementById("mensaje").textContent = texto;
}

function ocultarSecciones() {
    document.querySelectorAll(".seccion").forEach(seccion => {
        seccion.classList.add("d-none");
    });
}

function mostrarSeccion(id) {
    document.getElementById(id).classList.remove("d-none");
}

function activarTab(tabId) {
    document.querySelectorAll(".nav-link").forEach(tab => {
        tab.classList.remove("active");
    });
    const tab = document.getElementById(tabId);
    if (tab) tab.classList.add("active");
}

function mostrarDatos() {
    ocultarSecciones();
    mostrarSeccion("informacion");
    activarTab("tab-datos");
}


// OBTENER USUARIOS

async function obtenerusuarios() {
    try {
        mostrarMensaje("Cargando usuarios...");

        const respuesta = await fetch(API + '/users');

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los usuarios");
        }

        usuarios = await respuesta.json();
        renderizarUsuarios(usuarios);
        mostrarMensaje("Usuarios cargados.");
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al cargar usuarios.");
    }
}


// RENDERIZAR USUARIOS

function renderizarUsuarios(usuarios) {
    const div = document.getElementById("users");
    let lista = '';

    usuarios.forEach(user => {
        lista += `
            <button
                type="button"
                id="user-btn-${user.id}"
                class="list-group-item list-group-item-action"
                onclick="obtenerInfo(${user.id})">
                ${escapar(user.name)}
            </button>
        `;
    });

    div.innerHTML = lista;
}


// OBTENER INFORMACIÓN DEL USUARIO

async function obtenerInfo(id) {
    try {
        mostrarMensaje("Consultando usuario...");

        const respuesta = await fetch(API + "/users/" + id);

        if (!respuesta.ok) {
            throw new Error("Usuario no encontrado");
        }

        const info = await respuesta.json();
        usuarioSeleccionado = info;

        // Marcar usuario activo en la lista
        document.querySelectorAll("#users .list-group-item").forEach(btn => {
            btn.classList.remove("active");
        });
        const btnActivo = document.getElementById("user-btn-" + id);
        if (btnActivo) btnActivo.classList.add("active");

        // Mostrar panel principal y ocultar aviso inicial
        document.getElementById("sinSeleccion").classList.add("d-none");
        document.getElementById("panelUsuario").classList.remove("d-none");

        // Cabecera del panel
        document.getElementById("tituloUsuario").textContent = info.name;
        document.getElementById("subtituloUsuario").textContent = "@" + info.username + " • " + info.email;

        mostrarDatos();

        // DATOS PERSONALES
        document.getElementById("id").textContent = info.id;
        document.getElementById("name").textContent = info.name;
        document.getElementById("username").textContent = info.username;
        document.getElementById("email").textContent = info.email;

        // DIRECCIÓN
        document.getElementById("street").textContent = info.address.street;
        document.getElementById("suite").textContent = info.address.suite;
        document.getElementById("city").textContent = info.address.city;
        document.getElementById("zipcode").textContent = info.address.zipcode;
        document.getElementById("lat").textContent = info.address.geo.lat;
        document.getElementById("lng").textContent = info.address.geo.lng;

        // CONTACTO
        document.getElementById("phone").textContent = info.phone;
        document.getElementById("website").textContent = info.website;

        // EMPRESA
        document.getElementById("nameC").textContent = info.company.name;
        document.getElementById("catchphrase").textContent = info.company.catchPhrase;
        document.getElementById("bs").textContent = info.company.bs;

        mostrarMensaje("Usuario: " + info.name);
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al obtener información del usuario.");
    }
}


// OBTENER POSTS

async function renderizarPost() {
    if (!usuarioSeleccionado) return;

    try {
        mostrarMensaje("Cargando publicaciones...");

        const respuesta = await fetch(API + '/posts?userId=' + usuarioSeleccionado.id);

        if (!respuesta.ok) {
            throw new Error("Error al consultar posts");
        }

        const posts = await respuesta.json();
        const tbody = document.getElementById("obtenerposts");
        let tabla = '';

        posts.forEach(post => {
            tabla += `
                <tr>
                    <td>${post.id}</td>
                    <td class="fw-medium">${escapar(post.title)}</td>
                    <td>${escapar(post.body)}</td>
                    <td class="text-end">
                        <button
                            class="btn btn-outline-primary btn-sm"
                            onclick="obtenerComentarios(${post.id})">
                            Comentarios
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = tabla;

        ocultarSecciones();
        mostrarSeccion("seccionPosts");
        activarTab("tab-posts");
        mostrarMensaje("Publicaciones cargadas.");
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al cargar publicaciones.");
    }
}


// OBTENER COMENTARIOS

async function obtenerComentarios(id) {
    try {
        mostrarMensaje("Cargando comentarios...");

        const respuesta = await fetch(API + '/comments?postId=' + id);

        if (!respuesta.ok) {
            throw new Error("Error al consultar comentarios");
        }

        const comentarios = await respuesta.json();
        const tbody = document.getElementById("obtenercomentarios");
        let tabla = '';

        comentarios.forEach(comment => {
            tabla += `
                <tr>
                    <td>${comment.id}</td>
                    <td class="fw-medium">${escapar(comment.name)}</td>
                    <td>${escapar(comment.email)}</td>
                    <td>${escapar(comment.body)}</td>
                </tr>
            `;
        });

        tbody.innerHTML = tabla;

        ocultarSecciones();
        mostrarSeccion("seccionComentarios");
        mostrarMensaje("Comentarios cargados.");
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al cargar comentarios.");
    }
}


// OBTENER ALBUMS

async function obtenerAlbums() {
    if (!usuarioSeleccionado) return;

    try {
        mostrarMensaje("Cargando álbumes...");

        const respuesta = await fetch(API + '/albums?userId=' + usuarioSeleccionado.id);

        if (!respuesta.ok) {
            throw new Error("Error al consultar álbumes");
        }

        const albums = await respuesta.json();
        const tbody = document.getElementById("obteneralbums");
        let tabla = '';

        albums.forEach(album => {
            tabla += `
                <tr>
                    <td>${album.id}</td>
                    <td>${escapar(album.title)}</td>
                    <td class="text-end">
                        <button
                            class="btn btn-outline-primary btn-sm"
                            onclick="obtenerFotos(${album.id})">
                            Ver fotos
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = tabla;

        ocultarSecciones();
        mostrarSeccion("seccionAlbums");
        activarTab("tab-albums");
        mostrarMensaje("Álbumes cargados.");
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al cargar álbumes.");
    }
}


// OBTENER FOTOS

async function obtenerFotos(id) {
    try {
        mostrarMensaje("Cargando fotografías...");

        const respuesta = await fetch(API + '/photos?albumId=' + id);

        if (!respuesta.ok) {
            throw new Error("Error al consultar fotografías");
        }

        const fotos = await respuesta.json();
        const tbody = document.getElementById("obtenerphotos");
        let tabla = '';

        fotos.forEach(photo => {
            tabla += `
                <tr>
                    <td>${photo.id}</td>
                    <td>${escapar(photo.title)}</td>
                    <td>
                        <a href="${escapar(photo.url)}"
                           target="_blank"
                           rel="noopener noreferrer">
                            <img
                                class="img-thumbnail"
                                width="65"
                                src="${escapar(photo.thumbnailUrl)}"
                                alt="Fotografía">
                        </a>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = tabla;

        ocultarSecciones();
        mostrarSeccion("seccionFotos");
        mostrarMensaje("Fotografías cargadas.");
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al cargar fotografías.");
    }
}


// OBTENER TODOS

async function obtenerTodos() {
    if (!usuarioSeleccionado) return;

    try {
        mostrarMensaje("Cargando tareas...");

        const respuesta = await fetch(API + '/todos?userId=' + usuarioSeleccionado.id);

        if (!respuesta.ok) {
            throw new Error("Error al consultar tareas");
        }

        const todos = await respuesta.json();
        const tbody = document.getElementById("obtenertodos");
        let tabla = '';

        todos.forEach(todo => {
            tabla += `
                <tr>
                    <td>${todo.id}</td>
                    <td>${escapar(todo.title)}</td>
                    <td>
                        <span class="badge ${todo.completed ? 'bg-success' : 'bg-danger'}">
                            ${todo.completed ? 'Completado' : 'Pendiente'}
                        </span>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = tabla;

        ocultarSecciones();
        mostrarSeccion("seccionTodos");
        activarTab("tab-todos");
        mostrarMensaje("Tareas cargadas.");
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al cargar tareas.");
    }
}


// INICIAR APLICACIÓN

obtenerusuarios();