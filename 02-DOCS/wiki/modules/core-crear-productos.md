---
title: Creación de productos en CORE (Shipedge)
topic: modules
updated: 2026-12-02
author: Sarai Blanco
---

# Creación de productos en CORE (Shipedge)

En **CORE (Shipedge)** es posible crear y administrar productos (SKUs) dentro del catálogo de inventario de la cuenta para operar los flujos de almacén.

## Formas de crear productos

1. **Desde la interfaz web (creación individual):**
   - Alta directa de un producto en la sección de inventario (**Inventory > Products**), registrando su identificador (`SKU`), descripción, código de barras (`UPC`), dimensiones, peso y valor declarado.
2. **Carga masiva por archivo CSV:**
   - Importación de múltiples productos mediante archivo CSV, mapeando las columnas del archivo hacia los campos del catálogo (como `SKU`, descripción, valor declarado, peso y dimensiones).
3. **Mediante API:**
   - Registro programático de productos desde integraciones o sistemas conectados enviando los datos básicos del `SKU` (identificador, descripción, peso y dimensiones).
