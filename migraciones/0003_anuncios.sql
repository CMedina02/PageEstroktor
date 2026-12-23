CREATE TABLE `campanas` (
	`id` varchar(120) NOT NULL,
	`nombre` varchar(255) NOT NULL,
	CONSTRAINT `campanas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cifras_anuncios` (
	`dia` date NOT NULL,
	`campana_id` varchar(120) NOT NULL,
	`impresiones` int NOT NULL,
	`clics` int NOT NULL,
	`gasto` decimal(12,2) NOT NULL,
	CONSTRAINT `cifras_anuncios_dia_campana_id_pk` PRIMARY KEY(`dia`,`campana_id`)
);
--> statement-breakpoint
ALTER TABLE `cifras_anuncios` ADD CONSTRAINT `cifras_anuncios_campana_id_campanas_id_fk` FOREIGN KEY (`campana_id`) REFERENCES `campanas`(`id`) ON DELETE cascade ON UPDATE no action;