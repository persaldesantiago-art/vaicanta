import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from './supabase'
import { LOCAIS, TEMPOS_SAINDO, conceitoDaMedia, formatarValor, mediaNotas } from './types'
import type { Avaliacao, Motorista, Passageiro, Pedido, Reserva, Saida } from './types'

function Estrelas({ valor, onChange }: { valor: number; onChange: (n: number) => void }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" className={n <= valor ? '' : 'off'} onClick={() => onChange(n)} aria-label={`${n} estrelas`}>
          ★
        </button>
      ))}
    </span>
  )
}

function MediaEstrelas({ notas, nome }: { notas: number[]; nome: string }) {
  const media = mediaNotas(notas)
  if (media === null) return <span className="muted">{nome}: Sem avaliações ainda</span>
  return (
    <span>
      {'★'.repeat(Math.round(media))}{'☆'.repeat(5 - Math.round(media))} {media.toFixed(1)} · {conceitoDaMedia(media)} ({notas.length} {notas.length === 1 ? 'avaliação' : 'avaliações'})
    </span>
  )
}

function Capa() {
  return (
    <div className="cover">
      <svg viewBox="0 0 980 260" role="img" aria-label="Desenho simples de um carro verde numa estrada entre duas cidadezinhas">
        <rect width="980" height="260" fill="#dff3e3" />
        <circle cx="820" cy="48" r="26" fill="#ffd34d" />
        <rect x="0" y="180" width="980" height="80" fill="#8a9a8d" />
        <rect x="0" y="196" width="980" height="8" fill="#fff" />
        <g fill="#f4f6f4"><rect x="70" y="120" width="90" height="60" /><rect x="820" y="110" width="100" height="70" /></g>
        <g fill="#2f7a4a"><rect x="92" y="100" width="46" height="22" /><rect x="842" y="90" width="56" height="22" /></g>
        <g fill="#1a9e4b">
          <rect x="330" y="120" width="320" height="52" rx="18" />
          <rect x="390" y="88" width="180" height="44" rx="16" />
        </g>
        <g fill="#dff3e3"><rect x="405" y="96" width="60" height="28" rx="6" /><rect x="478" y="96" width="60" height="28" rx="6" /></g>
        <circle cx="410" cy="176" r="26" fill="#1c2b1e" /><circle cx="410" cy="176" r="11" fill="#cfd8cf" />
        <circle cx="580" cy="176" r="26" fill="#1c2b1e" /><circle cx="580" cy="176" r="11" fill="#cfd8cf" />
      </svg>
      <div className="cover-text">
        <h1>Vai<span>Cantá</span></h1>
        <p>Transporte Intermunicipal • Lotação • Cantá • Roraima</p>
        <p className="muted">Cantá ↔ Boa Vista — também Cantazinho e Taba Lascada. Sem Alto Alegre por enquanto.</p>
      </div>
    </div>
  )
}

export default function App() {
  const [aba, setAba] = useState<'pedir' | 'saidas' | 'motoristas' | 'pedidos'>('pedir')
  const [motoristas, setMotoristas] = useState<Motorista[]>([])
  const [passageiros, setPassageiros] = useState<Passageiro[]>([])
  const [saidas, setSaidas] = useState<Saida[]>([])
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [reservas, setReservas] = useState<Reserva[]>([])
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([])
  const [msg, setMsg] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [soReservas, setSoReservas] = useState(false)
  const [confirmarCancel, setConfirmarCancel] = useState<string | null>(null)
  const [confirmarDescadastro, setConfirmarDescadastro] = useState<string | null>(null)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [editMot, setEditMot] = useState({ nome: '', whatsapp: '', modelo_carro: '', placa: '', lugares_total: 4, chave_pix: '', aceita_dinheiro: true, aceita_cartao: false })

  // Formulários
  const [mot, setMot] = useState({ nome: '', whatsapp: '', modelo_carro: '', placa: '', lugares_total: 4, chave_pix: '', aceita_dinheiro: true, aceita_cartao: false })
  const [ped, setPed] = useState({ nome: '', whatsapp: '', origem: 'Cantá', destino: 'Boa Vista', tipo: 'agora', data: '', hora: '', rua: '', numero: '', bairro: '', localizacao: '', ponto: '', troco: false, trocoValor: '' })
  const [sai, setSai] = useState({ motorista_id: '', origem: 'Cantá', destino: 'Boa Vista', tipo: 'agora', data: '', hora: '', valor: '' })
  const [res, setRes] = useState({ saida_id: '', nome: '', whatsapp: '', rua: '', numero: '', bairro: '', localizacao: '', ponto: '', troco: false, trocoValor: '', forma: 'pix' })
  const [aceitar, setAceitar] = useState<Record<string, { motorista_id: string; valor: string }>>({})
  const [notaMotorista, setNotaMotorista] = useState<Record<string, number>>({})
  const [notaPassageiro, setNotaPassageiro] = useState<Record<string, number>>({})

  const carregar = useCallback(async () => {
    if (!supabaseConfigured) return
    setCarregando(true)
    const [m, p, s, pe, r, a] = await Promise.all([
      supabase.from('motoristas').select('*').order('created_at', { ascending: false }),
      supabase.from('passageiros').select('*').order('created_at', { ascending: false }),
      supabase.from('saidas').select('*').order('created_at', { ascending: false }),
      supabase.from('pedidos').select('*').order('created_at', { ascending: false }),
      supabase.from('reservas').select('*').order('created_at', { ascending: false }),
      supabase.from('avaliacoes').select('*').order('created_at', { ascending: false }),
    ])
    if (m.data) setMotoristas(m.data as Motorista[])
    if (p.data) setPassageiros(p.data as Passageiro[])
    if (s.data) setSaidas(s.data as Saida[])
    if (pe.data) setPedidos(pe.data as Pedido[])
    if (r.data) setReservas(r.data as Reserva[])
    if (a.data) setAvaliacoes(a.data as Avaliacao[])
    setCarregando(false)
  }, [])

  useEffect(() => { carregar() }, [carregar])
  useEffect(() => {
    const t = setInterval(carregar, 10000)
    return () => clearInterval(t)
  }, [carregar])

  async function acao<T>(fn: () => PromiseLike<{ error: unknown; data?: T }>, ok: string): Promise<T | null> {
    setErro(''); setMsg('')
    const r = await fn() as { error: unknown; data?: T }
    if (r.error) { setErro('Deu erro: ' + String((r.error as { message?: string }).message || r.error) + ' — confira se rodou o script 01 e o 02 no Supabase.'); return null }
    setMsg(ok); await carregar(); return (r.data as T) ?? null
  }

  async function upsertPassageiro(nome: string, whatsapp: string): Promise<string | null> {
    const ex = passageiros.find((x) => x.whatsapp === whatsapp)
    if (ex) return ex.id
    const { data, error } = await supabase.from('passageiros').insert({ nome, whatsapp }).select().single()
    if (error) { setErro('Erro ao salvar passageiro: ' + error.message); return null }
    return (data as Passageiro).id
  }

  function motoristaPorId(id: string | null) { return motoristas.find((m) => m.id === id) }
  function notasMotorista(id: string) { return avaliacoes.filter((a) => a.motorista_id === id).map((a) => a.nota) }
  function notasPassageiroPorWhatsapp(whats: string) {
    const p = passageiros.find((x) => x.whatsapp === whats)
    if (!p) return []
    return avaliacoes.filter((a) => a.passageiro_id === p.id).map((a) => a.nota)
  }
  function trocarOrigemDestino(tipo: 'ped' | 'sai') {
    if (tipo === 'ped') setPed({ ...ped, origem: ped.destino, destino: ped.origem })
    else setSai({ ...sai, origem: sai.destino, destino: sai.origem })
  }

  async function cadastrarMotorista(e: React.FormEvent) {
    e.preventDefault()
    await acao(() => supabase.from('motoristas').insert({
      nome: mot.nome, whatsapp: mot.whatsapp, modelo_carro: mot.modelo_carro || null, placa: mot.placa || null,
      lugares_total: mot.lugares_total, chave_pix: mot.chave_pix || null,
      aceita_dinheiro: mot.aceita_dinheiro, aceita_cartao: mot.aceita_cartao, ativo: true,
    }), 'Motorista cadastrado! Ele mesmo pode cadastrar, alterar o Pix e as formas de pagamento depois.')
  }

  function comecarEditarMotorista(m: Motorista) {
    setEditandoId(m.id)
    setEditMot({ nome: m.nome, whatsapp: m.whatsapp, modelo_carro: m.modelo_carro || '', placa: m.placa || '', lugares_total: m.lugares_total, chave_pix: m.chave_pix || '', aceita_dinheiro: m.aceita_dinheiro, aceita_cartao: m.aceita_cartao })
  }
  async function salvarEditarMotorista(m: Motorista) {
    await acao(() => supabase.from('motoristas').update({
      nome: editMot.nome, whatsapp: editMot.whatsapp, modelo_carro: editMot.modelo_carro || null, placa: editMot.placa || null,
      lugares_total: editMot.lugares_total, chave_pix: editMot.chave_pix || null,
      aceita_dinheiro: editMot.aceita_dinheiro, aceita_cartao: editMot.aceita_cartao,
    }).eq('id', m.id), 'Dados do motorista corrigidos!')
    setEditandoId(null)
  }

  async function descadastrarMotorista(m: Motorista) {
    await acao(() => supabase.from('motoristas').delete().eq('id', m.id), 'Motorista descadastrado. Ele some da lista e não aparece mais para aceitar corridas nem anunciar saídas.')
    setConfirmarDescadastro(null)
  }

  async function pedirCorrida(e: React.FormEvent) {
    e.preventDefault()
    const pid = await upsertPassageiro(ped.nome, ped.whatsapp)
    if (!pid) return
    await acao(() => supabase.from('pedidos').insert({
      passageiro_id: pid, nome_passageiro: ped.nome, whatsapp_passageiro: ped.whatsapp,
      origem: ped.origem, destino: ped.destino, tipo: ped.tipo,
      data_reserva: ped.tipo === 'reservada' ? ped.data || null : null,
      hora_reserva: ped.tipo === 'reservada' ? ped.hora || null : null,
      endereco_rua: ped.rua || null, endereco_numero: ped.numero || null, endereco_bairro: ped.bairro || null,
      localizacao: ped.localizacao || null, ponto_referencia: ped.ponto || null,
      precisa_troco: ped.troco, troco_valor: ped.troco && ped.trocoValor ? Number(ped.trocoValor) : null,
      status: 'procurando',
    }), 'Pedido enviado! Agora é só aguardar um motorista aceitar. Carro só sai quando lota.')
  }

  async function anunciarSaida(e: React.FormEvent) {
    e.preventDefault()
    const m = motoristaPorId(sai.motorista_id)
    if (!m) { setErro('Escolha um motorista.'); return }
    await acao(() => supabase.from('saidas').insert({
      motorista_id: m.id, origem: sai.origem, destino: sai.destino, tipo: sai.tipo,
      data_saida: sai.tipo === 'reservada' ? sai.data || null : null,
      hora_saida: sai.tipo === 'reservada' ? sai.hora || null : null,
      vagas_total: m.lugares_total, vagas_restantes: m.lugares_total,
      valor_passagem: sai.valor ? Number(sai.valor) : null, status: 'aberta',
    }), 'Saída anunciada! Passageiros podem reservar uma vaga nela.')
  }

  async function reservarVaga(e: React.FormEvent) {
    e.preventDefault()
    const s = saidas.find((x) => x.id === res.saida_id)
    if (!s || s.vagas_restantes <= 0) { setErro('Essa saída não tem mais vagas.'); return }
    const pid = await upsertPassageiro(res.nome, res.whatsapp)
    if (!pid) return
    const r = await acao(() => supabase.from('reservas').insert({
      saida_id: s.id, passageiro_id: pid, nome_passageiro: res.nome, whatsapp_passageiro: res.whatsapp,
      endereco_rua: res.rua || null, endereco_numero: res.numero || null, endereco_bairro: res.bairro || null,
      localizacao: res.localizacao || null, ponto_referencia: res.ponto || null,
      precisa_troco: res.troco, troco_valor: res.troco && res.trocoValor ? Number(res.trocoValor) : null,
      forma_pagamento: res.forma, pago: false, status: 'reservada',
    }), 'Vaga reservada! O motorista já vê seu nome, WhatsApp, endereço, localização e ponto de referência.')
    if (r) {
      const novo = s.vagas_restantes - 1
      await supabase.from('saidas').update({ vagas_restantes: novo, status: novo === 0 ? 'lotada' : 'aberta' }).eq('id', s.id)
      await carregar()
    }
  }

  async function aceitarPedido(p: Pedido) {
    const cfg = aceitar[p.id]
    if (!cfg?.motorista_id) { setErro('Escolha o motorista que vai aceitar.'); return }
    await acao(() => supabase.from('pedidos').update({
      motorista_id: cfg.motorista_id, status: 'aceito',
      valor_passagem: cfg.valor ? Number(cfg.valor) : null,
    }).eq('id', p.id), 'Corrida aceita! O motorista define o valor na hora e o passageiro já vê o Pix dele.')
  }

  async function definirValorPedido(p: Pedido, valor: string) {
    await acao(() => supabase.from('pedidos').update({ valor_passagem: valor ? Number(valor) : null }).eq('id', p.id), 'Valor definido/alterado.')
  }
  async function definirValorSaida(s: Saida, valor: string) {
    await acao(() => supabase.from('saidas').update({ valor_passagem: valor ? Number(valor) : null }).eq('id', s.id), 'Valor definido/alterado.')
  }
  async function marcarSaindoPedido(p: Pedido, min: number | null) {
    await acao(() => supabase.from('pedidos').update({ saindo_em_minutos: min, status: min ? 'a_caminho' : 'aceito' }).eq('id', p.id),
      min ? `Motorista está saindo em ${min} min. Passageiros, vão aguardar no ponto!` : 'Aviso de saída desfeito.')
  }
  async function marcarSaindoSaida(s: Saida, min: number | null) {
    await acao(() => supabase.from('saidas').update({ saindo_em_minutos: min }).eq('id', s.id),
      min ? `Motorista está saindo em ${min} min. Passageiros, vão aguardar no ponto!` : 'Aviso de saída desfeito.')
  }
  async function cancelarPedido(p: Pedido) {
    await acao(() => supabase.from('pedidos').update({ status: 'cancelado' }).eq('id', p.id), 'Viagem cancelada.')
    setConfirmarCancel(null)
  }
  async function cancelarSaida(s: Saida) {
    await acao(() => supabase.from('saidas').update({ status: 'cancelada' }).eq('id', s.id), 'Saída cancelada.')
    setConfirmarCancel(null)
  }
  async function cancelarMinhaVaga(r: Reserva) {
    await acao(() => supabase.from('reservas').update({ status: 'cancelada' }).eq('id', r.id), 'Sua vaga foi cancelada. A viagem dos outros continua.')
    const s = saidas.find((x) => x.id === r.saida_id)
    if (s) await supabase.from('saidas').update({ vagas_restantes: Math.min(s.vagas_total, s.vagas_restantes + 1), status: 'aberta' }).eq('id', s.id)
    await carregar()
  }
  async function marcarPagoPedido(p: Pedido, pago: boolean) {
    await acao(() => supabase.from('pedidos').update({ pago }).eq('id', p.id), pago ? 'Passagem marcada como paga.' : 'Passagem marcada como não paga.')
  }
  async function marcarPagoReserva(r: Reserva, pago: boolean) {
    await acao(() => supabase.from('reservas').update({ pago }).eq('id', r.id), pago ? 'Passagem marcada como paga.' : 'Passagem marcada como não paga.')
  }
  async function concluirPedido(p: Pedido) {
    await acao(() => supabase.from('pedidos').update({ status: 'concluido' }).eq('id', p.id), 'Viagem concluída. Agora dá pra avaliar com estrelas.')
  }
  async function concluirSaida(s: Saida) {
    await acao(() => supabase.from('saidas').update({ status: 'concluida' }).eq('id', s.id), 'Saída concluída.')
  }

  async function avaliarMotorista(motoristaId: string, pedidoId: string | null, reservaId: string | null, nota: number) {
    const ex = avaliacoes.find((a) => a.quem_avalia === 'passageiro' && a.motorista_id === motoristaId && (pedidoId ? a.pedido_id === pedidoId : a.reserva_id === reservaId))
    if (ex) await acao(() => supabase.from('avaliacoes').update({ nota }).eq('id', ex.id), 'Avaliação atualizada. Avaliar de novo só troca a nota.')
    else await acao(() => supabase.from('avaliacoes').insert({ quem_avalia: 'passageiro', motorista_id: motoristaId, pedido_id: pedidoId, reserva_id: reservaId, nota }), 'Motorista avaliado com ' + nota + ' estrela(s)!')
  }
  async function avaliarPassageiro(whatsapp: string, pedidoId: string | null, reservaId: string | null, nota: number) {
    const pid = passageiros.find((x) => x.whatsapp === whatsapp)?.id || null
    const ex = avaliacoes.find((a) => a.quem_avalia === 'motorista' && a.passageiro_id === pid && (pedidoId ? a.pedido_id === pedidoId : a.reserva_id === reservaId))
    if (ex) await acao(() => supabase.from('avaliacoes').update({ nota }).eq('id', ex.id), 'Avaliação atualizada.')
    else await acao(() => supabase.from('avaliacoes').insert({ quem_avalia: 'motorista', passageiro_id: pid, pedido_id: pedidoId, reserva_id: reservaId, nota }), 'Passageiro avaliado com ' + nota + ' estrela(s)!')
  }

  function PixBox({ m }: { m: Motorista }) {
    return (
      <div>
        <strong>Pagamento com {m.nome}:</strong>{' '}
        {m.chave_pix ? <span className="badge">Pix</span> : null}
        {m.aceita_dinheiro ? <span className="badge">Dinheiro (espécie)</span> : null}
        {m.aceita_cartao ? <span className="badge">Cartão</span> : null}
        {m.chave_pix ? (
          <div className="pixbox">
            Chave Pix: <strong>{m.chave_pix}</strong>{' '}
            <button className="btn small" type="button" onClick={() => { navigator.clipboard?.writeText(m.chave_pix || ''); setMsg('Chave Pix copiada! É só colar no seu banco e pagar.') }}>Copiar chave Pix</button>
          </div>
        ) : <p className="muted">Motorista ainda não cadastrou a chave Pix.</p>}
      </div>
    )
  }

  function AvaliarMotoristaBox({ motoristaId, pedidoId, reservaId }: { motoristaId: string; pedidoId: string | null; reservaId: string | null }) {
    const chave = pedidoId || reservaId || motoristaId
    return (
      <div>
        <strong>Avaliar o atendimento do motorista:</strong>{' '}
        <Estrelas valor={notaMotorista[chave] || 0} onChange={(n) => setNotaMotorista({ ...notaMotorista, [chave]: n })} />{' '}
        <button className="btn small" type="button" disabled={!notaMotorista[chave]} onClick={() => avaliarMotorista(motoristaId, pedidoId, reservaId, notaMotorista[chave])}>Enviar avaliação</button>
      </div>
    )
  }
  function AvaliarPassageiroBox({ whatsapp, pedidoId, reservaId }: { whatsapp: string; pedidoId: string | null; reservaId: string | null }) {
    const chave = (pedidoId || reservaId || '') + whatsapp
    return (
      <div>
        <strong>Avaliar o passageiro:</strong>{' '}
        <Estrelas valor={notaPassageiro[chave] || 0} onChange={(n) => setNotaPassageiro({ ...notaPassageiro, [chave]: n })} />{' '}
        <button className="btn small" type="button" disabled={!notaPassageiro[chave]} onClick={() => avaliarPassageiro(whatsapp, pedidoId, reservaId, notaPassageiro[chave])}>Enviar avaliação</button>
      </div>
    )
  }
  function CancelarBox({ id, onConfirm, rotulo }: { id: string; onConfirm: () => void; rotulo: string }) {
    if (confirmarCancel !== id) return (
      <div className="alert">
        <strong>Cancelar viagem</strong>
        <div>
          <button className="btn danger small" type="button" onClick={() => setConfirmarCancel(id)}>Cancelar viagem — sou o passageiro</button>
          <button className="btn secondary small" type="button" onClick={() => setConfirmarCancel(id)}>Cancelar viagem — sou o motorista</button>
        </div>
        <p className="muted">Tanto o motorista quanto o passageiro podem cancelar.</p>
      </div>
    )
    return (
      <div className="alert">
        <strong>Tem certeza que quer cancelar a viagem?</strong>
        <div>
          <button className="btn danger small" type="button" onClick={onConfirm}>Sim, cancelar a viagem</button>
          <button className="btn secondary small" type="button" onClick={() => setConfirmarCancel(null)}>Voltar — não cancelar</button>
        </div>
      </div>
    )
  }

  const pedidosVisiveis = soReservas ? pedidos.filter((p) => p.tipo === 'reservada') : pedidos
  const saidasVisiveis = soReservas ? saidas.filter((s) => s.tipo === 'reservada') : saidas

  return (
    <div className="wrap">
      <Capa />
      {!supabaseConfigured && (
        <div className="alert"><strong>App ainda não conectado ao Supabase.</strong><br />
        Crie um arquivo <code>.env</code> com <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> do projeto vaicanta (veja o README.md). Sem isso, os cadastros não salvam.</div>
      )}
      {msg && <div className="ok">{msg}</div>}
      {erro && <div className="alert">{erro}</div>}
      <div className="tabs">
        <button className={aba === 'pedir' ? 'active' : ''} onClick={() => setAba('pedir')}>Pedir corrida</button>
        <button className={aba === 'saidas' ? 'active' : ''} onClick={() => setAba('saidas')}>Saídas e reservas</button>
        <button className={aba === 'motoristas' ? 'active' : ''} onClick={() => setAba('motoristas')}>Motoristas</button>
        <button className={aba === 'pedidos' ? 'active' : ''} onClick={() => setAba('pedidos')}>Pedidos</button>
      </div>
      <label><input type="checkbox" checked={soReservas} onChange={(e) => setSoReservas(e.target.checked)} /> Só reservas</label>
      {carregando && <p className="muted">Carregando…</p>}

      {aba === 'pedir' && (
        <div className="card">
          <h2>Pedir corrida — Cantá ↔ Boa Vista</h2>
          <p className="muted">Lotação: carro de 4 ou 6 lugares, cada passageiro paga a própria passagem. O carro só sai quando lota. O motorista define o valor na hora.</p>
          <form onSubmit={pedirCorrida}>
            <div className="row">
              <div><label>Seu nome</label><input required value={ped.nome} onChange={(e) => setPed({ ...ped, nome: e.target.value })} /></div>
              <div><label>Seu WhatsApp</label><input required value={ped.whatsapp} onChange={(e) => setPed({ ...ped, whatsapp: e.target.value })} /></div>
            </div>
            <div className="row">
              <div><label>De onde você sai?</label>
                <select value={ped.origem} onChange={(e) => setPed({ ...ped, origem: e.target.value })}>{LOCAIS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
                <div className="chips">Saídas: {LOCAIS.map((l) => <button key={l} type="button" className={ped.origem === l ? 'chip active' : 'chip'} onClick={() => setPed({ ...ped, origem: l })}>{l}</button>)}</div>
              </div>
              <div><label>Para onde você vai?</label>
                <select value={ped.destino} onChange={(e) => setPed({ ...ped, destino: e.target.value })}>{LOCAIS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
                <button className="btn secondary small" type="button" onClick={() => trocarOrigemDestino('ped')}>⇄ Trocar ida/volta</button>
              </div>
            </div>
            <label>Quando?</label>
            <div className="chips">
              <button type="button" className={ped.tipo === 'agora' ? 'chip active' : 'chip'} onClick={() => setPed({ ...ped, tipo: 'agora' })}>Sair agora</button>
              <button type="button" className={ped.tipo === 'reservada' ? 'chip active' : 'chip'} onClick={() => setPed({ ...ped, tipo: 'reservada' })}>Reservar com antecedência</button>
            </div>
            {ped.tipo === 'reservada' && (
              <div className="row">
                <div><label>Dia</label><input type="date" required value={ped.data} onChange={(e) => setPed({ ...ped, data: e.target.value })} /></div>
                <div><label>Hora</label><input type="time" required value={ped.hora} onChange={(e) => setPed({ ...ped, hora: e.target.value })} /></div>
              </div>
            )}
            <h3>Endereço — rua, número e bairro (campo separado)</h3>
            <div className="row">
              <div><label>Rua</label><input value={ped.rua} onChange={(e) => setPed({ ...ped, rua: e.target.value })} /></div>
              <div><label>Número</label><input value={ped.numero} onChange={(e) => setPed({ ...ped, numero: e.target.value })} /></div>
            </div>
            <label>Bairro</label><input value={ped.bairro} onChange={(e) => setPed({ ...ped, bairro: e.target.value })} />
            <label>Localização</label><input placeholder="Cole a localização ou descreva onde você está" value={ped.localizacao} onChange={(e) => setPed({ ...ped, localizacao: e.target.value })} />
            <label>Ponto de referência</label><input placeholder="Ex.: na casa do fulano, no supermercado tal" value={ped.ponto} onChange={(e) => setPed({ ...ped, ponto: e.target.value })} />
            <label><input type="checkbox" checked={ped.troco} onChange={(e) => setPed({ ...ped, troco: e.target.checked })} /> Vou precisar de troco</label>
            {ped.troco && <div><label>Troco para qual valor? (às vezes é nota alta e o motorista não tem dinheiro ainda)</label><input type="number" min="0" step="0.01" value={ped.trocoValor} onChange={(e) => setPed({ ...ped, trocoValor: e.target.value })} /></div>}
            <button className="btn" type="submit">Pedir corrida</button>
          </form>
        </div>
      )}

      {aba === 'motoristas' && (
        <>
          <div className="card">
            <h2>Cadastrar motorista — o próprio motorista faz</h2>
            <form onSubmit={cadastrarMotorista}>
              <div className="row">
                <div><label>Nome</label><input required value={mot.nome} onChange={(e) => setMot({ ...mot, nome: e.target.value })} /></div>
                <div><label>WhatsApp</label><input required value={mot.whatsapp} onChange={(e) => setMot({ ...mot, whatsapp: e.target.value })} /></div>
              </div>
              <div className="row">
                <div><label>Carro (modelo)</label><input value={mot.modelo_carro} onChange={(e) => setMot({ ...mot, modelo_carro: e.target.value })} /></div>
                <div><label>Placa</label><input value={mot.placa} onChange={(e) => setMot({ ...mot, placa: e.target.value })} /></div>
              </div>
              <label>Lugares do carro (lotação)</label>
              <select value={mot.lugares_total} onChange={(e) => setMot({ ...mot, lugares_total: Number(e.target.value) })}><option value={4}>4 lugares</option><option value={6}>6 lugares</option></select>
              <label>Chave Pix (telefone, CPF, e-mail ou chave aleatória) — cadastra uma vez</label>
              <input value={mot.chave_pix} onChange={(e) => setMot({ ...mot, chave_pix: e.target.value })} />
              <label><input type="checkbox" checked={mot.aceita_dinheiro} onChange={(e) => setMot({ ...mot, aceita_dinheiro: e.target.checked })} /> Aceita dinheiro (espécie)</label>
              <label><input type="checkbox" checked={mot.aceita_cartao} onChange={(e) => setMot({ ...mot, aceita_cartao: e.target.checked })} /> Aceita cartão</label>
              <button className="btn" type="submit">Cadastrar motorista</button>
            </form>
          </div>
          {motoristas.map((m) => (
            <div className="card" key={m.id}>
              <h3>{m.nome} — {m.modelo_carro || 'carro'} • {m.lugares_total} lugares</h3>
              <p>WhatsApp: {m.whatsapp} • Placa: {m.placa || '—'}</p>
              <p><MediaEstrelas notas={notasMotorista(m.id)} nome={m.nome} /></p>
              {editandoId === m.id ? (
                <div>
                  <h3>Corrigir os dados — se errou alguma coisa, arruma aqui</h3>
                  <div className="row">
                    <div><label>Nome</label><input required value={editMot.nome} onChange={(e) => setEditMot({ ...editMot, nome: e.target.value })} /></div>
                    <div><label>WhatsApp</label><input required value={editMot.whatsapp} onChange={(e) => setEditMot({ ...editMot, whatsapp: e.target.value })} /></div>
                  </div>
                  <div className="row">
                    <div><label>Carro (modelo)</label><input value={editMot.modelo_carro} onChange={(e) => setEditMot({ ...editMot, modelo_carro: e.target.value })} /></div>
                    <div><label>Placa</label><input value={editMot.placa} onChange={(e) => setEditMot({ ...editMot, placa: e.target.value })} /></div>
                  </div>
                  <label>Lugares do carro (lotação)</label>
                  <select value={editMot.lugares_total} onChange={(e) => setEditMot({ ...editMot, lugares_total: Number(e.target.value) })}><option value={4}>4 lugares</option><option value={6}>6 lugares</option></select>
                  <label>Chave Pix</label>
                  <input value={editMot.chave_pix} onChange={(e) => setEditMot({ ...editMot, chave_pix: e.target.value })} />
                  <label><input type="checkbox" checked={editMot.aceita_dinheiro} onChange={(e) => setEditMot({ ...editMot, aceita_dinheiro: e.target.checked })} /> Aceita dinheiro (espécie)</label>
                  <label><input type="checkbox" checked={editMot.aceita_cartao} onChange={(e) => setEditMot({ ...editMot, aceita_cartao: e.target.checked })} /> Aceita cartão</label>
                  <button className="btn small" type="button" onClick={() => salvarEditarMotorista(m)}>Salvar correção</button>{' '}
                  <button className="btn secondary small" type="button" onClick={() => setEditandoId(null)}>Cancelar — não mudar nada</button>
                </div>
              ) : (
                <button className="btn secondary small" type="button" onClick={() => comecarEditarMotorista(m)}>Alterar dados — corrigir nome, carro, placa, lugares ou Pix</button>
              )}
              <PixBox m={m} />
              <button className="btn secondary small" type="button" onClick={async () => { await supabase.from('motoristas').update({ ativo: !m.ativo }).eq('id', m.id); carregar() }}>{m.ativo ? 'Ficar indisponível' : 'Ficar disponível'}</button>
              <button className="btn secondary small" type="button" onClick={async () => { const pix = prompt('Nova chave Pix:', m.chave_pix || ''); if (pix !== null) { await supabase.from('motoristas').update({ chave_pix: pix || null }).eq('id', m.id); carregar() } }}>Alterar chave Pix</button>
              <button className="btn secondary small" type="button" onClick={async () => { await supabase.from('motoristas').update({ aceita_dinheiro: !m.aceita_dinheiro }).eq('id', m.id); carregar() }}>Dinheiro: {m.aceita_dinheiro ? 'sim' : 'não'}</button>
              <button className="btn secondary small" type="button" onClick={async () => { await supabase.from('motoristas').update({ aceita_cartao: !m.aceita_cartao }).eq('id', m.id); carregar() }}>Cartão: {m.aceita_cartao ? 'sim' : 'não'}</button>
              {confirmarDescadastro !== m.id ? (
                <button className="btn danger small" type="button" onClick={() => setConfirmarDescadastro(m.id)}>Descadastrar motorista</button>
              ) : (
                <span>
                  <strong>Descadastrar {m.nome} mesmo?</strong>{' '}
                  <button className="btn danger small" type="button" onClick={() => descadastrarMotorista(m)}>Sim, descadastrar</button>{' '}
                  <button className="btn secondary small" type="button" onClick={() => setConfirmarDescadastro(null)}>Voltar — não descadastrar</button>
                </span>
              )}
            </div>
          ))}
          <div className="card">
            <h2>Anunciar saída</h2>
            <form onSubmit={anunciarSaida}>
              <label>Motorista</label>
              <select required value={sai.motorista_id} onChange={(e) => setSai({ ...sai, motorista_id: e.target.value })}><option value="">Escolha…</option>{motoristas.map((m) => <option key={m.id} value={m.id}>{m.nome} — {m.lugares_total} lugares</option>)}</select>
              <div className="row">
                <div><label>Origem</label><select value={sai.origem} onChange={(e) => setSai({ ...sai, origem: e.target.value })}>{LOCAIS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
                  <div className="chips">Saídas: {LOCAIS.map((l) => <button key={l} type="button" className={sai.origem === l ? 'chip active' : 'chip'} onClick={() => setSai({ ...sai, origem: l })}>{l}</button>)}</div></div>
                <div><label>Destino</label><select value={sai.destino} onChange={(e) => setSai({ ...sai, destino: e.target.value })}>{LOCAIS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
                  <button className="btn secondary small" type="button" onClick={() => trocarOrigemDestino('sai')}>⇄ Trocar ida/volta</button></div>
              </div>
              <label>Quando?</label>
              <div className="chips">
                <button type="button" className={sai.tipo === 'agora' ? 'chip active' : 'chip'} onClick={() => setSai({ ...sai, tipo: 'agora' })}>Sair agora</button>
                <button type="button" className={sai.tipo === 'reservada' ? 'chip active' : 'chip'} onClick={() => setSai({ ...sai, tipo: 'reservada' })}>Reservar com antecedência</button>
              </div>
              {sai.tipo === 'reservada' && (
                <div className="row">
                  <div><label>Dia</label><input type="date" required value={sai.data} onChange={(e) => setSai({ ...sai, data: e.target.value })} /></div>
                  <div><label>Hora</label><input type="time" required value={sai.hora} onChange={(e) => setSai({ ...sai, hora: e.target.value })} /></div>
                </div>
              )}
              <label>Valor da passagem (opcional — o motorista pode definir depois)</label>
              <input type="number" min="0" step="0.01" value={sai.valor} onChange={(e) => setSai({ ...sai, valor: e.target.value })} />
              <button className="btn" type="submit">Anunciar saída</button>
            </form>
          </div>
        </>
      )}

      {aba === 'saidas' && (
        <>
          {saidasVisiveis.length === 0 && <p className="muted">Nenhuma saída anunciada ainda.</p>}
          {saidasVisiveis.map((s) => {
            const m = motoristaPorId(s.motorista_id)
            const rs = reservas.filter((r) => r.saida_id === s.id && r.status !== 'cancelada')
            const ocupadas = s.vagas_total - s.vagas_restantes
            return (
              <div className="card" key={s.id}>
                {s.tipo === 'reservada' && <span className="badge reserva">RESERVA</span>}
                {s.status === 'lotada' && <span className="badge lotada">Carro cheio, pode sair</span>}
                {s.status === 'cancelada' && <span className="badge cancelada">Cancelada</span>}
                <h3>{s.origem} → {s.destino} — {m?.nome || 'motorista'}</h3>
                <p>{s.tipo === 'reservada' ? `Saída programada: ${s.data_saida || ''} às ${s.hora_saida || ''}` : 'Sair agora'} • {formatarValor(s.valor_passagem)}</p>
                <div className="bar"><div style={{ width: `${(ocupadas / s.vagas_total) * 100}%` }} /></div>
                <p>{ocupadas} de {s.vagas_total} lugares ocupados • {s.vagas_restantes} vagas restantes</p>
                {s.saindo_em_minutos ? <div className="warn">Motorista está saindo — em {s.saindo_em_minutos} min. Vão aguardar no ponto!</div> : null}
                {m && <PixBox m={m} />}
                {m && <p><MediaEstrelas notas={notasMotorista(m.id)} nome={m.nome} /></p>}
                {s.status === 'aberta' || s.status === 'lotada' ? (
                  <>
                    <h3>Estou saindo — previsão (a cidade é pequena)</h3>
                    <div className="chips">{TEMPOS_SAINDO.map((t) => <button key={t} type="button" className="chip" onClick={() => marcarSaindoSaida(s, t)}>{t} min</button>)}
                      <button type="button" className="chip" onClick={() => marcarSaindoSaida(s, null)}>Desfazer aviso</button></div>
                    <h3>Definir / alterar o valor</h3>
                    <input type="number" min="0" step="0.01" placeholder="Valor por passageiro" onChange={(e) => definirValorSaida(s, e.target.value)} />
                    <h3>Reservar uma vaga nesta saída</h3>
                    <form onSubmit={(e) => { e.preventDefault(); setRes({ ...res, saida_id: s.id }); reservarVaga(e) }}>
                      <div className="row">
                        <div><label>Nome</label><input required value={res.saida_id === s.id ? res.nome : ''} onChange={(e) => setRes({ ...res, saida_id: s.id, nome: e.target.value })} /></div>
                        <div><label>WhatsApp</label><input required value={res.saida_id === s.id ? res.whatsapp : ''} onChange={(e) => setRes({ ...res, saida_id: s.id, whatsapp: e.target.value })} /></div>
                      </div>
                      <div className="row">
                        <div><label>Rua</label><input value={res.saida_id === s.id ? res.rua : ''} onChange={(e) => setRes({ ...res, saida_id: s.id, rua: e.target.value })} /></div>
                        <div><label>Número</label><input value={res.saida_id === s.id ? res.numero : ''} onChange={(e) => setRes({ ...res, saida_id: s.id, numero: e.target.value })} /></div>
                      </div>
                      <label>Bairro</label><input value={res.saida_id === s.id ? res.bairro : ''} onChange={(e) => setRes({ ...res, saida_id: s.id, bairro: e.target.value })} />
                      <label>Localização</label><input value={res.saida_id === s.id ? res.localizacao : ''} onChange={(e) => setRes({ ...res, saida_id: s.id, localizacao: e.target.value })} />
                      <label>Ponto de referência</label><input value={res.saida_id === s.id ? res.ponto : ''} onChange={(e) => setRes({ ...res, saida_id: s.id, ponto: e.target.value })} />
                      <label><input type="checkbox" checked={res.saida_id === s.id ? res.troco : false} onChange={(e) => setRes({ ...res, saida_id: s.id, troco: e.target.checked })} /> Vou precisar de troco</label>
                      {res.troco && res.saida_id === s.id && <div><label>Troco para qual valor?</label><input type="number" min="0" step="0.01" value={res.trocoValor} onChange={(e) => setRes({ ...res, trocoValor: e.target.value })} /></div>}
                      <label>Forma de pagamento</label>
                      <select value={res.forma} onChange={(e) => setRes({ ...res, forma: e.target.value })}><option value="pix">Pix</option><option value="dinheiro">Dinheiro (espécie)</option><option value="cartao">Cartão</option></select>
                      <button className="btn" type="submit">Reservar vaga</button>
                    </form>
                  </>
                ) : null}
                <h3>Passageiros desta saída ({rs.length})</h3>
                {rs.map((r) => (
                  <div key={r.id} style={{ borderTop: '1px solid #eee', paddingTop: 8 }}>
                    <p><strong>{r.nome_passageiro}</strong> • {r.whatsapp_passageiro} • {r.endereco_rua || ''} {r.endereco_numero || ''} {r.endereco_bairro || ''} • {r.localizacao || ''} • Ref.: {r.ponto_referencia || '—'}</p>
                    {r.precisa_troco && <p className="warn">Precisa de troco{r.troco_valor ? ` para R$ ${Number(r.troco_valor).toFixed(2).replace('.', ',')}` : ''}!</p>}
                    <p>Passagem: {r.pago ? '✅ Paga' : '❌ Não paga'} <button className="btn small" type="button" onClick={() => marcarPagoReserva(r, !r.pago)}>{r.pago ? 'Marcar como não paga' : 'Marcar como paga'}</button></p>
                    <button className="btn secondary small" type="button" onClick={() => cancelarMinhaVaga(r)}>Cancelar minha vaga</button>
                    <AvaliarPassageiroBox whatsapp={r.whatsapp_passageiro} pedidoId={null} reservaId={r.id} />
                    <p className="muted"><MediaEstrelas notas={notasPassageiroPorWhatsapp(r.whatsapp_passageiro)} nome={r.nome_passageiro} /></p>
                  </div>
                ))}
                {m && <AvaliarMotoristaBox motoristaId={m.id} pedidoId={null} reservaId={null} />}
                {s.status !== 'cancelada' && s.status !== 'concluida' && (
                  <>
                    <CancelarBox id={'saida-' + s.id} rotulo="Cancelar saída" onConfirm={() => cancelarSaida(s)} />
                    <button className="btn secondary" type="button" onClick={() => concluirSaida(s)}>Concluir saída</button>
                  </>
                )}
              </div>
            )
          })}
        </>
      )}

      {aba === 'pedidos' && (
        <>
          {pedidosVisiveis.length === 0 && <p className="muted">Nenhum pedido ainda. Peça uma corrida na aba Pedir corrida.</p>}
          {pedidosVisiveis.map((p) => {
            const m = motoristaPorId(p.motorista_id)
            return (
              <div className="card" key={p.id}>
                {p.tipo === 'reservada' && <span className="badge reserva">RESERVA</span>}
                {p.status === 'cancelado' && <span className="badge cancelada">Cancelada</span>}
                <h3>{p.nome_passageiro} — {p.origem} → {p.destino}</h3>
                <p>WhatsApp: {p.whatsapp_passageiro} • Status: {p.status}</p>
                {p.tipo === 'reservada' && <p>Reserva: {p.data_reserva || ''} às {p.hora_reserva || ''}</p>}
                <p>Endereço: {p.endereco_rua || ''} {p.endereco_numero || ''} {p.endereco_bairro || ''} • Localização: {p.localizacao || '—'} • Ref.: {p.ponto_referencia || '—'}</p>
                {p.precisa_troco && <p className="warn">Precisa de troco{p.troco_valor ? ` para R$ ${Number(p.troco_valor).toFixed(2).replace('.', ',')}` : ''}!</p>}
                <p>Valor: {formatarValor(p.valor_passagem)} • Passagem: {p.pago ? '✅ Paga' : '❌ Não paga'}</p>
                {p.saindo_em_minutos ? <div className="warn">Motorista está saindo — em {p.saindo_em_minutos} min. Vão aguardar no ponto!</div> : null}
                {m && <><PixBox m={m} /><p><MediaEstrelas notas={notasMotorista(m.id)} nome={m.nome} /></p></>}
                <p><MediaEstrelas notas={notasPassageiroPorWhatsapp(p.whatsapp_passageiro)} nome={p.nome_passageiro} /></p>
                {p.status === 'procurando' && (
                  <div>
                    <h3>Motorista, aceitar esta corrida</h3>
                    <label>Motorista</label>
                    <select value={aceitar[p.id]?.motorista_id || ''} onChange={(e) => setAceitar({ ...aceitar, [p.id]: { motorista_id: e.target.value, valor: aceitar[p.id]?.valor || '' } })}><option value="">Escolha…</option>{motoristas.map((x) => <option key={x.id} value={x.id}>{x.nome} — {x.lugares_total} lugares</option>)}</select>
                    <label>Valor por passageiro (o motorista define na hora)</label>
                    <input type="number" min="0" step="0.01" value={aceitar[p.id]?.valor || ''} onChange={(e) => setAceitar({ ...aceitar, [p.id]: { motorista_id: aceitar[p.id]?.motorista_id || '', valor: e.target.value } })} />
                    <button className="btn" type="button" onClick={() => aceitarPedido(p)}>Aceitar corrida</button>
                  </div>
                )}
                {(p.status === 'aceito' || p.status === 'a_caminho') && (
                  <>
                    <h3>Estou saindo — previsão (a cidade é pequena)</h3>
                    <div className="chips">{TEMPOS_SAINDO.map((t) => <button key={t} type="button" className="chip" onClick={() => marcarSaindoPedido(p, t)}>{t} min</button>)}
                      <button type="button" className="chip" onClick={() => marcarSaindoPedido(p, null)}>Desfazer aviso</button></div>
                    <h3>Definir / alterar o valor</h3>
                    <input type="number" min="0" step="0.01" placeholder="Valor por passageiro" onChange={(e) => definirValorPedido(p, e.target.value)} />
                    <p><button className="btn small" type="button" onClick={() => marcarPagoPedido(p, !p.pago)}>{p.pago ? 'Marcar como não paga' : 'Marcar como paga'}</button></p>
                    {m && <AvaliarMotoristaBox motoristaId={m.id} pedidoId={p.id} reservaId={null} />}
                    <AvaliarPassageiroBox whatsapp={p.whatsapp_passageiro} pedidoId={p.id} reservaId={null} />
                    <button className="btn secondary" type="button" onClick={() => concluirPedido(p)}>Concluir viagem</button>
                  </>
                )}
                {p.status === 'concluido' && m && <AvaliarMotoristaBox motoristaId={m.id} pedidoId={p.id} reservaId={null} />}
                {p.status !== 'cancelado' && p.status !== 'concluido' && <CancelarBox id={'pedido-' + p.id} rotulo="Cancelar viagem" onConfirm={() => cancelarPedido(p)} />}
                {p.status === 'cancelado' && <div className="alert">Viagem cancelada — não vai mais sair</div>}
              </div>
            )
          })}
        </>
      )}
      <footer>VaiCantá — piloto Cantá ↔ Boa Vista • Lotação • Sem Alto Alegre por enquanto • Sem cobrança no piloto, só aprendizado</footer>
    </div>
  )
}
