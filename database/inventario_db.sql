-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 25-02-2026 a las 15:59:14
-- Versión del servidor: 10.4.28-MariaDB
-- Versión de PHP: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `inventario_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `articulos`
--

CREATE TABLE `articulos` (
  `id` int(11) NOT NULL,
  `codigo_barras` varchar(50) NOT NULL,
  `nombre` varchar(200) NOT NULL,
  `detalles` text DEFAULT NULL,
  `valor` decimal(15,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `ubicacion` varchar(255) NOT NULL,
  `categoria_id` int(11) NOT NULL,
  `estado` enum('Activo','Inactivo','Dado De Baja','Sin Asignar','Asignado','Mantenimiento') NOT NULL DEFAULT 'Activo',
  `foto` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_by` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `articulos`
--

INSERT INTO `articulos` (`id`, `codigo_barras`, `nombre`, `detalles`, `valor`, `stock`, `ubicacion`, `categoria_id`, `estado`, `foto`, `created_at`, `updated_at`, `created_by`) VALUES
(1, 'ART0000000001', 'aaaaaa', 'asdasdasdasd', 1500000.00, 25, 'asdasdasdasd', 5, 'Activo', NULL, '2026-02-25 03:01:16', '2026-02-25 03:43:34', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `articulos_historial`
--

CREATE TABLE `articulos_historial` (
  `id` int(11) NOT NULL,
  `articulo_id` int(11) NOT NULL,
  `accion` enum('Creado','Modificado','Eliminado','Cambio Estado') NOT NULL,
  `campo_modificado` varchar(100) DEFAULT NULL,
  `valor_anterior` text DEFAULT NULL,
  `valor_nuevo` text DEFAULT NULL,
  `usuario_id` int(11) NOT NULL,
  `fecha` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `articulos_historial`
--

INSERT INTO `articulos_historial` (`id`, `articulo_id`, `accion`, `campo_modificado`, `valor_anterior`, `valor_nuevo`, `usuario_id`, `fecha`) VALUES
(1, 1, 'Creado', NULL, NULL, NULL, 1, '2026-02-25 03:01:16');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `detalle` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_by` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id`, `nombre`, `detalle`, `created_at`, `updated_at`, `created_by`) VALUES
(1, 'Electrónica', 'Dispositivos y equipos electrónicos', '2026-02-25 02:23:05', '2026-02-25 02:23:05', 1),
(2, 'Muebles', 'Mobiliario de oficina y almacén', '2026-02-25 02:23:05', '2026-02-25 02:23:05', 1),
(3, 'Herramientas', 'Herramientas de trabajo', '2026-02-25 02:23:05', '2026-02-25 02:23:05', 1),
(4, 'Papelería', 'Artículos de oficina', '2026-02-25 02:23:05', '2026-02-25 02:23:05', 1),
(5, 'Equipos de Cómputo', 'Computadores, laptops, periféricos', '2026-02-25 02:23:05', '2026-02-25 02:23:05', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sesiones`
--

CREATE TABLE `sesiones` (
  `id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `token_hash` varchar(255) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `tipo_documento` enum('CC','CE','TI','Pasaporte') NOT NULL,
  `numero_documento` varchar(20) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `genero` enum('Masculino','Femenino','Otro') NOT NULL,
  `fecha_nacimiento` date NOT NULL,
  `ciudad` varchar(100) NOT NULL,
  `direccion` varchar(255) NOT NULL,
  `correo_electronico` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `foto_perfil` varchar(255) DEFAULT NULL,
  `rol_id` int(11) NOT NULL DEFAULT 2,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_by` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `tipo_documento`, `numero_documento`, `nombre`, `apellido`, `genero`, `fecha_nacimiento`, `ciudad`, `direccion`, `correo_electronico`, `password_hash`, `foto_perfil`, `rol_id`, `activo`, `created_at`, `updated_at`, `created_by`) VALUES
(1, 'CC', '1234567890', 'Director', 'Sistema', 'Masculino', '1980-01-01', 'Bogotá', 'Calle 123 #45-67', 'director@inventario.com', '$2b$10$MtarActBYftT55ntfG0F4uUPU2NxMEfV3vm0piX5HzklCepht.5pm', NULL, 1, 1, '2026-02-25 02:23:05', '2026-02-25 02:57:33', NULL),
(3, 'CC', '21321321', 'Luis', 'Lara', 'Masculino', '1997-02-19', 'sadasd', 'sadasdas', 'asdasdasdas@asdasd.com', '$2b$10$zu8J5G1Kr4UxnMEhk7on7ur7o2U0IOSlvtX4BygkJ0WXHjfLPlk2a', NULL, 2, 1, '2026-02-25 03:28:02', '2026-02-25 03:28:17', 1),
(4, 'CC', '1234567891', 'Juan', 'Pérez', 'Masculino', '1990-01-02', 'Bogotá', 'Calle 123 #45-68', 'juan.perez1@ejemplo.com', '$2b$10$ckPVMWGVeZs.C6pAyScVIe0C0H30M9DPJWl6.gJMKG0S3aIQCxndO', NULL, 2, 1, '2026-02-25 03:30:58', '2026-02-25 03:30:58', 1),
(5, 'CC', '1234567892', 'Juan', 'Pérez', 'Masculino', '1990-01-03', 'Bogotá', 'Calle 123 #45-69', 'juan.perez2@ejemplo.com', '$2b$10$dC5RQWx0/mx3O0hqCJgvsOHZn3u.0nVzXgBd9Y05bGV/DMZ18oZK2', NULL, 2, 1, '2026-02-25 03:30:58', '2026-02-25 03:30:58', 1),
(6, 'CC', '1234567893', 'Juan', 'Pérez', 'Masculino', '1990-01-04', 'Bogotá', 'Calle 123 #45-70', 'juan.perez3@ejemplo.com', '$2b$10$RjKVfCTjTfeGTQa0Wo/m5un21SikCx9U82tygq2SSivG9Xt/rhKka', NULL, 2, 1, '2026-02-25 03:30:58', '2026-02-25 03:30:58', 1),
(7, 'CC', '1234567894', 'Juan', 'Pérez', 'Masculino', '1990-01-05', 'Bogotá', 'Calle 123 #45-71', 'juan.perez4@ejemplo.com', '$2b$10$SMap3zk2AFezS13M1FFbcODkOQ6z0Tqbq3glavDt7I3JAQMxXEU4G', NULL, 2, 1, '2026-02-25 03:30:58', '2026-02-25 03:30:58', 1),
(8, 'CC', '1234567895', 'Juan', 'Pérez', 'Masculino', '1990-01-06', 'Bogotá', 'Calle 123 #45-72', 'juan.perez5@ejemplo.com', '$2b$10$XqQUaNuxskbD1FOUDgldtug1N0KT1qUyJnQ5TNMvWCD9DWJ8ZDJjq', NULL, 2, 1, '2026-02-25 03:30:58', '2026-02-25 03:30:58', 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `articulos`
--
ALTER TABLE `articulos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_barras` (`codigo_barras`),
  ADD UNIQUE KEY `codigo_barras_2` (`codigo_barras`),
  ADD KEY `idx_nombre` (`nombre`),
  ADD KEY `idx_categoria` (`categoria_id`),
  ADD KEY `idx_estado` (`estado`),
  ADD KEY `idx_created_by` (`created_by`),
  ADD KEY `idx_codigo_barras` (`codigo_barras`);

--
-- Indices de la tabla `articulos_historial`
--
ALTER TABLE `articulos_historial`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `idx_articulo` (`articulo_id`),
  ADD KEY `idx_fecha` (`fecha`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_nombre` (`nombre`);

--
-- Indices de la tabla `sesiones`
--
ALTER TABLE `sesiones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_usuario` (`usuario_id`),
  ADD KEY `idx_expires` (`expires_at`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_documento` (`numero_documento`),
  ADD UNIQUE KEY `correo_electronico` (`correo_electronico`),
  ADD KEY `idx_correo` (`correo_electronico`),
  ADD KEY `idx_documento` (`numero_documento`),
  ADD KEY `idx_rol` (`rol_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `articulos`
--
ALTER TABLE `articulos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `articulos_historial`
--
ALTER TABLE `articulos_historial`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `sesiones`
--
ALTER TABLE `sesiones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `articulos`
--
ALTER TABLE `articulos`
  ADD CONSTRAINT `articulos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`),
  ADD CONSTRAINT `articulos_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`);

--
-- Filtros para la tabla `articulos_historial`
--
ALTER TABLE `articulos_historial`
  ADD CONSTRAINT `articulos_historial_ibfk_1` FOREIGN KEY (`articulo_id`) REFERENCES `articulos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `articulos_historial_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);

--
-- Filtros para la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD CONSTRAINT `categorias_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `sesiones`
--
ALTER TABLE `sesiones`
  ADD CONSTRAINT `sesiones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
