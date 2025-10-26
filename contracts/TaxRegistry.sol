// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TaxRegistry
 * @dev Smart contract para almacenar registros tributarios en Scroll Network
 * @notice Este contrato permite almacenar y consultar información de impuestos inmobiliarios
 */
contract TaxRegistry {
    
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
    
    // Mapping from record ID to TaxRecord
    mapping(uint256 => TaxRecord) public taxRecords;
    
    // Mapping from debtor ID to their record IDs
    mapping(uint256 => uint256[]) public debtorRecords;
    
    // Counter for record IDs
    uint256 public recordCount;
    
    // Owner of the contract
    address public owner;
    
    // Events
    event TaxRecordStored(
        uint256 indexed recordId,
        uint256 indexed debtorId,
        address indexed registeredBy,
        uint256 timestamp
    );
    
    event TaxRecordUpdated(
        uint256 indexed recordId,
        uint256 indexed debtorId,
        uint256 timestamp
    );
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        recordCount = 0;
    }
    
    /**
     * @dev Store a new tax record
     * @param _idValor ID del valor
     * @param _idDeudor ID del deudor
     * @param _tipoValor Tipo de valor
     * @param _numeroValor Numero de valor
     * @param _periodoAfectado Periodo afectado
     * @param _montoAplicandoGrad Monto aplicando graduación
     * @param _estadoCobranza Estado de cobranza
     * @param _numeroExpedienteCoactivo Numero de expediente coactivo
     * @param _totalDeudaCoactiva Total deuda coactiva
     * @param _estadoActualCoactiva Estado actual coactiva
     */
    function storeTaxRecord(
        uint256 _idValor,
        uint256 _idDeudor,
        string memory _tipoValor,
        string memory _numeroValor,
        string memory _periodoAfectado,
        string memory _montoAplicandoGrad,
        string memory _estadoCobranza,
        string memory _numeroExpedienteCoactivo,
        string memory _totalDeudaCoactiva,
        string memory _estadoActualCoactiva
    ) public returns (uint256) {
        recordCount++;
        
        taxRecords[recordCount] = TaxRecord({
            idValor: _idValor,
            idDeudor: _idDeudor,
            tipoValor: _tipoValor,
            numeroValor: _numeroValor,
            periodoAfectado: _periodoAfectado,
            montoAplicandoGrad: _montoAplicandoGrad,
            estadoCobranza: _estadoCobranza,
            numeroExpedienteCoactivo: _numeroExpedienteCoactivo,
            totalDeudaCoactiva: _totalDeudaCoactiva,
            estadoActualCoactiva: _estadoActualCoactiva,
            timestamp: block.timestamp,
            registeredBy: msg.sender
        });
        
        debtorRecords[_idDeudor].push(recordCount);
        
        emit TaxRecordStored(recordCount, _idDeudor, msg.sender, block.timestamp);
        
        return recordCount;
    }
    
    /**
     * @dev Get a tax record by ID
     * @param _recordId ID of the record
     */
    function getTaxRecord(uint256 _recordId) public view returns (
        uint256 idValor,
        uint256 idDeudor,
        string memory tipoValor,
        string memory numeroValor,
        string memory periodoAfectado,
        string memory montoAplicandoGrad,
        string memory estadoCobranza,
        string memory numeroExpedienteCoactivo,
        string memory totalDeudaCoactiva,
        string memory estadoActualCoactiva,
        uint256 timestamp,
        address registeredBy
    ) {
        TaxRecord memory record = taxRecords[_recordId];
        return (
            record.idValor,
            record.idDeudor,
            record.tipoValor,
            record.numeroValor,
            record.periodoAfectado,
            record.montoAplicandoGrad,
            record.estadoCobranza,
            record.numeroExpedienteCoactivo,
            record.totalDeudaCoactiva,
            record.estadoActualCoactiva,
            record.timestamp,
            record.registeredBy
        );
    }
    
    /**
     * @dev Get all record IDs for a debtor
     * @param _debtorId ID of the debtor
     */
    function getDebtorRecords(uint256 _debtorId) public view returns (uint256[] memory) {
        return debtorRecords[_debtorId];
    }
    
    /**
     * @dev Get total number of records
     */
    function getTotalRecords() public view returns (uint256) {
        return recordCount;
    }
    
    /**
     * @dev Update tax record status (only owner)
     * @param _recordId ID of the record
     * @param _estadoCobranza New estado de cobranza
     * @param _estadoActualCoactiva New estado actual coactiva
     */
    function updateTaxRecordStatus(
        uint256 _recordId,
        string memory _estadoCobranza,
        string memory _estadoActualCoactiva
    ) public onlyOwner {
        require(_recordId > 0 && _recordId <= recordCount, "Invalid record ID");
        
        taxRecords[_recordId].estadoCobranza = _estadoCobranza;
        taxRecords[_recordId].estadoActualCoactiva = _estadoActualCoactiva;
        
        emit TaxRecordUpdated(_recordId, taxRecords[_recordId].idDeudor, block.timestamp);
    }
}

/**
 * DEPLOYMENT INSTRUCTIONS FOR SCROLL NETWORK
 * 
 * 1. Install dependencies:
 *    npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
 * 
 * 2. Configure hardhat.config.js for Scroll:
 *    module.exports = {
 *      solidity: "0.8.20",
 *      networks: {
 *        scrollSepolia: {
 *          url: "https://sepolia-rpc.scroll.io/",
 *          accounts: [PRIVATE_KEY]
 *        },
 *        scroll: {
 *          url: "https://rpc.scroll.io/",
 *          accounts: [PRIVATE_KEY]
 *        }
 *      }
 *    };
 * 
 * 3. Deploy to Scroll Sepolia Testnet:
 *    npx hardhat run scripts/deploy.js --network scrollSepolia
 * 
 * 4. Deploy to Scroll Mainnet:
 *    npx hardhat run scripts/deploy.js --network scroll
 * 
 * 5. Verify contract (optional):
 *    npx hardhat verify --network scrollSepolia CONTRACT_ADDRESS
 */