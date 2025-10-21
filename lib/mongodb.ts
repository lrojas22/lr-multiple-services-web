// lib/mongodb.ts
// Este archivo contiene la lógica para conectar Next.js con MongoDB Atlas.

import { MongoClient, Db } from 'mongodb'; // Importamos Db para tipado

// 1. Obtener la URI de la cadena de conexión desde las variables de entorno.
const uri = process.env.MONGODB_URI;

if (!uri) {
  // TypeScript se asegura de que la aplicación se detenga si la URI falta
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

// Usamos el tipo MongoClient y Db para tipar el caché
let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null; 

/**
 * Conecta la aplicación Next.js a MongoDB.
 * Usa un caché global para reutilizar la conexión, mejorando el rendimiento.
 */
export async function connectToDatabase() {
  // Si ya tenemos un cliente de base de datos en caché, lo retornamos inmediatamente.
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const options = {};

  // 'client' ya no es reasignado, por lo que usamos 'const'
  const client = new MongoClient(uri!, options); // Usamos 'uri!' porque ya verificamos que existe

  try {
    // Intentar conectar el cliente
    await client.connect();

    // Nombre de la base de datos (puedes cambiar 'LR_Services' al nombre que quieras)
    const dbName = 'LR_Services'; 
    const db = client.db(dbName);

    // Guardar en caché para futuras llamadas (solo en desarrollo)
    if (process.env.NODE_ENV === 'development') {
      cachedClient = client;
      cachedDb = db;
    }
    
    // Retornar la conexión activa
    return { client, db };
  } catch (e) {
    console.error("Error al conectar a MongoDB:", e);
    // Asegurarse de cerrar el cliente si la conexión falla.
    client.close(); 
    throw e;
  }
}
