CREATE TABLE `ajustes` (
	`clave` varchar(20) NOT NULL,
	`valor` text NOT NULL,
	CONSTRAINT `ajustes_clave` PRIMARY KEY(`clave`)
);
--> statement-breakpoint
CREATE TABLE `correos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`huella` char(64) NOT NULL,
	`nombre` varchar(120) NOT NULL,
	`correo` varchar(254) NOT NULL,
	`asunto` varchar(255) NOT NULL,
	`texto` text NOT NULL,
	`bandeja` enum('cotizacion','revisar','descartado') NOT NULL,
	`motivo` varchar(255) NOT NULL,
	`contacto_id` int,
	`recibido_en` datetime NOT NULL,
	CONSTRAINT `correos_id` PRIMARY KEY(`id`),
	CONSTRAINT `correos_huella` UNIQUE(`huella`)
);
--> statement-breakpoint
ALTER TABLE `correos` ADD CONSTRAINT `correos_contacto_id_contactos_id_fk` FOREIGN KEY (`contacto_id`) REFERENCES `contactos`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `correos_bandeja_recibido` ON `correos` (`bandeja`,`recibido_en`);