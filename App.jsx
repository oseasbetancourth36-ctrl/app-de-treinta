import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, 
  Package, 
  Users, 
  PlusCircle, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  ChevronRight, 
  ArrowUpRight, 
  ArrowDownLeft,
  Trash2,
  MessageCircle,
  Calendar,
  DollarSign,
  BarChart3,
  X,
  Download,
  Store
} from 'lucide-react';

const App = () => {
  const [activeTab, setActiveTab] = useState('inicio');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [transactionType, setTransactionType] = useState('ingreso');

  // Persistencia de datos en localStorage para Variedades PRIME
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('prime_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('prime_inventory');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Producto de Ejemplo', stock: 20, price: 250, cost: 150 }
    ];
  });

  const [debts, setDebts] = useState(() => {
    const saved = localStorage.getItem('prime_debts');
    return saved ? JSON.parse(saved) : [
      { id: 1, contact: 'Cliente Local', amount: 500, type: 'cobrar', date: '2024-05-20', phone: '50499999999' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('prime_transactions', JSON.stringify(transactions));
    localStorage.setItem('prime_inventory', JSON.stringify(inventory));
    localStorage.setItem('prime_debts', JSON.stringify(debts));
  }, [transactions, inventory, debts]);

  // Cálculos de Balance en Lempiras
  const stats = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const totalIngresos = transactions.filter(t => t.type === 'ingreso').reduce((a, b) => a + b.amount, 0);
    const totalEgresos = transactions.filter(t => t.type === 'egreso').reduce((a, b) => a + b.amount, 0);
    
    const semanaIngresos = transactions
      .filter(t => t.type === 'ingreso' && new Date(t.date) > oneWeekAgo)
      .reduce((a, b) => a + b.amount, 0);
    
    const semanaEgresos = transactions
      .filter(t => t.type === 'egreso' && new Date(t.date) > oneWeekAgo)
      .reduce((a, b) => a + b.amount, 0);

    return { 
      total: totalIngresos - totalEgresos, 
      ingresos: totalIngresos, 
      egresos: totalEgresos,
      gananciaSemana: semanaIngresos - semanaEgresos,
      margenSemana: semanaIngresos > 0 ? ((semanaIngresos - semanaEgresos) / semanaIngresos * 100).toFixed(1) : 0
    };
  }, [transactions]);

  // Formateador de Lempiras
  const formatLps = (val) => `L ${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  const addTransaction = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const amount = parseFloat(formData.get('amount'));
    const description = formData.get('description');
    
    if (amount && description) {
      const newT = {
        id: Date.now(),
        amount,
        description,
        type: transactionType,
        date: new Date().toISOString()
      };
      setTransactions([newT, ...transactions]);
      setShowAddModal(false);
    }
  };

  const shareWhatsApp = (debt) => {
    const message = `Hola ${debt.contact}, le saludo de Variedades PRIME. Le envío este recordatorio cordial sobre su saldo pendiente de ${formatLps(debt.amount)}. Muchas gracias por su preferencia.`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${debt.phone}?text=${encoded}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 font-sans">
      {/* Header Corporativo Variedades PRIME */}
      <header className="bg-gradient-to-br from-indigo-800 to-slate-900 text-white p-6 rounded-b-[2.5rem] shadow-2xl">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
              <Store className="text-indigo-400" size={24} />
              VARIEDADES <span className="text-indigo-400">PRIME</span>
            </h1>
            <button 
              onClick={() => setShowReport(true)}
              className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-all border border-white/10"
            >
              <BarChart3 size={20} />
            </button>
          </div>
          
          <div className="space-y-1">
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-[0.2em]">Balance Neto</p>
            <h2 className="text-4xl font-bold">{formatLps(stats.total)}</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-8">
            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-inner">
              <div className="flex items-center gap-1 text-emerald-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                <ArrowUpRight size={14} /> Entradas
              </div>
              <p className="text-lg font-black">{formatLps(stats.ingresos)}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-inner">
              <div className="flex items-center gap-1 text-rose-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                <ArrowDownLeft size={14} /> Salidas
              </div>
              <p className="text-lg font-black">{formatLps(stats.egresos)}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-md mx-auto px-4 mt-8">
        
        {/* VISTA INICIO */}
        {activeTab === 'inicio' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="font-extrabold text-slate-800 uppercase text-xs tracking-widest">Actividad</h3>
              <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">RECIENTE</span>
            </div>
            
            {transactions.length === 0 ? (
              <div className="bg-white p-12 rounded-[2rem] text-center border border-slate-100 shadow-sm">
                <p className="text-slate-400 text-sm font-medium">Sin transacciones registradas</p>
              </div>
            ) : (
              transactions.map(t => (
                <div key={t.id} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between transition-transform active:scale-95">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl ${t.type === 'ingreso' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {t.type === 'ingreso' ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{t.description}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(t.date).toLocaleDateString('es-HN')}</p>
                    </div>
                  </div>
                  <p className={`font-black text-sm ${t.type === 'ingreso' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {t.type === 'ingreso' ? '+' : '-'}{formatLps(t.amount)}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* VISTA DEUDAS */}
        {activeTab === 'deudas' && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-800 uppercase text-xs tracking-widest px-1">Libro de Cuentas</h3>
            {debts.map(debt => (
              <div key={debt.id} className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl">
                      {debt.contact.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{debt.contact}</h4>
                      <p className={`text-[10px] font-black uppercase tracking-tighter ${debt.type === 'cobrar' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {debt.type === 'cobrar' ? 'Pendiente por cobrar' : 'Pendiente por pagar'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-black ${debt.type === 'cobrar' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {formatLps(debt.amount)}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => shareWhatsApp(debt)}
                    className="flex-1 bg-[#25D366] text-white py-3 rounded-2xl flex items-center justify-center gap-2 font-black text-xs hover:opacity-90 transition-all"
                  >
                    <MessageCircle size={18} /> COBRAR WHATSAPP
                  </button>
                  <button className="bg-slate-100 text-slate-600 px-4 rounded-2xl font-bold text-xs">
                    LIQUIDAR
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VISTA INVENTARIO */}
        {activeTab === 'inventario' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="font-extrabold text-slate-800 uppercase text-xs tracking-widest">Existencias</h3>
              <button className="bg-indigo-700 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100">+ Agregar</button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {inventory.map(item => (
                <div key={item.id} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-slate-50 p-3 rounded-2xl text-slate-400">
                      <Package size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{item.name}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Costo: {formatLps(item.cost)} • Stock: {item.stock}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-indigo-600 font-black text-lg">{formatLps(item.price)}</p>
                    <div className="flex items-center justify-end gap-1">
                      <span className="text-[9px] font-black bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded">UTILIDAD: {formatLps(item.price - item.cost)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Reporte de Ganancias Semanal */}
      {showReport && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[3rem] p-8 animate-in slide-in-from-bottom-10 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-2">
                <BarChart3 className="text-indigo-600" />
                <h3 className="text-xl font-black text-slate-800 tracking-tighter uppercase">Análisis Semanal</h3>
              </div>
              <button onClick={() => setShowReport(false)} className="bg-slate-100 p-2 rounded-full hover:bg-slate-200"><X size={20}/></button>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-8 rounded-[2.5rem] border border-emerald-200">
                <p className="text-emerald-600 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Ganancia Neta (7D)</p>
                <h4 className="text-4xl font-black text-emerald-700">{formatLps(stats.gananciaSemana)}</h4>
                <div className="mt-4 flex items-center gap-2 text-emerald-600 font-bold text-xs bg-white/50 w-fit px-3 py-1 rounded-full">
                  <TrendingUp size={14} /> Margen de Beneficio: {stats.margenSemana}%
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Volumen Ventas</p>
                  <p className="text-xl font-black text-slate-800">{transactions.filter(t => t.type === 'ingreso').length} u.</p>
                </div>
                <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Rendimiento</p>
                  <p className="text-xl font-black text-slate-800">Óptimo</p>
                </div>
              </div>

              <button className="w-full bg-indigo-700 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 active:scale-95 transition-all">
                <Download size={20} /> GENERAR REPORTE PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nueva Transacción */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center p-4">
          <form onSubmit={addTransaction} className="bg-white w-full max-w-md rounded-[3rem] p-8 animate-in slide-in-from-bottom-10 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black uppercase tracking-tight">Nueva {transactionType === 'ingreso' ? 'Venta' : 'Gasto'}</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-100 p-2 rounded-full"><X size={20}/></button>
            </div>
            
            <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl mb-8">
              <button 
                type="button"
                onClick={() => setTransactionType('ingreso')}
                className={`flex-1 py-3 rounded-xl font-black text-xs transition-all uppercase ${transactionType === 'ingreso' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}
              >Ingreso</button>
              <button 
                type="button"
                onClick={() => setTransactionType('egreso')}
                className={`flex-1 py-3 rounded-xl font-black text-xs transition-all uppercase ${transactionType === 'egreso' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400'}`}
              >Egreso</button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 mb-2 block">Monto en Lempiras</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">L</span>
                  <input name="amount" type="number" step="0.01" required className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] py-5 pl-10 pr-6 font-black text-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" placeholder="0.00" autoFocus />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 mb-2 block">Descripción del concepto</label>
                <input name="description" type="text" required className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] py-5 px-6 font-bold focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" placeholder="Ej: Pago de mercadería" />
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-[1.5rem] font-black mt-4 shadow-xl active:scale-95 transition-all uppercase tracking-widest text-sm">
                Confirmar Registro
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Navegación Inferior Estilo Treinta */}
      <nav className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-xl border-t border-slate-100 flex justify-around items-center py-5 px-2 z-50 shadow-[0_-15px_40px_rgba(0,0,0,0.08)]">
        <button onClick={() => setActiveTab('inicio')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'inicio' ? 'text-indigo-700' : 'text-slate-400'}`}>
          <Home size={22} strokeWidth={activeTab === 'inicio' ? 3 : 2} />
          <span className="text-[9px] font-black uppercase tracking-tighter">Resumen</span>
        </button>
        <button onClick={() => setActiveTab('inventario')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'inventario' ? 'text-indigo-700' : 'text-slate-400'}`}>
          <Package size={22} strokeWidth={activeTab === 'inventario' ? 3 : 2} />
          <span className="text-[9px] font-black uppercase tracking-tighter">Inventario</span>
        </button>
        
        {/* Botón de Acción Central */}
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-700 text-white w-14 h-14 rounded-2xl flex items-center justify-center -mt-14 shadow-2xl shadow-indigo-300 border-4 border-white active:scale-90 transition-all rotate-45"
        >
          <div className="-rotate-45 flex items-center justify-center">
            <PlusCircle size={30} />
          </div>
        </button>

        <button onClick={() => setActiveTab('deudas')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'deudas' ? 'text-indigo-700' : 'text-slate-400'}`}>
          <Users size={22} strokeWidth={activeTab === 'deudas' ? 3 : 2} />
          <span className="text-[9px] font-black uppercase tracking-tighter">Deudas</span>
        </button>
        <button onClick={() => setShowReport(true)} className="flex flex-col items-center gap-1 text-slate-400 hover:text-indigo-600 transition-all">
          <BarChart3 size={22} />
          <span className="text-[9px] font-black uppercase tracking-tighter">Reporte</span>
        </button>
      </nav>
    </div>
  );
};

export default App;