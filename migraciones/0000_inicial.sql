CREATE TABLE `clics_whatsapp` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dia` date NOT NULL,
	`pagina` varchar(120) NOT NULL,
	`origen` enum('google','chatgpt_ads','directo','otro','sin_dato') NOT NULL,
	`total` int NOT NULL,
	CONSTRAINT `clics_whatsapp_id` PRIMARY KEY(`id`),
	CONSTRAINT `clics_dia_pagina_origen` UNIQUE(`dia`,`pagina`,`origen`)
);
--> statement-breakpoint
CREATE TABLE `contactos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`canal` enum('whatsapp','formulario','correo') NOT NULL,
	`origen` enum('google','chatgpt_ads','directo','otro','sin_dato') NOT NULL,
	`procedencia` varchar(120),
	`campana` varchar(120),
	`nombre` varchar(120) NOT NULL,
	`telefono` varchar(15),
	`correo` varchar(254),
	`tipo` varchar(60),
	`ciudad` varchar(120),
	`detalles` text,
	`creado_en` datetime NOT NULL,
	CONSTRAINT `contactos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `credenciales` (
	`id` varchar(36) NOT NULL,
	`usuario_id` varchar(36) NOT NULL,
	`cuenta_id` varchar(64) NOT NULL,
	`proveedor` varchar(40) NOT NULL,
	`contrasena` text,
	`token_acceso` text,
	`token_renovacion` text,
	`token_identidad` text,
	`token_acceso_vence` datetime(3),
	`token_renovacion_vence` datetime(3),
	`alcance` text,
	`creado_en` datetime(3) NOT NULL,
	`actualizado_en` datetime(3) NOT NULL,
	CONSTRAINT `credenciales_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sesiones` (
	`id` varchar(36) NOT NULL,
	`usuario_id` varchar(36) NOT NULL,
	`token` varchar(64) NOT NULL,
	`vence_en` datetime(3) NOT NULL,
	`ip` varchar(45),
	`navegador` text,
	`creado_en` datetime(3) NOT NULL,
	`actualizado_en` datetime(3) NOT NULL,
	CONSTRAINT `sesiones_id` PRIMARY KEY(`id`),
	CONSTRAINT `sesiones_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `usuarios` (
	`id` varchar(36) NOT NULL,
	`nombre` varchar(120) NOT NULL,
	`correo` varchar(254) NOT NULL,
	`correo_verificado` boolean NOT NULL,
	`imagen` text,
	`creado_en` datetime(3) NOT NULL,
	`actualizado_en` datetime(3) NOT NULL,
	CONSTRAINT `usuarios_id` PRIMARY KEY(`id`),
	CONSTRAINT `usuarios_correo_unique` UNIQUE(`correo`)
);
--> statement-breakpoint
CREATE TABLE `verificaciones` (
	`id` varchar(36) NOT NULL,
	`identificador` varchar(254) NOT NULL,
	`valor` text NOT NULL,
	`vence_en` datetime(3) NOT NULL,
	`creado_en` datetime(3) NOT NULL,
	`actualizado_en` datetime(3) NOT NULL,
	CONSTRAINT `verificaciones_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `credenciales` ADD CONSTRAINT `credenciales_usuario_id_usuarios_id_fk` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sesiones` ADD CONSTRAINT `sesiones_usuario_id_usuarios_id_fk` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `contactos_creado_en` ON `contactos` (`creado_en`);--> statement-breakpoint
CREATE INDEX `credenciales_usuario` ON `credenciales` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `sesiones_usuario` ON `sesiones` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `verificaciones_identificador` ON `verificaciones` (`identificador`);