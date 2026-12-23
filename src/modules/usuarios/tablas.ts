import { boolean, datetime, index, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

/* Los nombres de las propiedades los exige Better Auth; los de las tablas son nuestros. */
const id = () => varchar({ length: 36 }).primaryKey();
const fecha = (nombre: string) => datetime(nombre, { fsp: 3 });
const fechas = {
  createdAt: fecha("creado_en").notNull(),
  updatedAt: fecha("actualizado_en").notNull(),
};

export const user = mysqlTable("usuarios", {
  id: id(),
  name: varchar("nombre", { length: 120 }).notNull(),
  email: varchar("correo", { length: 254 }).notNull().unique(),
  emailVerified: boolean("correo_verificado").notNull(),
  image: text("imagen"),
  ...fechas,
});

const usuario = () =>
  varchar("usuario_id", { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });

export const session = mysqlTable(
  "sesiones",
  {
    id: id(),
    userId: usuario(),
    token: varchar({ length: 64 }).notNull().unique(),
    expiresAt: fecha("vence_en").notNull(),
    ipAddress: varchar("ip", { length: 45 }),
    userAgent: text("navegador"),
    ...fechas,
  },
  (t) => [index("sesiones_usuario").on(t.userId)],
);

/** Guarda la contraseña cifrada. Las columnas de tokens solo se usarían al entrar con otro servicio. */
export const account = mysqlTable(
  "credenciales",
  {
    id: id(),
    userId: usuario(),
    accountId: varchar("cuenta_id", { length: 64 }).notNull(),
    providerId: varchar("proveedor", { length: 40 }).notNull(),
    password: text("contrasena"),
    accessToken: text("token_acceso"),
    refreshToken: text("token_renovacion"),
    idToken: text("token_identidad"),
    accessTokenExpiresAt: fecha("token_acceso_vence"),
    refreshTokenExpiresAt: fecha("token_renovacion_vence"),
    scope: text("alcance"),
    ...fechas,
  },
  (t) => [index("credenciales_usuario").on(t.userId)],
);

export const verification = mysqlTable(
  "verificaciones",
  {
    id: id(),
    identifier: varchar("identificador", { length: 254 }).notNull(),
    value: text("valor").notNull(),
    expiresAt: fecha("vence_en").notNull(),
    ...fechas,
  },
  (t) => [index("verificaciones_identificador").on(t.identifier)],
);
