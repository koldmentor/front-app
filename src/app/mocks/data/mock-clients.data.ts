import { ClienteRegistrado } from '../../core/models/user.model';

export const MOCK_REGISTERED_CLIENTS: ClienteRegistrado[] = [
  {
    id: 1,
    nombre: 'Maria',
    apellidos: 'Lopez Torres',
    email: 'maria.lopez@email.com',
    telefono: '3109876543',
    direccion: 'Calle 29 #4-50, Barrio Alamedas, Monteria',
    documento: '1234567890',
    password: '1234',
    fecha_registro: '2026-01-15T10:00:00',
  },
  {
    id: 2,
    nombre: 'Carlos',
    apellidos: 'Gomez Rios',
    email: 'carlos.gomez@email.com',
    telefono: '3001234567',
    direccion: 'Carrera 6 #30-15, Centro, Monteria',
    documento: '9876543210',
    password: '1234',
    fecha_registro: '2026-02-01T08:00:00',
  },
  {
    id: 3,
    nombre: 'Osneider',
    apellidos: 'Acevedo',
    email: 'osneider.acevedo@ginkofs.com',
    telefono: '3000000000',
    direccion: 'Monteria, Cordoba',
    documento: '0000000003',
    password: '1234',
    fecha_registro: '2026-02-27T10:00:00',
  },
];
