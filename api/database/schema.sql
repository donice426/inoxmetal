-- =========================================
-- INOX METAL INGENIERÍA - ESQUEMA DE BASE DE DATOS (MySQL)
-- Importa este archivo en phpMyAdmin (Hostinger) para crear las tablas.
-- Los nombres de columna coinciden EXACTAMENTE con las claves que ya usa
-- el frontend (categoryId, createdAt, etc.), de modo que al activar el
-- modo 'api' los datos calzan sin transformaciones.
--
-- Las fechas se guardan como texto ISO-8601 (igual que hoy en el navegador)
-- para conservar el mismo formato en todo el sitio.
-- Las imágenes se guardan como data URL en columnas LONGTEXT.
-- =========================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ---------- CATEGORÍAS ----------
CREATE TABLE IF NOT EXISTS `categories` (
  `id`    VARCHAR(64)  NOT NULL,
  `name`  VARCHAR(120) NOT NULL,
  `icon`  VARCHAR(16)  DEFAULT NULL,
  `desc`  VARCHAR(255) DEFAULT NULL,
  `items` JSON         DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- PRODUCTOS ----------
CREATE TABLE IF NOT EXISTS `products` (
  `id`          VARCHAR(64)  NOT NULL,
  `name`        VARCHAR(200) NOT NULL,
  `categoryId`  VARCHAR(64)  DEFAULT NULL,
  `price`       INT          DEFAULT NULL,   -- NULL = "Precio a cotizar"
  `image`       LONGTEXT     DEFAULT NULL,   -- data URL de la foto
  `badge`       VARCHAR(60)  DEFAULT NULL,
  `description` TEXT         DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_products_category` (`categoryId`),
  CONSTRAINT `fk_products_category`
    FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- PEDIDOS ----------
CREATE TABLE IF NOT EXISTS `orders` (
  `id`     VARCHAR(64) NOT NULL,
  `date`   VARCHAR(40) NOT NULL,            -- ISO-8601
  `items`  JSON        NOT NULL,            -- [{id,name,qty,price}]
  `total`  INT         NOT NULL DEFAULT 0,
  `status` VARCHAR(20) NOT NULL DEFAULT 'Pendiente',
  PRIMARY KEY (`id`),
  KEY `idx_orders_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- SOLUCIONES DE INGENIERÍA ----------
CREATE TABLE IF NOT EXISTS `soluciones` (
  `id`          VARCHAR(64)  NOT NULL,
  `icon`        VARCHAR(16)  DEFAULT NULL,
  `title`       VARCHAR(200) NOT NULL,
  `description` TEXT         DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- PROYECTOS ----------
CREATE TABLE IF NOT EXISTS `proyectos` (
  `id`          VARCHAR(64)  NOT NULL,
  `title`       VARCHAR(200) NOT NULL,
  `description` TEXT         DEFAULT NULL,
  `image`       LONGTEXT     DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- GALERÍA ----------
CREATE TABLE IF NOT EXISTS `galeria` (
  `id`      VARCHAR(64) NOT NULL,
  `image`   LONGTEXT    NOT NULL,
  `caption` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- CLIENTES ----------
CREATE TABLE IF NOT EXISTS `customers` (
  `id`        VARCHAR(64)  NOT NULL,
  `name`      VARCHAR(150) NOT NULL,
  `email`     VARCHAR(190) NOT NULL,
  `phone`     VARCHAR(40)  DEFAULT NULL,
  `password`  VARCHAR(255) NOT NULL,        -- hash (password_hash)
  `createdAt` VARCHAR(40)  DEFAULT NULL,    -- ISO-8601
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_customers_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- MENSAJES DE CONTACTO ----------
-- Columnas en español para calzar con el formulario de contacto.
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id`       VARCHAR(64)  NOT NULL,
  `nombre`   VARCHAR(150) DEFAULT NULL,
  `telefono` VARCHAR(40)  DEFAULT NULL,
  `email`    VARCHAR(190) DEFAULT NULL,
  `asunto`   VARCHAR(120) DEFAULT NULL,
  `mensaje`  TEXT         DEFAULT NULL,
  `date`     VARCHAR(40)  DEFAULT NULL,      -- ISO-8601
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- DATOS INICIALES: categorías (mismas 3 que usa el sitio hoy).
-- Los productos y el contenido se cargan desde el panel de administración.
-- =========================================
INSERT INTO `categories` (`id`, `name`, `icon`, `desc`, `items`) VALUES
  ('apicola',    'Maquinaria Apícola',   '🐝', 'Extractores de miel y bateas desoperculadoras',
    JSON_ARRAY('Extractores de Miel', 'Bateas Desoperculadoras')),
  ('cerveza',    'Cervecería Artesanal', '🍺', 'Fermentadores y equipos para cerveza artesanal',
    JSON_ARRAY('Equipos de Cerveza Artesanal')),
  ('inoxidable', 'Acero Inoxidable',     '🔩', 'Estanques y equipos en acero inoxidable',
    JSON_ARRAY('Estanques de Acero Inoxidable'))
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`), `icon` = VALUES(`icon`),
  `desc` = VALUES(`desc`), `items` = VALUES(`items`);
