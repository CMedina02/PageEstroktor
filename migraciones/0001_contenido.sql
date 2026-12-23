CREATE TABLE `articulos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(100) NOT NULL,
	`titulo` varchar(140) NOT NULL,
	`resumen` varchar(200) NOT NULL,
	`cuerpo` mediumtext NOT NULL,
	`imagen` varchar(160),
	`alt` varchar(160) NOT NULL,
	`publicado` boolean NOT NULL,
	`publicado_en` datetime,
	`actualizado_en` datetime NOT NULL,
	CONSTRAINT `articulos_id` PRIMARY KEY(`id`),
	CONSTRAINT `articulos_slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `proyectos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(60) NOT NULL,
	`tipo` varchar(40) NOT NULL,
	`texto` varchar(200) NOT NULL,
	`imagen` varchar(160),
	`alt` varchar(160) NOT NULL,
	`orden` int NOT NULL,
	`publicado` boolean NOT NULL,
	CONSTRAINT `proyectos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `textos` (
	`seccion` varchar(20) NOT NULL,
	`valor` text NOT NULL,
	CONSTRAINT `textos_seccion` PRIMARY KEY(`seccion`)
);
--> statement-breakpoint
CREATE INDEX `articulos_publicado_en` ON `articulos` (`publicado_en`);