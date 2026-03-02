export type EstadoPedido = 'pendiente' | 'en_bodega' | 'en_transito' | 'entregado' | 'novedad';

export type NovedadRazon = 'direccion_erronea' | 'vivienda_vacia' | 'rechazado' | 'otro';

export type NovedadAccion = 'reorganizar_ruta' | 'reprogramar' | 'devolver_bodega';

export const NOVEDAD_ACCION_LABELS: Record<NovedadAccion, { label: string; descripcion: string }> = {
  reorganizar_ruta: {
    label: 'Reorganizar en ruta',
    descripcion: 'El pedido sera reubicado en la ruta del repartidor para un nuevo intento de entrega hoy.',
  },
  reprogramar: {
    label: 'Reprogramar entrega',
    descripcion: 'El pedido sera reprogramado para entrega en otra fecha.',
  },
  devolver_bodega: {
    label: 'Devolver a bodega',
    descripcion: 'El pedido sera devuelto a bodega para revision y posterior despacho.',
  },
};

export interface Bodega {
  id_bodega: number;
  nombre_bodega: string;
  ubicacion_gps: string;
  direccion: string;
}

export interface Pedido {
  id_pedido: number;
  id_usuario: number;
  id_conductor: number | null;
  id_bodega: number;
  fecha_creacion: string;
  estado_actual: EstadoPedido;
}

export interface PedidoDetalle extends Pedido {
  cliente_nombre: string;
  cliente_direccion: string;
  cliente_telefono: string;
  cliente_latitud?: number;
  cliente_longitud?: number;
  conductor_nombre?: string;
  bodega_nombre?: string;
  bodega_direccion?: string;
  novedad_descripcion?: string;
  novedad_accion?: NovedadAccion;
  novedad_fecha?: string;
  items: Item[];
  seguimientos: Seguimiento[];
  geolocalizaciones: Geolocalizacion[];
}

export interface Item {
  id_item: number;
  id_pedido: number;
  descripcion: string;
  peso: number;
  cantidad: number;
}

export interface Geolocalizacion {
  id_geolocalizacion: number;
  id_pedido: number;
  latitud: number;
  longitud: number;
  descripcion_zona: string;
}

export interface Seguimiento {
  id_seguimiento: number;
  id_pedido: number;
  id_geolocalizacion: number;
  fecha_hora: string;
  comentario: string;
}

export interface Vehiculo {
  id_vehiculo: number;
  conductor_id: number;
  placa: string;
  modelo: string;
  capacidad_kg: number;
}

export interface Parada {
  id: string;
  orden: number;
  id_pedido: number;
  cliente_nombre: string;
  direccion: string;
  latitud: number;
  longitud: number;
  estado: 'pendiente' | 'entregado' | 'novedad';
  hora_programada?: string;
  resultado?: ResultadoEntrega;
}

export interface ResultadoEntrega {
  tipo: 'entregado' | 'novedad';
  timestamp: string;
  foto_url?: string;
  novedad_razon?: NovedadRazon;
  novedad_notas?: string;
}
