<?php
// Carga las clases de la arquitectura MVC + DAO.
require_once __DIR__ . '/modelos/Producto.php';
require_once __DIR__ . '/modelos/Pedido.php';
require_once __DIR__ . '/modelos/Administrador.php';
require_once __DIR__ . '/dao/ProductoDAO.php';
require_once __DIR__ . '/dao/PedidoDAO.php';
require_once __DIR__ . '/dao/AdministradorDAO.php';
require_once __DIR__ . '/controladores/ProductoControlador.php';
require_once __DIR__ . '/controladores/PedidoControlador.php';
require_once __DIR__ . '/controladores/AuthControlador.php';
require_once __DIR__ . '/modelos/Cliente.php';
require_once __DIR__ . '/dao/ClienteDAO.php';
require_once __DIR__ . '/controladores/ClienteControlador.php';
