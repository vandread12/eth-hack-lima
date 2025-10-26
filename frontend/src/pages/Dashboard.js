import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePrivy } from '@privy-io/react-auth';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  Building2, 
  FileText, 
  Bell, 
  Wallet, 
  LogOut, 
  RefreshCw,
  DollarSign,
  AlertCircle,
  TrendingUp,
  Database,
  ChevronDown,
  ExternalLink
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';
import { Alert, AlertDescription } from '../components/ui/alert';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, logout } = useAuth();
  // Mock Privy wallet connection for demo
  const mockWallet = {
    connectWallet: () => Promise.resolve({ address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb' }),
    authenticated: false,
    user: null
  };
  
  const [deudorId, setDeudorId] = useState(50); // Default test ID
  const [taxRecords, setTaxRecords] = useState([]);
  const [taxSummary, setTaxSummary] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [walletConnected, setWalletConnected] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    await Promise.all([
      loadCSVData(),
      fetchTaxRecords(deudorId),
      fetchNotifications()
    ]);
  };

  const loadCSVData = async () => {
    try {
      const response = await axios.get(`${API}/taxes/load-csv`, {
        withCredentials: true
      });
      if (response.data.success) {
        toast.success(`${response.data.records_loaded} registros cargados`);
      }
    } catch (error) {
      console.error('Error loading CSV:', error);
    }
  };

  const fetchTaxRecords = async (id) => {
    try {
      setLoading(true);
      const [recordsRes, summaryRes] = await Promise.all([
        axios.get(`${API}/taxes/records/${id}`, { withCredentials: true }),
        axios.get(`${API}/taxes/summary/${id}`, { withCredentials: true })
      ]);
      
      setTaxRecords(recordsRes.data);
      setTaxSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching tax records:', error);
      toast.error('Error al cargar los registros');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${API}/notifications`, {
        withCredentials: true
      });
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleConnectWallet = async () => {
    try {
      await mockWallet.connectWallet();
      setWalletConnected(true);
      toast.success('Wallet conectada exitosamente (MOCK)');
    } catch (error) {
      console.error('Wallet connection error:', error);
      toast.error('Error al conectar wallet');
    }
  };

  const handleStoreToBlockchain = async () => {
    try {
      const response = await axios.post(
        `${API}/blockchain/store`,
        { deudorId, records: taxRecords },
        { withCredentials: true }
      );
      
      if (response.data.success) {
        toast.success('Datos almacenados en blockchain');
        toast.info(`TX: ${response.data.transaction_hash.substring(0, 20)}...`, {
          description: response.data.network
        });
      }
    } catch (error) {
      console.error('Blockchain storage error:', error);
      toast.error('Error al almacenar en blockchain');
    }
  };

  const handlePayment = async (amount) => {
    if (!walletConnected && !privyAuthenticated) {
      toast.error('Conecta tu wallet primero');
      return;
    }

    try {
      const response = await axios.post(
        `${API}/payments/crypto`,
        {
          amount,
          wallet_address: privyUser?.wallet?.address || '0x0000000000000000000000000000000000000000',
        },
        { withCredentials: true }
      );
      
      if (response.data.success) {
        toast.success('Pago procesado exitosamente');
        toast.info('Este es un pago simulado (MOCK)', {
          description: 'En producción se procesará con Privy'
        });
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Error al procesar el pago');
    }
  };

  const getStatusBadge = (estado) => {
    const statusConfig = {
      'PENDIENTE': { variant: 'secondary', label: 'Pendiente' },
      'EN COACTIVA': { variant: 'destructive', label: 'En Coactiva' },
      'FRACCIONADO': { variant: 'default', label: 'Fraccionado' },
    };
    
    const config = statusConfig[estado] || { variant: 'secondary', label: estado };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50" data-testid="dashboard">
      {/* Header */}
      <header className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-200 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2 rounded-xl">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              TaxChain
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Button
              onClick={handleConnectWallet}
              variant={walletConnected || privyAuthenticated ? 'default' : 'outline'}
              className="flex items-center gap-2"
              data-testid="connect-wallet-button"
            >
              <Wallet className="w-4 h-4" />
              {walletConnected || privyAuthenticated ? 'Wallet Conectada' : 'Conectar Wallet'}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2" data-testid="user-menu">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user?.picture} />
                    <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline">{user?.name}</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={logout} data-testid="logout-button">
                  <LogOut className="w-4 h-4 mr-2" />
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Summary Cards */}
        {taxSummary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-8 h-8 text-red-600" />
                <RefreshCw className="w-4 h-4 text-slate-400 cursor-pointer hover:text-indigo-600" onClick={() => fetchTaxRecords(deudorId)} />
              </div>
              <p className="text-sm text-slate-600 mb-1">Deuda Total</p>
              <p className="text-3xl font-bold text-slate-900">S/ {taxSummary.total_debt.toLocaleString()}</p>
            </Card>

            <Card className="p-6 bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <AlertCircle className="w-8 h-8 text-orange-600" />
              </div>
              <p className="text-sm text-slate-600 mb-1">Pendientes</p>
              <p className="text-3xl font-bold text-slate-900">{taxSummary.pending}</p>
            </Card>

            <Card className="p-6 bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <FileText className="w-8 h-8 text-red-700" />
              </div>
              <p className="text-sm text-slate-600 mb-1">En Cobranza</p>
              <p className="text-3xl font-bold text-slate-900">{taxSummary.in_collection}</p>
            </Card>

            <Card className="p-6 bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-sm text-slate-600 mb-1">Fraccionados</p>
              <p className="text-3xl font-bold text-slate-900">{taxSummary.fractionated}</p>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 bg-white/80 backdrop-blur-sm" data-testid="dashboard-tabs">
            <TabsTrigger value="overview" data-testid="tab-overview">Vista General</TabsTrigger>
            <TabsTrigger value="records" data-testid="tab-records">Registros</TabsTrigger>
            <TabsTrigger value="blockchain" data-testid="tab-blockchain">Blockchain</TabsTrigger>
            <TabsTrigger value="notifications" data-testid="tab-notifications">
              Notificaciones
              {notifications.filter(n => !n.read).length > 0 && (
                <Badge className="ml-2" variant="destructive">{notifications.filter(n => !n.read).length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" data-testid="overview-content">
            <Card className="p-8 bg-white/80 backdrop-blur-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Resumen de Obligaciones Tributarias</h2>
              
              <Alert className="mb-6 border-indigo-200 bg-indigo-50">
                <Bell className="w-4 h-4 text-indigo-600" />
                <AlertDescription className="text-indigo-900">
                  <strong>Amnistía Tributaria Activa:</strong> Descuentos de hasta 70% en intereses y multas hasta el 31 de diciembre.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-slate-900">ID Deudor</p>
                    <p className="text-sm text-slate-600">Identificador del propietario</p>
                  </div>
                  <input
                    type="number"
                    value={deudorId}
                    onChange={(e) => setDeudorId(parseInt(e.target.value))}
                    className="w-32 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    data-testid="deudor-id-input"
                  />
                </div>
                
                <Button
                  onClick={() => fetchTaxRecords(deudorId)}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  data-testid="fetch-records-button"
                >
                  {loading ? 'Cargando...' : 'Consultar Registros'}
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Records Tab */}
          <TabsContent value="records" data-testid="records-content">
            <Card className="p-8 bg-white/80 backdrop-blur-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Registros Tributarios</h2>
              
              {loading ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                  <p className="text-slate-600">Cargando registros...</p>
                </div>
              ) : taxRecords.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No se encontraron registros</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {taxRecords.map((record, index) => (
                    <Card key={index} className="p-6 hover:shadow-lg transition-shadow border-slate-200" data-testid={`tax-record-${index}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">{record.TIPO_VALOR} - {record.NUMERO_VALOR}</h3>
                          <p className="text-sm text-slate-600">Periodo: {record.PERIODO_AFECTADO}</p>
                        </div>
                        {getStatusBadge(record.ESTADO_COBRANZA)}
                      </div>
                      
                      <Separator className="my-4" />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Monto con Graduación</p>
                          <p className="font-semibold text-slate-900">S/ {record.MONTO_APLICANDO_GRAD}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Total Deuda Coactiva</p>
                          <p className="font-semibold text-red-700">S/ {record.TOTAL_DEUDA_COACTIVA}</p>
                        </div>
                        {record.NUMERO_EXPEDIENTE_COACTIVO && record.NUMERO_EXPEDIENTE_COACTIVO !== '(Vacío)' && (
                          <div className="col-span-2">
                            <p className="text-xs text-slate-500 mb-1">Expediente Coactivo</p>
                            <p className="font-mono text-sm text-slate-900">{record.NUMERO_EXPEDIENTE_COACTIVO}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 flex gap-2">
                        <Button
                          onClick={() => handlePayment(record.TOTAL_DEUDA_COACTIVA)}
                          size="sm"
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                          data-testid={`pay-button-${index}`}
                        >
                          <Wallet className="w-4 h-4 mr-2" />
                          Pagar con Crypto
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Blockchain Tab */}
          <TabsContent value="blockchain" data-testid="blockchain-content">
            <Card className="p-8 bg-white/80 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <Database className="w-8 h-8 text-indigo-600" />
                <h2 className="text-2xl font-bold text-slate-900">Almacenamiento Blockchain</h2>
              </div>
              
              <Alert className="mb-6 border-purple-200 bg-purple-50">
                <Database className="w-4 h-4 text-purple-600" />
                <AlertDescription className="text-purple-900">
                  Los datos se almacenan de forma segura en <strong>Scroll Network</strong> para garantizar transparencia e inmutabilidad.
                </AlertDescription>
              </Alert>

              <div className="space-y-6">
                <div className="bg-slate-50 rounded-lg p-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Smart Contract: TaxRegistry</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Red:</span>
                      <span className="font-mono text-slate-900">Scroll Sepolia Testnet</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Registros Totales:</span>
                      <span className="font-semibold text-slate-900">{taxRecords.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Estado:</span>
                      <Badge variant="default">Activo (Mock)</Badge>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleStoreToBlockchain}
                  disabled={taxRecords.length === 0}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  data-testid="store-blockchain-button"
                >
                  <Database className="w-4 h-4 mr-2" />
                  Almacenar en Blockchain
                </Button>

                <p className="text-xs text-slate-500 text-center">
                  <strong>Nota:</strong> Esta es una versión mock. En producción se conectará al contrato real en Scroll.
                </p>

                <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <p className="text-sm text-indigo-900 mb-2">
                    <strong>Ver código del contrato:</strong>
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-indigo-700 border-indigo-300"
                    onClick={() => window.open('/contracts/TaxRegistry.sol', '_blank')}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    TaxRegistry.sol
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" data-testid="notifications-content">
            <Card className="p-8 bg-white/80 backdrop-blur-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Notificaciones y Alertas</h2>
              
              {notifications.length === 0 ? (
                <div className="text-center py-12">
                  <Bell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No tienes notificaciones</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <Alert className="border-green-200 bg-green-50">
                    <Bell className="w-4 h-4 text-green-600" />
                    <AlertDescription className="text-green-900">
                      <strong>Amnistía Tributaria 2025:</strong> Descuentos especiales en multas e intereses. Válido hasta el 31 de diciembre.
                    </AlertDescription>
                  </Alert>

                  <Alert className="border-orange-200 bg-orange-50">
                    <AlertCircle className="w-4 h-4 text-orange-600" />
                    <AlertDescription className="text-orange-900">
                      <strong>Recordatorio:</strong> Próximo vencimiento de arbitrios municipales el 15 de diciembre.
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;
