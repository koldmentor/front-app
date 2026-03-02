import { Conductor } from '../../core/models/user.model';
import { Vehiculo } from '../../core/models/delivery.model';

export const MOCK_CONDUCTORES: Conductor[] = [
  {
    id_conductor: 1,
    nombre: 'Juan',
    apellido: 'Perez Muñoz',
    nro_licencia: 'LIC-001234',
    estado: 'en_ruta',
  },
  {
    id_conductor: 2,
    nombre: 'Andrea',
    apellido: 'Martinez Silva',
    nro_licencia: 'LIC-005678',
    estado: 'disponible',
  },
];

export const MOCK_VEHICULOS: Vehiculo[] = [
  {
    id_vehiculo: 1,
    conductor_id: 1,
    placa: 'ABC123',
    modelo: 'Chevrolet NHR 2022',
    capacidad_kg: 3500,
  },
  {
    id_vehiculo: 2,
    conductor_id: 2,
    placa: 'XYZ789',
    modelo: 'Kia K2700 2021',
    capacidad_kg: 2700,
  },
];
