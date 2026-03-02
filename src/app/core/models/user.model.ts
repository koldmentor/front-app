export type UserRole = 'cliente' | 'conductor' | 'admin';

export interface Usuario {
  id_usuario: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion: string;
  rol: UserRole;
}

export interface Cliente {
  id_cliente: number;
  id_usuario: number;
  direccion: string;
  telefono: string;
  email: string;
}

export interface Conductor {
  id_conductor: number;
  nombre: string;
  apellido: string;
  nro_licencia: string;
  estado: 'disponible' | 'en_ruta' | 'inactivo';
}

export interface ClientSession {
  id_pedido: number;
  documento: string;
}

export interface ClienteRegistrado {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion: string;
  documento: string;
  password: string;
  fecha_registro: string;
}
