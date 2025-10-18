document.addEventListener('DOMContentLoaded', function() {
    
    let inventario = [];
    const INVENTARIO_KEY = 'desesperanza_inventario';

    const inventarioPorDefecto = [
        { id: 101, img: 'img/concha.jpg', nombre: 'Concha de Vainilla', desc: 'Pan dulce tradicional mexicano.', precio: 12.00, stock: 150, temporada: 'Ninguna' },
        { id: 102, img: 'img/baguette.jpg', nombre: 'Baguette Rústica', desc: 'Pan francés de corteza crujiente.', precio: 35.00, stock: 80, temporada: 'Ninguna' },
        { id: 201, img: 'img/pan_muerto.jpg', nombre: 'Pan de Muerto', desc: 'Solo disponible en Oct-Nov.', precio: 45.00, stock: 200, temporada: 'Día de Muertos' }
    ];

    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const paginas = document.querySelectorAll('.pagina-app');
    const regionSelector = document.getElementById('regionSelector');
    const seasonalCards = document.querySelectorAll('.seasonal-card');
    const productModal = document.getElementById('productModal');
    const productForm = document.getElementById('productForm');
    const saveButton = document.getElementById('saveProduct');
    const errorMessage = document.getElementById('form-error-message');
    const modalTitle = document.getElementById('productModalLabel');
    const productIdInput = document.getElementById('productId');
    const inventoryTableBody = document.querySelector("#inventory-management tbody");

    function mostrarPagina(idPagina) {
        paginas.forEach(pagina => {
            pagina.style.display = 'none';
        });
        const paginaActiva = document.getElementById(idPagina);
        if (paginaActiva) {
            paginaActiva.style.display = 'block';
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.dataset.target;
            
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            mostrarPagina(targetId);
        });
    });

    function guardarInventario() {
        localStorage.setItem(INVENTARIO_KEY, JSON.stringify(inventario));
    }

    function cargarInventario() {
        const inventarioGuardado = localStorage.getItem(INVENTARIO_KEY);
        if (inventarioGuardado && inventarioGuardado !== '[]') {
            inventario = JSON.parse(inventarioGuardado);
        } else {
            inventario = inventarioPorDefecto;
            guardarInventario();
        }
    }

    function renderizarTabla() {
        inventoryTableBody.innerHTML = '';
        
        if (inventario.length === 0) {
            inventoryTableBody.innerHTML = '<tr><td colspan="8" class="text-center">No hay productos en el inventario.</td></tr>';
            return;
        }

        inventario.forEach(producto => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${producto.id}</td>
                <td><img src="${producto.img}" alt="${producto.nombre}" class="img-thumbnail"></td>
                <td>${producto.nombre}</td>
                <td>${producto.desc}</td>
                <td>$${parseFloat(producto.precio).toFixed(2)}</td>
                <td>${producto.stock}</td>
                <td>${producto.temporada}</td>
                <td class="text-center">
                    <button class="btn btn-warning btn-sm btn-edit" data-id="${producto.id}" data-bs-toggle="modal" data-bs-target="#productModal">Editar</button>
                    <button class="btn btn-danger btn-sm btn-delete" data-id="${producto.id}">Eliminar</button>
                </td>
            `;
            inventoryTableBody.appendChild(row);
        });
    }

    if (regionSelector) {
        regionSelector.addEventListener('click', function(e) {
            const button = e.target.closest('button');
            if (!button) return;

            const region = button.dataset.region;

            document.querySelectorAll('#regionSelector button').forEach(btn => {
                btn.classList.remove('active');
            });
            button.classList.add('active');

            seasonalCards.forEach(card => {
                if (card.dataset.season === region) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }
    
    function getSeasonName(seasonId) {
        const seasonMap = { '0': 'Ninguna', '1': 'Día de Muertos', '2': 'Halloween', '3': 'Navidad' };
        return seasonMap[seasonId] || 'Ninguna';
    }

    function getSeasonId(seasonName) {
        const seasonMap = { 'Ninguna': '0', 'Día de Muertos': '1', 'Halloween': '2', 'Navidad': '3' };
        return seasonMap[seasonName] || '0';
    }
    
    function agregarProducto(productData) {
        const nuevoId = Date.now();
        const temporadaNombre = getSeasonName(productData.temporada_id);

        const nuevoProducto = {
            id: nuevoId,
            img: productData.imagen_url || 'img/default.jpg',
            nombre: productData.nombre,
            desc: productData.descripcion,
            precio: parseFloat(productData.precio),
            stock: parseInt(productData.stock),
            temporada: temporadaNombre
        };

        inventario.push(nuevoProducto);
        guardarInventario();
        renderizarTabla();
    }

    function actualizarProducto(productData) {
        const temporadaNombre = getSeasonName(productData.temporada_id);
        const idActualizar = parseInt(productData.id);

        inventario = inventario.map(producto => {
            if (producto.id === idActualizar) {
                return {
                    id: idActualizar,
                    img: productData.imagen_url,
                    nombre: productData.nombre,
                    desc: productData.descripcion,
                    precio: parseFloat(productData.precio),
                    stock: parseInt(productData.stock),
                    temporada: temporadaNombre
                };
            }
            return producto;
        });

        guardarInventario();
        renderizarTabla();
    }

    function eliminarProducto(id) {
        const idEliminar = parseInt(id);
        
        if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
            inventario = inventario.filter(producto => producto.id !== idEliminar);
            guardarInventario();
            renderizarTabla();
        }
    }

    if (productModal) {
        productModal.addEventListener('hidden.bs.modal', function () {
            productForm.reset();
            productForm.classList.remove('was-validated');
            errorMessage.style.display = 'none';
            productIdInput.value = '';
        });

        productModal.addEventListener('show.bs.modal', function (event) {
            const button = event.relatedTarget;
            
            if (button && button.classList.contains('btn-edit')) {
                modalTitle.textContent = 'Editar Producto';
                const id = button.dataset.id;
                
                const producto = inventario.find(p => p.id == id);

                if (producto) {
                    productIdInput.value = producto.id;
                    document.getElementById('productName').value = producto.nombre;
                    document.getElementById('productSeason').value = getSeasonId(producto.temporada);
                    document.getElementById('productDescription').value = producto.desc;
                    document.getElementById('productPrice').value = producto.precio;
                    document.getElementById('productStock').value = producto.stock;
                    document.getElementById('productImage').value = producto.img;
                }
            } else {
                modalTitle.textContent = 'Agregar Nuevo Producto';
                productIdInput.value = '';
            }
        });
    }

    if (saveButton) {
        saveButton.addEventListener('click', function() {
            if (!productForm.checkValidity()) {
                productForm.classList.add('was-validated');
                errorMessage.textContent = 'Por favor, completa todos los campos requeridos correctamente.';
                errorMessage.style.display = 'block';
                return;
            }
            
            productForm.classList.remove('was-validated');
            errorMessage.style.display = 'none';

            const productData = {
                id: productIdInput.value,
                nombre: document.getElementById('productName').value,
                temporada_id: document.getElementById('productSeason').value,
                descripcion: document.getElementById('productDescription').value,
                precio: document.getElementById('productPrice').value,
                stock: document.getElementById('productStock').value,
                imagen_url: document.getElementById('productImage').value
            };

            if (productData.id) {
                actualizarProducto(productData);
            } else {
                agregarProducto(productData);
            }

            const modalInstance = bootstrap.Modal.getInstance(productModal);
            modalInstance.hide();
        });
    }

    if (inventoryTableBody) {
        inventoryTableBody.addEventListener('click', function(e) {
            if (e.target.classList.contains('btn-delete')) {
                const id = e.target.dataset.id;
                eliminarProducto(id);
            }
        });
    }

    cargarInventario();
    renderizarTabla();
    mostrarPagina('pagina-inventario');
    document.querySelector('#regionSelector button[data-region="mexico"]').click();
});