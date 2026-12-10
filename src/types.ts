export type Motorista = {
  id: string
  nome: string
  whatsapp: string
  chave_pix: string | null
  aceita_dinheiro: boolean
  aceita_cartao: boolean
  modelo_carro: string | null
  placa: string | null
  lugares_total: number
  ativo: boolean
  created_at: string
}

export type Passageiro = {
  id: string
  nome: string
  whatsapp: string
  created_at: string
}

export type Saida = {
  id: string
  motorista_id: string
  origem: string
  destino: string
  tipo: 'agora' | 'reservada'
  data_saida: string | null
  hora_saida: string | null
  vagas_total: number
  vagas_restantes: number
  valor_passagem: number | null
  status: 'aberta' | 'lotada' | 'saiu' | 'cancelada' | 'concluida'
  saindo_em_minutos?: number | null
  created_at: string
}

export type Pedido = {
  id: string
  passageiro_id: string | null
  nome_passageiro: string
  whatsapp_passageiro: string
  origem: string
  destino: string
  tipo: 'agora' | 'reservada'
  data_reserva: string | null
  hora_reserva: string | null
  endereco_rua: string | null
  endereco_numero: string | null
  endereco_bairro: string | null
  localizacao: string | null
  latitude: number | null
  longitude: number | null
  ponto_referencia: string | null
  precisa_troco: boolean
  motorista_id: string | null
  status: 'procurando' | 'aceito' | 'a_caminho' | 'concluido' | 'cancelado'
  valor_passagem?: number | null
  pago?: boolean
  troco_valor?: number | null
  saindo_em_minutos?: number | null
  created_at: string
}

export type Reserva = {
  id: string
  saida_id: string
  passageiro_id: string | null
  nome_passageiro: string
  whatsapp_passageiro: string
  endereco_rua: string | null
  endereco_numero: string | null
  endereco_bairro: string | null
  localizacao: string | null
  latitude: number | null
  longitude: number | null
  ponto_referencia: string | null
  precisa_troco: boolean
  forma_pagamento: 'pix' | 'dinheiro' | 'cartao' | null
  pago: boolean
  status: 'reservada' | 'confirmada' | 'cancelada' | 'concluida'
  troco_valor?: number | null
  created_at: string
}

export type Avaliacao = {
  id: string
  quem_avalia: 'passageiro' | 'motorista'
  motorista_id: string | null
  passageiro_id: string | null
  pedido_id: string | null
  reserva_id: string | null
  nota: number
  comentario: string | null
  created_at: string
}

export const LOCAIS = ['Cantá', 'Cantazinho', 'Taba Lascada', 'Boa Vista'] as const
export const TEMPOS_SAINDO = [1, 2, 3, 4, 5, 10, 15]

export function conceitoDaMedia(media: number | null): string {
  if (media === null) return 'Sem avaliações ainda'
  if (media >= 4.5) return 'Excelente'
  if (media >= 3.5) return 'Muito bom'
  if (media >= 2.5) return 'Bom'
  if (media >= 1.5) return 'Regular'
  return 'Precisa melhorar'
}

export function mediaNotas(notas: number[]): number | null {
  if (!notas.length) return null
  return notas.reduce((a, b) => a + b, 0) / notas.length
}

export function formatarValor(v: number | null | undefined): string {
  if (v === null || v === undefined) return 'Valor a combinar com o motorista'
  return `R$ ${Number(v).toFixed(2).replace('.', ',')}`
}
