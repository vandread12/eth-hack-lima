import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Building2, FileText, Bell, Shield, Wallet, TrendingDown } from 'lucide-react';
import { Button } from '../components/ui/button';

const LandingPage = () => {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const features = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: 'Consulta de Impuestos',
      description: 'Accede a información sobre predial, arbitrios y otros tributos municipales en tiempo real.'
    },
    {
      icon: <TrendingDown className="w-8 h-8" />,
      title: 'Infracciones y Cobranzas',
      description: 'Consulta el estado de tus infracciones y procesos de cobranza coactiva.'
    },
    {
      icon: <Bell className="w-8 h-8" />,
      title: 'Notificaciones Inteligentes',
      description: 'Recibe alertas sobre amnistías tributarias y vencimientos importantes.'
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Blockchain Seguro',
      description: 'Datos almacenados en Scroll Network para máxima transparencia y seguridad.'
    },
    {
      icon: <Wallet className="w-8 h-8" />,
      title: 'Pagos Crypto',
      description: 'Paga tus impuestos con criptomonedas de forma segura y rápida.'
    },
    {
      icon: <Building2 className="w-8 h-8" />,
      title: 'Gestión de Propiedades',
      description: 'Administra todos tus inmuebles desde un solo lugar.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2 rounded-xl">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              TaxChain
            </h1>
          </div>
          <Button
            onClick={login}
            disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-2 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
            data-testid="login-button"
          >
            {loading ? 'Cargando...' : 'Iniciar Sesión'}
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-block mb-6 px-4 py-2 bg-indigo-100 rounded-full">
            <span className="text-indigo-700 font-semibold text-sm">Powered by Scroll Blockchain</span>
          </div>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-slate-900 via-indigo-800 to-purple-900 bg-clip-text text-transparent">
              Gestión Tributaria
            </span>
            <br />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              del Futuro
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed">
            Administra tus impuestos inmobiliarios con tecnología blockchain.
            Transparente, seguro y completamente digital.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              onClick={login}
              disabled={loading}
              size="lg"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-6 text-lg rounded-full transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
              data-testid="hero-cta-button"
            >
              Comenzar Ahora
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-2 border-slate-300 hover:border-indigo-600 text-slate-700 hover:text-indigo-700 px-8 py-6 text-lg rounded-full transition-all duration-300"
            >
              Ver Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-slate-900 mb-4">Funcionalidades Principales</h3>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Todo lo que necesitas para gestionar tus obligaciones tributarias de forma moderna
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-indigo-300 hover:-translate-y-2"
                data-testid={`feature-card-${index}`}
              >
                <div className="bg-gradient-to-br from-indigo-100 to-purple-100 w-16 h-16 rounded-xl flex items-center justify-center mb-6 text-indigo-700">
                  {feature.icon}
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h4>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-center shadow-2xl">
          <h3 className="text-4xl font-bold text-white mb-4">¿Listo para comenzar?</h3>
          <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">
            Únete a TaxChain y experimenta la forma más moderna de gestionar tus obligaciones tributarias
          </p>
          <Button
            onClick={login}
            disabled={loading}
            size="lg"
            className="bg-white text-indigo-700 hover:bg-slate-100 px-8 py-6 text-lg rounded-full transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
            data-testid="cta-button"
          >
            Crear Cuenta Gratis
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto text-center text-slate-600">
          <p>© 2025 TaxChain. Powered by Scroll Network.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
