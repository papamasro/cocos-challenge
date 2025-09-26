# API de Portfolio - Cocos Challenge

Este repositorio contiene el código fuente de una API RESTful de alto rendimiento diseñada para la gestión de un portfolio de activos financieros.  
La arquitectura está construida con NestJS y TypeORM, siguiendo principios de diseño robustos como la Arquitectura Hexagonal y el patrón CQRS.

El sistema está optimizado para la escalabilidad y la observabilidad, incorporando un sistema de caché con Redis y un logging estructurado con Correlation IDs para la trazabilidad de peticiones.

## ✨ Características Principales

- Gestión de Portfolio: Consulta el valor total de la cuenta, los pesos disponibles y el listado de activos con su rendimiento.  
- Búsqueda de Activos: Endpoint para buscar instrumentos por ticker o nombre.  
- Envío de Órdenes: Soporte para órdenes MARKET y LIMIT, tanto de compra (BUY) como de venta (SELL).  
- Operaciones de Caja: Manejo de ingresos (CASH_IN) y egresos (CASH_OUT) de dinero.  
- Arquitectura Escalable: Construida con principios de código limpio (SOLID, DRY) para facilitar el mantenimiento y la expansión.  
- Alto Rendimiento: Uso de Redis para cachear respuestas frecuentes y reducir la carga sobre la base de datos.  
- Documentación Interactiva: Interfaz de Swagger (OpenAPI) para probar y entender la API fácilmente.  
- Trazabilidad Profesional: Logging con Correlation IDs para seguir el flujo de cada petición a través del sistema.  

## 🏛️ Arquitectura

La API está construida siguiendo los principios de la Arquitectura Hexagonal (Puertos y Adaptadores).  
La lógica de negocio (Núcleo) permanece completamente aislada de las tecnologías externas como la base de datos o el framework web.  

Toda la comunicación se realiza a través de interfaces (puertos), lo que permite cambiar las implementaciones (adaptadores) sin afectar el núcleo.  

Además, la lógica de negocio sigue el patrón CQRS (Command Query Responsibility Segregation), separando las operaciones de escritura (Commands) de las de lectura (Queries) para mayor claridad y escalabilidad.  

## 🛠️ Stack Tecnológico y Dependencias Clave

- Framework Principal: @nestjs/... → estructura modular y DI potente.  
- Base de Datos y ORM: typeorm, pg → PostgreSQL con acceso tipado y seguro.  
- Caché: @nestjs/cache-manager, redis → almacenamiento en memoria para acelerar respuestas.  
- Documentación y Validación: @nestjs/swagger, class-validator → Swagger interactivo y validación de datos.  
- Trazabilidad: nestjs-cls → logging con Correlation IDs.  


---


## 🚀 Guía de Despliegue

Existen dos métodos para levantar el entorno:

### 🔹 Opción 1: Despliegue con Docker (Recomendado)

El método más sencillo y fiable: Docker gestiona la base de datos, el caché y la API por ti.

**Requisitos previos**  
- Docker  
- Docker Compose  

**Pasos**  
1. Limpiar entornos previos (opcional):  
   docker compose down -v  

2. Construir y levantar contenedores:  
   docker compose up --build  

Esto levantará 3 contenedores: api, db y cache, e inicializará la base de datos con db-init/database.sql.  

**Accesos**  
- API Principal: http://localhost:3000  
- Swagger: http://localhost:3000/api-docs  
- PostgreSQL: localhost:5432  
- Redis: localhost:6379  

### 🔹 Opción 2: Despliegue Local

Ideal para desarrollo y depuración directa en tu máquina.

**Requisitos previos**  
- Node.js v18+  
- NPM v9+  
- PostgreSQL corriendo localmente  
- Redis corriendo localmente  

**Pasos**  
1. Configurar la base de datos:  
   - Crear la base cocosdb.  
   - Cargar datos iniciales:  
     psql -U TU_USUARIO_POSTGRES -d cocosdb -f db-init/database.sql  
     (Reemplaza TU_USUARIO_POSTGRES por tu usuario, comúnmente postgres).  

2. Instalar dependencias:  
   npm install  

3. Iniciar la aplicación en modo desarrollo:  
   npm run start:dev  

**Accesos**  
- API Principal: http://localhost:3000  
- Swagger: http://localhost:3000/api-docs  


---

## 🧪 Pruebas (Testing)

El proyecto incluye tres suites de pruebas, cada una con un propósito específico:

1.  **Tests Unitarios:** Prueban la lógica de negocio de forma aislada y son muy rápidos. No requieren base de datos.
2.  **Tests de Integración:** Prueban la lógica de negocio en conjunto con la capa de persistencia, conectándose a los servicios reales de **PostgreSQL y Redis** que corren en Docker.
3.  **Tests End-to-End (E2E):** Prueban el flujo completo de la API, desde la petición HTTP hasta la base de datos. Requieren que el entorno (local o Docker) esté corriendo.

### Cómo Ejecutar los Tests

-   **Para ejecutar solo los tests unitarios (rápidos):**
    ```bash
    npm run test:unit
    ```
-   **Para ejecutar los tests de integración (velocidad media, requiere Docker corriendo):**
    ```bash
    npm run test:integration
    ```
---