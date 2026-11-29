import React, { useEffect, useMemo, useState } from 'react'
import {
  Activity, AlertCircle, ArrowRight, ArrowUpRight, CalendarDays, Check,
  CheckCircle2, Download, Edit3, Gauge, LayoutDashboard, LockKeyhole,
  LogOut, Mail, MapPin, Menu, Navigation, PackageCheck, Plus, Route, Search,
  ShieldCheck, Moon, Sun, Trash2, Truck, UserRound, Users, X,
} from 'lucide-react'
import { hasSupabaseConfig, supabase } from './lib/supabaseClient'
import { createRecord, deleteRecord, fetchAll, updateRecord } from './lib/dataApi'

const DEMO_SEED = {
  pessoas: [
    { id: 'p-1', nome: 'Carlos Henrique', tipo: 'motorista', cpf: '123.456.789-00', telefone: '(85) 98888-1200', email: 'carlos@exemplo.com', cnh: '01234567890', categoria_cnh: 'E', cidade: 'Fortaleza - CE', observacoes: '', created_at: '2026-11-20T10:00:00Z' },
    { id: 'p-2', nome: 'Marcos Lima', tipo: 'motorista', cpf: '234.567.890-11', telefone: '(85) 97777-2300', email: 'marcos@exemplo.com', cnh: '09876543210', categoria_cnh: 'E', cidade: 'Maracanaú - CE', observacoes: '', created_at: '2026-11-19T10:00:00Z' },
    { id: 'p-3', nome: 'João Pedro', tipo: 'ajudante', cpf: '345.678.901-22', telefone: '(85) 96666-3400', email: 'joao@exemplo.com', cnh: '', categoria_cnh: '', cidade: 'Caucaia - CE', observacoes: '', created_at: '2026-11-18T10:00:00Z' },
    { id: 'p-4', nome: 'Distribuidora Nordeste', tipo: 'cliente', cpf: '', telefone: '(85) 3000-2000', email: 'compras@exemplo.com', cnh: '', categoria_cnh: '', cidade: 'Fortaleza - CE', observacoes: 'Cliente de demonstração', created_at: '2026-11-17T10:00:00Z' },
  ],
  caminhoes: [
    { id: 'c-1', placa: 'ABC1D23', marca: 'Volvo', modelo: 'FH 540', ano: 2023, capacidade_ton: 25, status: 'em_viagem', observacoes: '', created_at: '2026-11-18T10:00:00Z' },
    { id: 'c-2', placa: 'DEF4G56', marca: 'Scania', modelo: 'R 450', ano: 2022, capacidade_ton: 22, status: 'disponivel', observacoes: '', created_at: '2026-11-17T10:00:00Z' },
    { id: 'c-3', placa: 'GHI7J89', marca: 'Mercedes-Benz', modelo: 'Actros 2651', ano: 2021, capacidade_ton: 24, status: 'manutencao', observacoes: 'Revisão programada', created_at: '2026-11-16T10:00:00Z' },
  ],
  rotas: [
    { id: 'r-1', nome: 'Entrega Centro de Distribuição', origem: 'Fortaleza - CE', destino: 'Recife - PE', distancia_km: 800, pedagios: 86.5, motorista_id: 'p-1', caminhao_id: 'c-1', data_saida: '2026-11-25', status: 'em_andamento', observacoes: 'Carga de alimentos', created_at: '2026-11-24T10:00:00Z' },
    { id: 'r-2', nome: 'Rota Litoral', origem: 'Maracanaú - CE', destino: 'Natal - RN', distancia_km: 520, pedagios: 42, motorista_id: 'p-2', caminhao_id: 'c-2', data_saida: '2026-11-27', status: 'planejada', observacoes: 'Entrega agendada', created_at: '2026-11-23T10:00:00Z' },
    { id: 'r-3', nome: 'Distribuição Regional', origem: 'Fortaleza - CE', destino: 'Sobral - CE', distancia_km: 240, pedagios: 0, motorista_id: 'p-1', caminhao_id: 'c-2', data_saida: '2026-11-22', status: 'concluida', observacoes: '', created_at: '2026-11-21T10:00:00Z' },
    { id: 'r-4', nome: 'Rota Industrial', origem: 'Caucaia - CE', destino: 'Teresina - PI', distancia_km: 590, pedagios: 55, motorista_id: 'p-2', caminhao_id: 'c-1', data_saida: '2026-11-28', status: 'planejada', observacoes: '', created_at: '2026-11-20T10:00:00Z' },
  ],
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'pessoas', label: 'Pessoas', icon: Users },
  { id: 'caminhoes', label: 'Caminhões', icon: Truck },
  { id: 'rotas', label: 'Rotas e viagens', icon: Route },
]

const CONFIG = {
  pessoas: {
    title: 'Pessoas', singular: 'pessoa', description: 'Motoristas, ajudantes e contatos da operação.', icon: Users,
    fields: [
      { name: 'nome', label: 'Nome completo', required: true, placeholder: 'Ex.: Carlos Henrique' },
      { name: 'tipo', label: 'Tipo de pessoa', type: 'select', required: true, options: [['motorista', 'Motorista'], ['ajudante', 'Ajudante'], ['cliente', 'Cliente'], ['responsavel', 'Responsável']] },
      { name: 'cpf', label: 'CPF', placeholder: '000.000.000-00' },
      { name: 'telefone', label: 'Telefone', placeholder: '(00) 00000-0000' },
      { name: 'email', label: 'E-mail', type: 'email', placeholder: 'nome@exemplo.com' },
      { name: 'cnh', label: 'Número da CNH', placeholder: 'Somente para motoristas' },
      { name: 'categoria_cnh', label: 'Categoria da CNH', type: 'select', options: [['', 'Não se aplica'], ['C', 'C'], ['D', 'D'], ['E', 'E'], ['AC', 'AC'], ['AD', 'AD'], ['AE', 'AE']] },
      { name: 'cidade', label: 'Cidade / UF', placeholder: 'Ex.: Fortaleza - CE' },
      { name: 'observacoes', label: 'Observações', type: 'textarea', full: true, placeholder: 'Informações adicionais...' },
    ],
  },
  caminhoes: {
    title: 'Caminhões', singular: 'caminhão', description: 'Cadastre e acompanhe os veículos da frota.', icon: Truck,
    fields: [
      { name: 'placa', label: 'Placa', required: true, placeholder: 'ABC1D23' },
      { name: 'marca', label: 'Marca', placeholder: 'Ex.: Volvo' },
      { name: 'modelo', label: 'Modelo', required: true, placeholder: 'Ex.: FH 540' },
      { name: 'ano', label: 'Ano', type: 'number', placeholder: '2024' },
      { name: 'capacidade_ton', label: 'Capacidade (toneladas)', type: 'number', step: '0.1', placeholder: '25' },
      { name: 'status', label: 'Situação', type: 'select', required: true, options: [['disponivel', 'Disponível'], ['em_viagem', 'Em viagem'], ['manutencao', 'Em manutenção']] },
      { name: 'observacoes', label: 'Observações', type: 'textarea', full: true, placeholder: 'Informações do veículo...' },
    ],
  },
  rotas: {
    title: 'Rotas e viagens', singular: 'rota', description: 'Planeje trajetos e acompanhe o andamento das viagens.', icon: Route,
    fields: [
      { name: 'nome', label: 'Nome da rota', required: true, placeholder: 'Ex.: Entrega Nordeste' },
      { name: 'origem', label: 'Origem', required: true, placeholder: 'Cidade de saída' },
      { name: 'destino', label: 'Destino', required: true, placeholder: 'Cidade de entrega' },
      { name: 'distancia_km', label: 'Distância (km)', type: 'number', step: '0.1', required: true, placeholder: '800' },
      { name: 'pedagios', label: 'Pedágios estimados (R$)', type: 'number', step: '0.01', placeholder: '0,00' },
      { name: 'data_saida', label: 'Data de saída', type: 'date' },
      { name: 'motorista_id', label: 'Motorista responsável', type: 'person', required: false },
      { name: 'caminhao_id', label: 'Caminhão', type: 'truck', required: false },
      { name: 'status', label: 'Status da viagem', type: 'select', required: true, options: [['planejada', 'Planejada'], ['em_andamento', 'Em andamento'], ['concluida', 'Concluída'], ['cancelada', 'Cancelada']] },
      { name: 'observacoes', label: 'Observações', type: 'textarea', full: true, placeholder: 'Carga, instruções ou detalhes da viagem...' },
    ],
  },
}

const EMPTY_DATA = { pessoas: [], caminhoes: [], rotas: [] }
const NUMERIC_FIELDS = new Set(['ano', 'capacidade_ton', 'distancia_km', 'pedagios'])
const formatMoney = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0)
const formatDate = (value) => value ? new Date(`${value}T12:00:00`).toLocaleDateString('pt-BR') : '—'
const titleCase = (value = '') => value.replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase())
const safeReadDemo = () => {
  try {
    const saved = localStorage.getItem('rota-forte-demo-v1')
    return saved ? { ...DEMO_SEED, ...JSON.parse(saved) } : DEMO_SEED
  } catch {
    return DEMO_SEED
  }
}
const makeId = () => globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`

function App() {
  const [active, setActive] = useState('dashboard')
  const [data, setData] = useState(EMPTY_DATA)
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!hasSupabaseConfig)
  const [loadingData, setLoadingData] = useState(hasSupabaseConfig)
  const [authMode, setAuthMode] = useState('login')
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [authForm, setAuthForm] = useState({ email: '', password: '' })
  const [authMessage, setAuthMessage] = useState('')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = window.localStorage.getItem('rota-forte-theme-v1')
      if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
    } catch {
      // O tema padrão continua disponível se o armazenamento local estiver bloqueado.
    }
    return 'light'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem('rota-forte-theme-v1', theme)
    } catch {
      // A escolha permanece ativa durante esta sessão.
    }
  }, [theme])

  const notify = (message, kind = 'success') => {
    setToast({ message, kind })
    window.clearTimeout(window.__rotaToastTimer)
    window.__rotaToastTimer = window.setTimeout(() => setToast(null), 3600)
  }

  useEffect(() => {
    if (!hasSupabaseConfig) {
      setData(safeReadDemo())
      return undefined
    }
    let activeSubscription = true
    supabase.auth.getSession().then(({ data: result, error }) => {
      if (!activeSubscription) return
      if (error) setAuthError(error.message)
      setSession(result?.session ?? null)
      setAuthReady(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthReady(true)
    })
    return () => {
      activeSubscription = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!hasSupabaseConfig || !session) return undefined
    let cancelled = false
    setLoadingData(true)
    fetchAll()
      .then((result) => { if (!cancelled) setData(result) })
      .catch((error) => { if (!cancelled) notify(`Não foi possível carregar os dados: ${error.message}`, 'error') })
      .finally(() => { if (!cancelled) setLoadingData(false) })
    return () => { cancelled = true }
  }, [session?.user?.id])

  useEffect(() => {
    if (!hasSupabaseConfig) {
      try { localStorage.setItem('rota-forte-demo-v1', JSON.stringify(data)) } catch { /* armazenamento local indisponível */ }
    }
  }, [data])

  const peopleDrivers = useMemo(() => data.pessoas.filter((person) => person.tipo === 'motorista'), [data.pessoas])
  const currentTitle = NAV_ITEMS.find((item) => item.id === active)?.label ?? 'Visão geral'
  const filteredRecords = useMemo(() => {
    const collection = active === 'pessoas' ? 'pessoas' : active === 'caminhoes' ? 'caminhoes' : 'rotas'
    const term = search.trim().toLocaleLowerCase('pt-BR')
    if (!term) return data[collection]
    return data[collection].filter((record) => Object.values(record).some((value) => String(value ?? '').toLocaleLowerCase('pt-BR').includes(term)))
  }, [active, data, search])

  const changeSection = (section) => {
    setActive(section)
    setSearch('')
    setMobileMenu(false)
  }

  const openNew = (collection) => {
    setForm(defaultForm(collection))
    setModal({ collection, record: null })
  }
  const openEdit = (collection, record) => {
    setForm(defaultForm(collection, record))
    setModal({ collection, record })
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!modal) return
    const { collection, record } = modal
    const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, NUMERIC_FIELDS.has(key) ? (value === '' ? null : Number(value)) : (value === '' ? null : value)]))
    for (const field of CONFIG[collection].fields) {
      if (field.required && !payload[field.name]) {
        notify(`Preencha o campo ${field.label.toLowerCase()}.`, 'error')
        return
      }
    }
    if (collection === 'pessoas' && payload.tipo === 'motorista' && !payload.cnh) {
      notify('Para cadastrar um motorista, informe o número da CNH.', 'error')
      return
    }
    if (collection === 'caminhoes' && payload.placa) payload.placa = String(payload.placa).toUpperCase().replaceAll('-', '').replaceAll(' ', '')
    setSaving(true)
    try {
      if (hasSupabaseConfig) {
        const remotePayload = { ...payload, user_id: session.user.id }
        if (record) await updateRecord(collection, record.id, remotePayload)
        else await createRecord(collection, remotePayload)
        setData(await fetchAll())
      } else {
        setData((current) => {
          const list = current[collection]
          const next = record
            ? list.map((item) => item.id === record.id ? { ...item, ...payload, updated_at: new Date().toISOString() } : item)
            : [{ ...payload, id: makeId(), created_at: new Date().toISOString() }, ...list]
          return { ...current, [collection]: next }
        })
      }
      setModal(null)
      notify(record ? 'Registro atualizado com sucesso.' : 'Registro cadastrado com sucesso.')
    } catch (error) {
      notify(error.message || 'Ocorreu um erro ao salvar.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(collection, record) {
    if (!window.confirm(`Deseja realmente excluir ${CONFIG[collection].singular === 'pessoa' ? 'esta pessoa' : `este ${CONFIG[collection].singular}`}?`)) return
    try {
      if (hasSupabaseConfig) {
        await deleteRecord(collection, record.id)
        setData(await fetchAll())
      } else {
        setData((current) => ({
          ...current,
          [collection]: current[collection].filter((item) => item.id !== record.id),
          ...(collection !== 'rotas' ? { rotas: current.rotas.map((routeItem) => ({
            ...routeItem,
            ...(collection === 'pessoas' && routeItem.motorista_id === record.id ? { motorista_id: null } : {}),
            ...(collection === 'caminhoes' && routeItem.caminhao_id === record.id ? { caminhao_id: null } : {}),
          })) } : {}),
        }))
      }
      notify('Registro excluído.')
    } catch (error) {
      notify(error.message || 'Não foi possível excluir o registro.', 'error')
    }
  }

  async function handleAuth(event) {
    event.preventDefault()
    setAuthBusy(true)
    setAuthError('')
    setAuthMessage('')

    try {
      if (authMode === 'register') {
        const { data: result, error } = await supabase.auth.signUp({
          email: authForm.email,
          password: authForm.password,
        })

        if (error) throw error

        if (result.session) {
          setSession(result.session)
        } else {
          setAuthMessage('Cadastro recebido! Verifique seu e-mail para confirmar a conta e depois entre no sistema.')
        }
      } else {
        const { data: result, error } = await supabase.auth.signInWithPassword(authForm)

        if (error) throw error
        setSession(result.session)
      }
    } catch (error) {
      setAuthError(error.message || 'Não foi possível autenticar.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function handlePasswordRecovery(event) {
    event.preventDefault()
    setAuthBusy(true)
    setAuthError('')
    setAuthMessage('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        authForm.email,
        { redirectTo: window.location.origin + '/' }
      )

      if (error) throw error

      setAuthMessage('Se esse e-mail estiver cadastrado, você receberá as instruções para redefinir sua senha.')
    } catch (error) {
      setAuthError(error.message || 'Não foi possível solicitar a recuperação.')
    } finally {
      setAuthBusy(false)
    }
  }
  async function handleLogout() {
    if (hasSupabaseConfig) await supabase.auth.signOut()
    setSession(null)
    setData(EMPTY_DATA)
    setActive('dashboard')
  }

  const exportCsv = () => {
    const collection = active === 'pessoas' ? 'pessoas' : active === 'caminhoes' ? 'caminhoes' : 'rotas'
    const rows = filteredRecords
    if (!rows.length) return notify('Não há registros para exportar.', 'error')
    const keys = Object.keys(rows[0]).filter((key) => !['id', 'user_id'].includes(key))
    const csv = [keys.join(';'), ...rows.map((row) => keys.map((key) => `"${String(row[key] ?? '').replaceAll('"', '""')}"`).join(';'))].join('\n')
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `rota-forte-${collection}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    notify('Arquivo CSV exportado.')
  }

  if (hasSupabaseConfig && !authReady) return <LoadingScreen label="Verificando acesso..." />
  if (hasSupabaseConfig && !session) {
    return <AuthScreen
      authMode={authMode} setAuthMode={setAuthMode} recoveryMode={recoveryMode} setRecoveryMode={setRecoveryMode}
      authForm={authForm} setAuthForm={setAuthForm}
      onSubmit={handleAuth} onRecoverySubmit={handlePasswordRecovery}
      busy={authBusy} error={authError} message={authMessage}
      theme={theme} onToggleTheme={() => setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')}
    />
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Navigation size={21} strokeWidth={2.5} /></div>
          <div><strong>ROTA<span>FORTE</span></strong><small>GESTÃO DE TRANSPORTE</small></div>
          <button className="icon-btn sidebar-close" onClick={() => setMobileMenu(false)} aria-label="Fechar menu"><X size={18}/></button>
        </div>
        <div className="workspace-label">MENU PRINCIPAL</div>
        <nav className="nav-list">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => changeSection(id)} className={`nav-item ${active === id ? 'active' : ''}`}>
              <Icon size={18} /><span>{label}</span>{active === id && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><ShieldCheck size={17}/></div>
            <strong>Operação organizada</strong>
            <p>Seus dados ficam reunidos em um só lugar.</p>
          </div>
          <div className="profile-row">
            <div className="avatar">{(session?.user?.email?.[0] ?? 'D').toUpperCase()}</div>
            <div className="profile-copy"><strong>{session?.user?.email?.split('@')[0] ?? 'Demonstração'}</strong><small>{hasSupabaseConfig ? 'Conta conectada' : 'Modo demonstração'}</small></div>
            {hasSupabaseConfig && <button className="icon-btn logout-btn" title="Sair" onClick={handleLogout}><LogOut size={17}/></button>}
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn menu-toggle" onClick={() => setMobileMenu(true)} aria-label="Abrir menu"><Menu size={21}/></button>
            <div><div className="breadcrumb">ROTA FORTE <span>/</span> <b>{currentTitle.toUpperCase()}</b></div><h1>{active === 'dashboard' ? 'Visão geral da operação' : currentTitle}</h1></div>
          </div>
          <div className="topbar-actions">
            <div className="today-chip"><CalendarDays size={15}/>{new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
            <button
              className="icon-btn theme-toggle"
              type="button"
              onClick={() => setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}
            </button>
            <div className="top-avatar">{(session?.user?.email?.[0] ?? 'D').toUpperCase()}</div>
          </div>
        </header>

        {!hasSupabaseConfig && <div className="demo-banner"><AlertCircle size={16}/><span><b>Modo demonstração:</b> dados de exemplo ficam salvos neste navegador. Configure o Supabase para usar banco de dados on-line.</span><button onClick={() => notify('Abra o arquivo LEIA-ME.md e siga a etapa de conexão com o Supabase.')}>Como conectar?</button></div>}

        {loadingData && hasSupabaseConfig ? <LoadingScreen label="Carregando seus dados..." compact /> : (
          <div className="page-body">
            {active === 'dashboard' && <Dashboard data={data} onNavigate={changeSection} onCreate={openNew} />}
            {active !== 'dashboard' && <RecordsPage
              active={active} records={filteredRecords} allData={data} search={search} setSearch={setSearch}
              onNew={() => openNew(active)} onEdit={(record) => openEdit(active, record)} onDelete={(record) => handleDelete(active, record)} onExport={exportCsv}
            />}
          </div>
        )}
        <footer className="footer"><span>© 2026 Rota Forte</span><span>Gestão inteligente de transporte e logística</span></footer>
      </main>

      {modal && <RecordModal
        collection={modal.collection} record={modal.record} form={form} setForm={setForm} saving={saving}
        people={peopleDrivers} trucks={data.caminhoes} onClose={() => setModal(null)} onSubmit={handleSave}
      />}
      {toast && <div className={`toast ${toast.kind}`}><span>{toast.kind === 'error' ? <AlertCircle size={18}/> : <CheckCircle2 size={18}/>}</span>{toast.message}<button onClick={() => setToast(null)} aria-label="Fechar aviso"><X size={16}/></button></div>}
    </div>
  )
}

function defaultForm(collection, record = null) {
  const initial = Object.fromEntries(CONFIG[collection].fields.map((field) => [field.name, '']))
  if (collection === 'pessoas') Object.assign(initial, { tipo: 'motorista' })
  if (collection === 'caminhoes') Object.assign(initial, { status: 'disponivel' })
  if (collection === 'rotas') Object.assign(initial, { status: 'planejada', distancia_km: '0', pedagios: '0' })
  if (record) for (const key of Object.keys(initial)) initial[key] = record[key] ?? ''
  return initial
}

function LoadingScreen({ label, compact = false }) {
  return <div className={`loading-screen ${compact ? 'loading-compact' : ''}`}><div className="loading-mark"><Navigation size={22}/></div><strong>{label}</strong><div className="loading-bar"><span/></div></div>
}

function AuthScreen({
  authMode,
  setAuthMode,
  recoveryMode,
  setRecoveryMode,
  authForm,
  setAuthForm,
  onSubmit,
  onRecoverySubmit,
  busy,
  error,
  message,
  theme,
  onToggleTheme,
}) {
  const submitHandler = recoveryMode ? onRecoverySubmit : onSubmit

  return <div className="auth-page" data-theme={theme}>
    <button
      className="icon-btn theme-toggle auth-theme-toggle"
      type="button"
      onClick={onToggleTheme}
      aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
      title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
      aria-pressed={theme === 'dark'}
    >
      {theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}
    </button>
    <div className="auth-visual">
      <div className="auth-brand"><div className="brand-mark"><Navigation size={21}/></div><strong>ROTA<span>FORTE</span></strong></div>
      <div className="auth-hero-copy"><span className="eyebrow">CONTROLE SUA JORNADA</span><h1>Suas rotas.<br/><em>Sob controle.</em></h1><p>Organize motoristas, caminhões e entregas em uma plataforma feita para quem move o Brasil.</p></div>
      <div className="road-illustration"><div className="road-line"/><div className="road-pin pin-a"><MapPin size={18}/></div><div className="road-pin pin-b"><MapPin size={18}/></div><div className="road-truck"><Truck size={34}/></div></div>
      <div className="auth-visual-foot"><span><ShieldCheck size={15}/> Gestão simples e organizada</span><span>ROTA FORTE · 2026</span></div>
    </div>

    <div className="auth-panel">
      <div className="auth-panel-inner">
        <div className="auth-mobile-brand"><div className="brand-mark"><Navigation size={21}/></div><strong>ROTA<span>FORTE</span></strong></div>
        <span className="eyebrow">ÁREA DE ACESSO</span>
        <h2>
          {recoveryMode
            ? 'Recuperar sua senha'
            : authMode === 'login'
              ? 'Bem-vindo de volta'
              : 'Crie sua conta'}
        </h2>
        <p className="auth-subtitle">
          {recoveryMode
            ? 'Informe seu e-mail para receber as instruções de redefinição.'
            : authMode === 'login'
              ? 'Entre para gerenciar sua operação de transporte.'
              : 'Cadastre-se para começar a organizar sua frota.'}
        </p>

        <form onSubmit={submitHandler} className="auth-form">
          <label>
            E-mail
            <div className="input-with-icon">
              <Mail size={17}/>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="voce@empresa.com"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
              />
            </div>
          </label>

          {!recoveryMode && (
            <label>
              Senha
              <div className="input-with-icon">
                <LockKeyhole size={17}/>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="Mínimo de 6 caracteres"
                  value={authForm.password}
                  onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                />
              </div>
            </label>
          )}

          {error && <div className="auth-feedback error"><AlertCircle size={16}/>{error}</div>}
          {message && <div className="auth-feedback success"><CheckCircle2 size={16}/>{message}</div>}

          <button className="primary-btn auth-submit" disabled={busy}>
            {busy
              ? 'Aguarde...'
              : recoveryMode
                ? 'Enviar instruções'
                : authMode === 'login'
                  ? 'Entrar no sistema'
                  : 'Criar minha conta'}
            <ArrowRight size={17}/>
          </button>
        </form>

        {recoveryMode ? (
          <div className="auth-switch">
            Lembrou sua senha?{' '}
            <button type="button" onClick={() => setRecoveryMode(false)}>Voltar ao login</button>
          </div>
        ) : (
          <>
            <div className="auth-switch">
              {authMode === 'login' ? 'Ainda não tem uma conta?' : 'Já possui uma conta?'}{' '}
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              >
                {authMode === 'login' ? 'Cadastre-se' : 'Fazer login'}
              </button>
            </div>
            {authMode === 'login' && (
              <div className="auth-switch">
                <button type="button" onClick={() => setRecoveryMode(true)}>
                  Esqueci minha senha
                </button>
              </div>
            )}
          </>
        )}

        <div className="auth-secure"><ShieldCheck size={15}/> Acesso protegido pelo Supabase Auth</div>
      </div>
    </div>
  </div>
}
function Dashboard({ data, onNavigate, onCreate }) {
  const running = data.rotas.filter((routeItem) => routeItem.status === 'em_andamento').length
  const planned = data.rotas.filter((routeItem) => routeItem.status === 'planejada').length
  const completed = data.rotas.filter((routeItem) => routeItem.status === 'concluida').length
  const availableTrucks = data.caminhoes.filter((truckItem) => truckItem.status === 'disponivel').length
  const recentRoutes = [...data.rotas].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 4)
  const kmTotal = data.rotas.reduce((sum, item) => sum + Number(item.distancia_km || 0), 0)
  return <>
    <section className="welcome-row"><div><span className="eyebrow">CENTRAL DE OPERAÇÕES</span><h2>Bom trabalho. Vamos acelerar? <span>✦</span></h2><p>Acompanhe sua frota e mantenha cada entrega no caminho certo.</p></div><button className="primary-btn" onClick={() => onCreate('rotas')}><Plus size={17}/> Planejar rota</button></section>
    <section className="stats-grid">
      <StatCard icon={Route} label="Rotas cadastradas" value={data.rotas.length} trend={`${planned} planejadas`} tone="blue"/>
      <StatCard icon={Activity} label="Viagens em andamento" value={running} trend={`${completed} concluídas`} tone="orange"/>
      <StatCard icon={Users} label="Pessoas cadastradas" value={data.pessoas.length} trend={`${data.pessoas.filter(p => p.tipo === 'motorista').length} motoristas`} tone="purple"/>
      <StatCard icon={Truck} label="Caminhões disponíveis" value={availableTrucks} trend={`${data.caminhoes.length} na frota`} tone="green"/>
    </section>
    <section className="dashboard-grid">
      <div className="panel route-panel"><div className="panel-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h3>Resumo das viagens</h3></div><button className="text-btn" onClick={() => onNavigate('rotas')}>Ver todas <ArrowRight size={15}/></button></div>
        <div className="trip-summary"><div className="trip-total"><strong>{data.rotas.length}</strong><span>rotas no sistema</span></div><div className="trip-legend"><span><i className="dot blue-dot"/> Planejadas <b>{planned}</b></span><span><i className="dot orange-dot"/> Em andamento <b>{running}</b></span><span><i className="dot green-dot"/> Concluídas <b>{completed}</b></span></div></div>
        <div className="progress-stack"><div className="progress-track"><span className="progress-planned" style={{ width: `${data.rotas.length ? (planned / data.rotas.length) * 100 : 0}%` }}/><span className="progress-running" style={{ width: `${data.rotas.length ? (running / data.rotas.length) * 100 : 0}%` }}/><span className="progress-completed" style={{ width: `${data.rotas.length ? (completed / data.rotas.length) * 100 : 0}%` }}/></div><div className="progress-caption"><span><Gauge size={14}/> {kmTotal.toLocaleString('pt-BR')} km planejados no total</span><span>{data.rotas.length ? '100%' : '—'}</span></div></div>
        <div className="route-shortcuts"><button onClick={() => onCreate('pessoas')}><span className="shortcut-icon purple-bg"><UserRound size={18}/></span><span><b>Adicionar pessoa</b><small>Motorista ou contato</small></span><Plus size={17}/></button><button onClick={() => onCreate('caminhoes')}><span className="shortcut-icon green-bg"><Truck size={18}/></span><span><b>Cadastrar caminhão</b><small>Atualizar frota</small></span><Plus size={17}/></button></div>
      </div>
      <div className="panel fleet-panel"><div className="panel-heading"><div><span className="eyebrow">FROTA</span><h3>Situação dos veículos</h3></div><button className="icon-btn" onClick={() => onNavigate('caminhoes')} aria-label="Ver caminhões"><ArrowUpRight size={18}/></button></div>
        <div className="fleet-visual"><div className="fleet-visual-ring"><Truck size={31}/><strong>{data.caminhoes.length}</strong><small>VEÍCULOS</small></div></div>
        <div className="fleet-legend"><span><i className="dot green-dot"/> Disponíveis <b>{availableTrucks}</b></span><span><i className="dot orange-dot"/> Em viagem <b>{data.caminhoes.filter(t => t.status === 'em_viagem').length}</b></span><span><i className="dot red-dot"/> Manutenção <b>{data.caminhoes.filter(t => t.status === 'manutencao').length}</b></span></div>
      </div>
    </section>
    <section className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">ÚLTIMAS ATIVIDADES</span><h3>Rotas recentes</h3></div><button className="text-btn" onClick={() => onNavigate('rotas')}>Acessar rotas <ArrowRight size={15}/></button></div>
      {recentRoutes.length ? <div className="recent-list">{recentRoutes.map((routeItem) => <RouteRow key={routeItem.id} routeItem={routeItem} people={data.pessoas} trucks={data.caminhoes}/>)}</div> : <EmptyState title="Nenhuma rota cadastrada" text="Cadastre a primeira viagem para começar a acompanhar sua operação." button="Criar primeira rota" onClick={() => onCreate('rotas')}/>}
    </section>
  </>
}

function StatCard({ icon: Icon, label, value, trend, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><span className="stat-label">{label}</span><div className="stat-value-row"><strong>{value}</strong><span className="stat-trend">{trend}</span></div></div>
}

function RecordsPage({ active, records, allData, search, setSearch, onNew, onEdit, onDelete, onExport }) {
  const config = CONFIG[active]
  const Icon = config.icon
  return <>
    <div className="section-intro"><div className="section-icon"><Icon size={21}/></div><div><h2>{config.title}</h2><p>{config.description}</p></div></div>
    <div className="records-toolbar"><div className="search-field"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Buscar ${config.title.toLocaleLowerCase('pt-BR')}...`}/>{search && <button onClick={() => setSearch('')}><X size={15}/></button>}</div><div className="toolbar-actions"><button className="secondary-btn" onClick={onExport}><Download size={16}/> Exportar CSV</button><button className="primary-btn" onClick={onNew}><Plus size={17}/> Novo cadastro</button></div></div>
    <div className="panel table-panel"><div className="table-meta"><span><b>{records.length}</b> {records.length === 1 ? 'registro encontrado' : 'registros encontrados'}</span><span>Dados da sua operação</span></div>
      {records.length ? <div className="table-scroll"><table><thead><tr>{active === 'pessoas' ? <><th>Pessoa</th><th>Tipo</th><th>Contato</th><th>CNH / Categoria</th><th>Cidade</th></> : active === 'caminhoes' ? <><th>Veículo</th><th>Placa</th><th>Ano</th><th>Capacidade</th><th>Situação</th></> : <><th>Rota</th><th>Trajeto</th><th>Motorista</th><th>Saída</th><th>Distância</th><th>Status</th></>}<th className="actions-head">Ações</th></tr></thead><tbody>{records.map((record) => <tr key={record.id}>{active === 'pessoas' ? <PersonCells record={record}/> : active === 'caminhoes' ? <TruckCells record={record}/> : <RouteCells record={record} people={allData.pessoas}/>}<td><div className="row-actions"><button className="row-action edit" onClick={() => onEdit(record)} title="Editar"><Edit3 size={15}/></button><button className="row-action delete" onClick={() => onDelete(record)} title="Excluir"><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div> : <EmptyState title={search ? 'Nenhum resultado encontrado' : `Nenhum ${config.singular} cadastrado`} text={search ? 'Tente buscar por outro termo.' : `Comece cadastrando ${config.singular === 'pessoa' ? 'uma pessoa' : config.singular === 'caminhão' ? 'um caminhão' : 'uma rota'} para organizar sua operação.`} button={search ? null : `Cadastrar ${config.singular}`} onClick={onNew}/>}</div>
    <div className="crud-note"><ShieldCheck size={16}/><span>CRUD completo ativo: cadastre, consulte, edite e exclua registros. {hasSupabaseConfig ? 'As alterações são salvas no Supabase.' : 'No modo demonstração, as alterações ficam salvas neste navegador.'}</span></div>
  </>
}

function PersonCells({ record }) {
  return <><td><div className="primary-cell"><div className="table-avatar"><UserRound size={16}/></div><div><b>{record.nome}</b><small>{record.email || 'Sem e-mail informado'}</small></div></div></td><td><span className={`type-pill ${record.tipo}`}>{titleCase(record.tipo)}</span></td><td><span className="muted-cell">{record.telefone || '—'}</span></td><td><span className="muted-cell">{record.cnh ? `${record.cnh} · ${record.categoria_cnh || '—'}` : '—'}</span></td><td><span className="muted-cell">{record.cidade || '—'}</span></td></>
}
function TruckCells({ record }) {
  return <><td><div className="primary-cell"><div className="table-avatar truck-avatar"><Truck size={17}/></div><div><b>{record.marca ? `${record.marca} ${record.modelo}` : record.modelo}</b><small>Frota Rota Forte</small></div></div></td><td><span className="plate-tag">{record.placa}</span></td><td><span className="muted-cell">{record.ano || '—'}</span></td><td><span className="muted-cell">{record.capacidade_ton ? `${record.capacidade_ton} t` : '—'}</span></td><td><StatusPill status={record.status}/></td></>
}
function RouteCells({ record, people }) {
  const driver = people.find((person) => person.id === record.motorista_id)
  return <><td><div className="primary-cell"><div className="table-avatar route-avatar"><Route size={16}/></div><div><b>{record.nome}</b><small>{record.origem} → {record.destino}</small></div></div></td><td><div className="route-line-cell"><span>{record.origem}</span><ArrowRight size={14}/><b>{record.destino}</b></div></td><td><span className="muted-cell">{driver?.nome || 'Não definido'}</span></td><td><span className="muted-cell">{formatDate(record.data_saida)}</span></td><td><b className="distance-value">{Number(record.distancia_km || 0).toLocaleString('pt-BR')} km</b></td><td><StatusPill status={record.status}/></td></>
}
function StatusPill({ status }) {
  const labels = { planejada: 'Planejada', em_andamento: 'Em andamento', concluida: 'Concluída', cancelada: 'Cancelada', disponivel: 'Disponível', em_viagem: 'Em viagem', manutencao: 'Manutenção' }
  return <span className={`status-pill ${status}`}><i/>{labels[status] || titleCase(status)}</span>
}
function RouteRow({ routeItem, people, trucks }) {
  const driver = people.find((person) => person.id === routeItem.motorista_id)
  const vehicle = trucks.find((truckItem) => truckItem.id === routeItem.caminhao_id)
  return <div className="recent-route-row"><div className="recent-route-icon"><Route size={18}/></div><div className="recent-route-main"><b>{routeItem.nome}</b><span>{routeItem.origem} <ArrowRight size={12}/> {routeItem.destino}</span></div><div className="recent-route-details"><span><UserRound size={13}/>{driver?.nome || 'Motorista não definido'}</span><span><Truck size={13}/>{vehicle?.placa || 'Sem caminhão'}</span></div><div className="recent-route-distance"><b>{Number(routeItem.distancia_km || 0).toLocaleString('pt-BR')} km</b><StatusPill status={routeItem.status}/></div></div>
}

function EmptyState({ title, text, button, onClick }) {
  return <div className="empty-state"><div className="empty-icon"><PackageCheck size={25}/></div><h3>{title}</h3><p>{text}</p>{button && <button className="primary-btn small-btn" onClick={onClick}><Plus size={16}/>{button}</button>}</div>
}

function RecordModal({ collection, record, form, setForm, saving, people, trucks, onClose, onSubmit }) {
  const config = CONFIG[collection]
  const Icon = config.icon
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header className="modal-header"><div className="modal-title-group"><div className="modal-icon"><Icon size={20}/></div><div><span className="eyebrow">{record ? 'ATUALIZAÇÃO DE DADOS' : 'NOVO REGISTRO'}</span><h2 id="modal-title">{record ? 'Editar' : 'Cadastrar'} {config.singular}</h2></div></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></header>
    <form onSubmit={onSubmit}><div className="modal-body"><div className="form-grid">{config.fields.map((field) => <FormField key={field.name} field={field} value={form[field.name] ?? ''} people={people} trucks={trucks} onChange={(value) => setForm((current) => ({ ...current, [field.name]: value }))}/>)}</div><p className="required-note"><span>*</span> Campos obrigatórios</p></div><footer className="modal-footer"><button type="button" className="secondary-btn" onClick={onClose}>Cancelar</button><button type="submit" className="primary-btn" disabled={saving}>{saving ? 'Salvando...' : record ? <><Check size={16}/> Salvar alterações</> : <><Plus size={16}/> Cadastrar</>}</button></footer></form>
  </section></div>
}

function FormField({ field, value, onChange, people, trucks }) {
  const common = { id: field.name, value, required: field.required, placeholder: field.placeholder, onChange: (event) => onChange(event.target.value) }
  let control
  if (field.type === 'select') control = <select {...common}>{field.options.map(([optionValue, label]) => <option value={optionValue} key={optionValue}>{label}</option>)}</select>
  else if (field.type === 'textarea') control = <textarea {...common} rows="3" />
  else if (field.type === 'person' || field.type === 'truck') {
    const items = field.type === 'person' ? people : trucks
    control = <select {...common}><option value="">{field.type === 'person' ? 'Selecione um motorista' : 'Selecione um caminhão'}</option>{items.map((item) => <option value={item.id} key={item.id}>{field.type === 'person' ? item.nome : `${item.placa} · ${item.modelo}`}</option>)}</select>
  } else control = <input {...common} type={field.type || 'text'} step={field.step} inputMode={field.type === 'number' ? 'decimal' : undefined}/>
  return <div className={`form-field ${field.full ? 'field-full' : ''}`}><label htmlFor={field.name}>{field.label}{field.required && <span> *</span>}</label>{control}</div>
}

export default App
