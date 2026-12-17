import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, X } from 'lucide-react'
import {
  criarProduto,
  editarProduto,
  listarProdutos,
  mensagemDeErro,
} from '../lib/api'
import {
  btnAmbar,
  btnLinha,
  btnPerigo,
  btnPrimario,
  campo,
  moeda,
} from '../lib/formatos'
import { Carregando, Erro, Vazio } from '../components/Estados'
import Paginacao from '../components/Paginacao'

const LIMITE = 15
const FORMAS = ['aviador', 'redondo', 'quadrado', 'gatinho', 'esportivo']
const VAZIO = {
  nome: '',
  categoria: '',
  descricao: '',
  preco: '',
  estoque: '0',
  forma: '',
  cor_armacao: '#121111',
  cor_lente: '#3b3b3b',
  material: '',
  tipo_lente: '',
  largura_lente: '',
  largura_ponte: '',
  comprimento_haste: '',
  ativo: true,
}

const doProduto = (p) => ({
  ...VAZIO,
  ...Object.fromEntries(
    Object.entries(p).map(([k, v]) => [k, v ?? VAZIO[k] ?? '']),
  ),
  preco: String(p.preco),
  estoque: String(p.estoque),
  largura_lente: p.largura_lente ?? '',
  largura_ponte: p.largura_ponte ?? '',
  comprimento_haste: p.comprimento_haste ?? '',
})

const texto = (v) => (v.trim() === '' ? null : v.trim())
const numero = (v) => (v === '' ? null : Number(v))

function paraEnvio(f) {
  return {
    nome: f.nome.trim(),
    categoria: texto(f.categoria),
    descricao: texto(f.descricao),
    preco: Number(f.preco.replace(',', '.')),
    estoque: Number(f.estoque),
    forma: f.forma || null,
    cor_armacao: f.cor_armacao,
    cor_lente: f.cor_lente,
    material: texto(f.material),
    tipo_lente: texto(f.tipo_lente),
    largura_lente: numero(f.largura_lente),
    largura_ponte: numero(f.largura_ponte),
    comprimento_haste: numero(f.comprimento_haste),
  }
}

function Campo({ id, label, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold">
        {label}
      </label>
      {children}
    </div>
  )
}

function Formulario({ produto, aoFechar }) {
  const cache = useQueryClient()
  const [f, setF] = useState(produto ? doProduto(produto) : VAZIO)
  const set = (k) => (e) => setF((a) => ({ ...a, [k]: e.target.value }))
  const salvar = useMutation({
    mutationFn: () => {
      const dados = paraEnvio(f)
      return produto
        ? editarProduto(produto.id, { ...dados, ativo: f.ativo })
        : criarProduto(dados)
    },
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['produtos'] })
      toast.success(produto ? 'Produto atualizado' : 'Produto cadastrado')
      aoFechar()
    },
    onError: (e) => toast.error(mensagemDeErro(e)),
  })
  const input = (id, props = {}) => (
    <input
      id={id}
      value={f[id]}
      onChange={set(id)}
      className={campo}
      {...props}
    />
  )

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        salvar.mutate()
      }}
      className="rounded-lg bg-osso p-5"
      aria-label={produto ? 'Editar produto' : 'Novo produto'}
    >
      <div className="flex items-start justify-between">
        <h2 className="font-display text-2xl font-semibold">
          {produto ? `Editar ${produto.nome}` : 'Novo produto'}
        </h2>
        <button
          type="button"
          onClick={aoFechar}
          aria-label="Fechar formulário"
          className="rounded p-1 hover:bg-carvao/10"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Campo id="nome" label="Nome" className="sm:col-span-2">
          {input('nome', { required: true, minLength: 2 })}
        </Campo>
        <Campo id="preco" label="Preço (R$)">
          {input('preco', {
            required: true,
            inputMode: 'decimal',
            placeholder: '199,90',
          })}
        </Campo>
        <Campo id="estoque" label="Estoque">
          {input('estoque', { required: true, type: 'number', min: 0 })}
        </Campo>
        <Campo id="categoria" label="Categoria">
          {input('categoria')}
        </Campo>
        <Campo id="forma" label="Forma">
          <select
            id="forma"
            value={f.forma}
            onChange={set('forma')}
            className={campo}
          >
            <option value="">Não informada</option>
            {FORMAS.map((x) => (
              <option key={x} value={x}>
                {x[0].toUpperCase() + x.slice(1)}
              </option>
            ))}
          </select>
        </Campo>
        <Campo id="descricao" label="Descrição" className="sm:col-span-2">
          <textarea
            id="descricao"
            rows={3}
            value={f.descricao}
            onChange={set('descricao')}
            className={campo}
          />
        </Campo>
        <Campo id="cor_armacao" label="Cor da armação">
          {input('cor_armacao', {
            type: 'color',
            className:
              'h-10 w-full rounded-md border border-carvao/25 bg-white p-1',
          })}
        </Campo>
        <Campo id="cor_lente" label="Cor da lente">
          {input('cor_lente', {
            type: 'color',
            className:
              'h-10 w-full rounded-md border border-carvao/25 bg-white p-1',
          })}
        </Campo>
        <Campo id="material" label="Material">
          {input('material')}
        </Campo>
        <Campo id="tipo_lente" label="Tipo de lente">
          {input('tipo_lente')}
        </Campo>
        <Campo id="largura_lente" label="Largura da lente (mm)">
          {input('largura_lente', { type: 'number', min: 1, max: 300 })}
        </Campo>
        <Campo id="largura_ponte" label="Ponte (mm)">
          {input('largura_ponte', { type: 'number', min: 1, max: 300 })}
        </Campo>
        <Campo id="comprimento_haste" label="Haste (mm)">
          {input('comprimento_haste', { type: 'number', min: 1, max: 300 })}
        </Campo>
        {produto && (
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={f.ativo}
              onChange={(e) => setF((a) => ({ ...a, ativo: e.target.checked }))}
            />
            Aparece na loja
          </label>
        )}
      </div>
      <div className="mt-5 flex gap-2">
        <button
          type="submit"
          disabled={salvar.isPending}
          className={btnPrimario}
        >
          {salvar.isPending ? 'Salvando…' : 'Salvar'}
        </button>
        <button type="button" onClick={aoFechar} className={btnLinha}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

export default function Produtos() {
  const cache = useQueryClient()
  const [pagina, setPagina] = useState(1)
  const [busca, setBusca] = useState('')
  const [editando, setEditando] = useState(null) // null | 'novo' | produto
  const params = { pagina, limite: LIMITE, busca }
  const q = useQuery({
    queryKey: ['produtos', params],
    queryFn: () => listarProdutos(params),
    placeholderData: (a) => a,
  })
  const alternar = useMutation({
    // A API exige o produto completo no PUT, então reenviamos os dados atuais.
    mutationFn: (p) => editarProduto(p.id, { ...paraEnvio(doProduto(p)), ativo: !p.ativo }),
    onSuccess: (p) => {
      cache.invalidateQueries({ queryKey: ['produtos'] })
      toast.success(
        p.ativo ? `${p.nome} voltou para a loja` : `${p.nome} saiu da loja`,
      )
    },
    onError: (e) => toast.error(mensagemDeErro(e)),
  })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">Produtos</h1>
        <button
          type="button"
          className={btnAmbar}
          onClick={() => setEditando('novo')}
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Novo produto
        </button>
      </div>
      <div className="mt-5">
        <label htmlFor="busca" className="block text-xs font-semibold">
          Buscar pelo nome
        </label>
        <input
          id="busca"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value)
            setPagina(1)
          }}
          className={`${campo} mt-1 max-w-xs`}
        />
      </div>

      <div
        className={`mt-6 grid gap-6 ${editando ? 'xl:grid-cols-[1fr_28rem]' : ''}`}
      >
        <div className="min-w-0">
          {q.isPending ? (
            <Carregando />
          ) : q.isError ? (
            <Erro aoTentar={q.refetch} />
          ) : q.data.itens.length === 0 ? (
            <Vazio texto="Nenhum produto encontrado." />
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg bg-osso">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-carvao/20 text-xs text-carvao-suave">
                    <tr>
                      <th className="p-3">Produto</th>
                      <th className="p-3 text-right">Preço</th>
                      <th className="p-3 text-right">Estoque</th>
                      <th className="p-3">Na loja</th>
                      <th className="p-3">
                        <span className="sr-only">Ações</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.itens.map((p) => (
                      <tr
                        key={p.id}
                        className={`border-b border-carvao/10 last:border-0 ${p.ativo ? '' : 'text-carvao-suave'}`}
                      >
                        <td className="p-3 font-semibold">
                          {p.nome}
                          <span className="block text-xs font-normal text-carvao-suave">
                            {p.categoria}
                          </span>
                        </td>
                        <td className="p-3 text-right tabular-nums">
                          {moeda(p.preco)}
                        </td>
                        <td
                          className={`p-3 text-right tabular-nums ${p.estoque === 0 ? 'font-semibold text-perigo' : ''}`}
                        >
                          {p.estoque === 0 ? 'Esgotado' : p.estoque}
                        </td>
                        <td className="p-3">{p.ativo ? 'Sim' : 'Não'}</td>
                        <td className="p-3">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              className={`${btnLinha} !px-3 !py-1.5 !text-xs`}
                              onClick={() => setEditando(p)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              disabled={alternar.isPending}
                              className={`${p.ativo ? btnPerigo : btnLinha} !px-3 !py-1.5 !text-xs`}
                              onClick={() => alternar.mutate(p)}
                            >
                              {p.ativo ? 'Tirar da loja' : 'Voltar à loja'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Paginacao
                pagina={pagina}
                limite={LIMITE}
                total={q.data.total}
                aoMudar={setPagina}
              />
            </>
          )}
        </div>
        {editando && (
          <Formulario
            key={editando === 'novo' ? 'novo' : editando.id}
            produto={editando === 'novo' ? null : editando}
            aoFechar={() => setEditando(null)}
          />
        )}
      </div>
    </>
  )
}
