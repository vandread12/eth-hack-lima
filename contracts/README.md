# TaxRegistry Smart Contract - Scroll Network

## Descripci\u00f3n
Smart contract en Solidity para almacenar registros tributarios de manera inmutable en Scroll Network.

## Caracter\u00edsticas
- Almacenamiento de registros tributarios completos
- Consulta por ID de deudor
- Actualizaci\u00f3n de estados (solo owner)
- Eventos para tracking de transacciones
- Optimizado para Scroll L2

## Estructura del Contrato

### TaxRecord Struct
```solidity
struct TaxRecord {
    uint256 idValor;
    uint256 idDeudor;
    string tipoValor;
    string numeroValor;
    string periodoAfectado;
    string montoAplicandoGrad;
    string estadoCobranza;
    string numeroExpedienteCoactivo;
    string totalDeudaCoactiva;
    string estadoActualCoactiva;
    uint256 timestamp;
    address registeredBy;
}
```

## Deployment en Scroll

### Prerequisitos
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox ethers
```

### Configuraci\u00f3n de Hardhat

Crear `hardhat.config.js`:
```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    scrollSepolia: {
      url: "https://sepolia-rpc.scroll.io/",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 534351
    },
    scroll: {
      url: "https://rpc.scroll.io/",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 534352
    }
  },
  etherscan: {
    apiKey: {
      scrollSepolia: process.env.SCROLLSCAN_API_KEY,
      scroll: process.env.SCROLLSCAN_API_KEY
    },
    customChains: [
      {
        network: "scrollSepolia",
        chainId: 534351,
        urls: {
          apiURL: "https://api-sepolia.scrollscan.com/api",
          browserURL: "https://sepolia.scrollscan.com/"
        }
      },
      {
        network: "scroll",
        chainId: 534352,
        urls: {
          apiURL: "https://api.scrollscan.com/api",
          browserURL: "https://scrollscan.com/"
        }
      }
    ]
  }
};
```

### Script de Deployment

Crear `scripts/deploy.js`:
```javascript
const hre = require("hardhat");

async function main() {
  console.log("Deploying TaxRegistry contract to Scroll...");

  const TaxRegistry = await hre.ethers.getContractFactory("TaxRegistry");
  const taxRegistry = await TaxRegistry.deploy();

  await taxRegistry.waitForDeployment();

  const address = await taxRegistry.getAddress();
  console.log("TaxRegistry deployed to:", address);

  // Wait for a few block confirmations
  await taxRegistry.deploymentTransaction().wait(5);

  console.log("Verifying contract on Scrollscan...");
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: [],
    });
    console.log("Contract verified successfully");
  } catch (error) {
    console.log("Verification error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### Comandos de Deployment

#### 1. Compilar el contrato
```bash
npx hardhat compile
```

#### 2. Deploy a Scroll Sepolia Testnet
```bash
npx hardhat run scripts/deploy.js --network scrollSepolia
```

#### 3. Deploy a Scroll Mainnet
```bash
npx hardhat run scripts/deploy.js --network scroll
```

### Variables de Entorno

Crear `.env` en la ra\u00edz del proyecto:
```env
PRIVATE_KEY=tu_private_key_aqui
SCROLLSCAN_API_KEY=tu_api_key_de_scrollscan
```

## Interacci\u00f3n con el Contrato

### Usando ethers.js en el Frontend

```javascript
import { ethers } from 'ethers';
import TaxRegistryABI from './TaxRegistry.json';

const CONTRACT_ADDRESS = "0x..."; // Tu direcci\u00f3n desplegada

// Conectar al contrato
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();
const contract = new ethers.Contract(CONTRACT_ADDRESS, TaxRegistryABI, signer);

// Almacenar un registro
const tx = await contract.storeTaxRecord(
  1001, // idValor
  50,   // idDeudor
  "RM",
  "123-2025-SAT/ML",
  "2024",
  "2300.00",
  "EN COACTIVA",
  "045-2025-EC-SAT/ML",
  "2455.50",
  "EMBARGO EN RETENCI\u00d3N"
);
await tx.wait();

// Obtener registros de un deudor
const recordIds = await contract.getDebtorRecords(50);

// Obtener un registro espec\u00edfico
const record = await contract.getTaxRecord(recordIds[0]);
```

## Costos Estimados (Scroll)

| Acci\u00f3n | Gas Estimado | Costo Aprox (ETH) |
|--------|--------------|-------------------|
| Deploy | ~2,000,000 | ~0.001 ETH |
| Store Record | ~200,000 | ~0.0001 ETH |
| Get Record | ~50,000 | 0 (read-only) |

*Nota: Scroll L2 tiene costos significativamente menores que Ethereum mainnet*

## Seguridad

- El contrato usa `onlyOwner` modifier para funciones administrativas
- Todos los registros son inmutables (excepto estados actualizables por owner)
- Los eventos permiten auditabilidad completa
- Optimizado para minimizar costos de gas

## Testing

Crear tests en `test/TaxRegistry.test.js`:
```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TaxRegistry", function () {
  let taxRegistry;
  let owner;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();
    const TaxRegistry = await ethers.getContractFactory("TaxRegistry");
    taxRegistry = await TaxRegistry.deploy();
  });

  it("Should store a tax record", async function () {
    await taxRegistry.storeTaxRecord(
      1001, 50, "RM", "123-2025", "2024",
      "2300", "PENDIENTE", "", "2300", "PENDIENTE"
    );
    
    expect(await taxRegistry.getTotalRecords()).to.equal(1);
  });
});
```

Ejecutar tests:
```bash
npx hardhat test
```

## Recursos

- [Scroll Documentation](https://docs.scroll.io/)
- [Scroll Sepolia Faucet](https://sepolia.scroll.io/faucet)
- [Scrollscan Explorer](https://scrollscan.com/)
- [Hardhat Documentation](https://hardhat.org/docs)

## Licencia
MIT
