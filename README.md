# TaxChain - Plataforma de Gestión Tributaria Inmobiliaria

Aplicación web full-stack para la gestión de bienes inmuebles con tecnología blockchain, que permite a propietarios consultar impuestos, infracciones y cobranzas coactivas, con integración de Azure Data Lake Gen 2 (mock), Smart Contracts en Scroll Network, y pagos con crypto.

## 🚀 Características Principales

### ✅ Gestión Tributaria
- **Consulta de Impuestos**: Predial, arbitrios y otros tributos municipales
- **Infracciones**: Seguimiento de infracciones y multas
- **Cobranza Coactiva**: Estado de procesos de cobranza
- **Resumen Dashboard**: Vista consolidada de obligaciones

### 🔐 Autenticación
- **Emergent Google Social Login**: Autenticación OAuth sin configuración compleja
- **Sesiones Seguras**: Cookies httpOnly con expiración de 7 días
- **Gestión de Usuarios**: Registro automático y manejo de sesiones

### ⛓️ Blockchain (Scroll Network)
- **Smart Contract**: TaxRegistry.sol para almacenamiento inmutable
- **Integración ethers.js**: Interacción con blockchain desde frontend
- **Mock Funcional**: Sistema simulado para desarrollo (listo para producción)

### 💳 Pagos Crypto
- **Privy Integration**: Conexión de wallets (mock para demo)
- **Pagos Simulados**: Sistema de pagos crypto preparado para producción

### 📊 Data Lake
- **Azure Data Lake Gen 2**: Lectura de CSV (mock con archivo local)
- **Procesamiento CSV**: Carga automática de registros tributarios
- **MongoDB Storage**: Almacenamiento eficiente de datos

### 🔔 Notificaciones
- **Alertas Personalizadas**: Notificaciones de vencimientos
- **Amnistías Tributarias**: Promociones y descuentos especiales
- **Sistema de Alertas**: Recordatorios importantes

## 🛠️ Stack Tecnológico

### Backend
- **FastAPI** (Python 3.11)
- **MongoDB** (Motor - async driver)
- **Pandas** (procesamiento CSV)
- **Pydantic** (validación de datos)

### Frontend
- **React 19**
- **Tailwind CSS** + **shadcn/ui**
- **ethers.js** (blockchain integration)
- **axios** (HTTP client)
- **React Router** (navegación)
- **Sonner** (toasts/notificaciones)

### Blockchain
- **Solidity 0.8.20**
- **Scroll Network** (L2 compatible con Ethereum)
- **Hardhat** (desarrollo y deployment)

### Autenticación
- **Emergent Auth** (Google OAuth)
- **JWT Sessions**

## 📁 Estructura del Proyecto

```
/app/
├── backend/
│   ├── server.py              # API FastAPI principal
│   ├── base.csv              # Datos tributarios (mock Azure)
│   ├── .env                  # Variables de entorno
│   └── requirements.txt      # Dependencias Python
│
├── frontend/
│   ├── src/
│   │   ├── App.js           # Componente principal
│   │   ├── App.css          # Estilos globales
│   │   ├── contexts/
│   │   │   └── AuthContext.js    # Contexto de autenticación
│   │   ├── pages/
│   │   │   ├── LandingPage.js    # Página de inicio
│   │   │   └── Dashboard.js      # Dashboard principal
│   │   └── components/
│   │       └── ui/          # Componentes shadcn
│   ├── package.json
│   └── .env
│
├── contracts/
│   ├── TaxRegistry.sol      # Smart contract principal
│   └── README.md           # Documentación de deployment
│
└── README.md               # Este archivo
```

## 🚦 Inicio Rápido

### Acceder a la Aplicación
- **Frontend**: https://smart-estate-tax.preview.emergentagent.com
- **Backend API**: https://smart-estate-tax.preview.emergentagent.com/api

### Usar Demo
1. Haz clic en "Iniciar Sesión"
2. Autentica con Google
3. Serás redirigido al Dashboard
4. ID de deudor por defecto: **50** (tiene datos de prueba)

## 📡 API Endpoints

### Autenticación
- `POST /api/auth/session` - Crear sesión desde session_id
- `GET /api/auth/me` - Obtener usuario actual
- `POST /api/auth/logout` - Cerrar sesión

### Datos Tributarios
- `GET /api/taxes/load-csv` - Cargar datos desde CSV
- `GET /api/taxes/records/{deudor_id}` - Obtener registros
- `GET /api/taxes/summary/{deudor_id}` - Resumen de deuda

### Blockchain (Mock)
- `POST /api/blockchain/store` - Almacenar en blockchain
- `GET /api/blockchain/records/{deudor_id}` - Obtener desde blockchain

### Pagos (Mock)
- `POST /api/payments/crypto` - Procesar pago crypto

## 🎨 Diseño UI/UX

### Paleta de Colores
- **Primary**: Indigo (600-700) y Purple (600-700)
- **Background**: Gradientes suaves de slate, blue e indigo

### Tipografía
- **Headings**: Space Grotesk (bold, modern)
- **Body**: Inter (readable, clean)

## ⛓️ Smart Contract

Ver documentación completa en `/contracts/README.md`

**Contract Address (cuando se despliegue)**: TBD
**Network**: Scroll Sepolia Testnet / Mainnet

## 🚧 Estado Actual (MVP)

### ✅ Implementado
- ✅ Autenticación con Emergent Google Login
- ✅ Dashboard funcional con datos reales
- ✅ Lectura de CSV (mock Azure Data Lake)
- ✅ Sistema de notificaciones
- ✅ Smart Contract completo (TaxRegistry.sol)
- ✅ Integración blockchain (mock)
- ✅ Sistema de pagos crypto (mock)
- ✅ UI/UX moderna y responsive

### 🔄 Mock (Preparado para Producción)
- 🔄 **Azure Data Lake Gen 2** (usando CSV local)
- 🔄 **Privy Wallet Integration** (sistema mock funcional)
- 🔄 **Blockchain Storage** (mock con estructura real)
- 🔄 **Pagos Crypto** (mock preparado)

### 📋 Para Producción
1. **Azure Data Lake**: Conectar con credenciales reales de Azure
2. **Privy**: Configurar con App ID real de Privy
3. **Scroll Network**: Desplegar smart contract en Scroll
4. **ethers.js**: Conectar a contrato desplegado
5. **Testing**: Tests end-to-end completos

## 📦 Datos CSV de Ejemplo

IDs de deudor con datos de prueba:
- **50**: Tiene múltiples registros
- **85**: Registro pendiente
- **20**: Registro fraccionado

## 🔗 Enlaces Útiles

- [Scroll Network Docs](https://docs.scroll.io/)
- [Emergent Documentation](https://emergent.sh)
- [Privy Documentation](https://docs.privy.io/)
- [Azure Data Lake Gen 2](https://learn.microsoft.com/azure/storage/blobs/data-lake-storage-introduction)

---

**Desarrollado con Emergent AI** 🚀
