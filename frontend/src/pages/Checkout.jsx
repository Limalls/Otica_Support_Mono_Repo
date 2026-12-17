import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { IMaskInput } from 'react-imask'
import { toast } from 'sonner'
import { Check, CircleCheck, Copy, CreditCard, QrCode } from 'lucide-react'
import Campo from '../components/Campo'
import { useCriarPedido, usePagarPedido } from '../hooks/useApi'
import { mensagemDeErro } from '../services/api'
import { useCartStore } from '../store/useCartStore'
import { botaoPrimario, botaoContorno, moeda } from '../lib/formatos'

const so = (v) => v.replace(/\D/g, '')

const schema = z
  .object({
    nome: z.string().trim().min(3, 'Informe seu nome completo'),
    email: z
      .string()
      .min(1, 'Informe seu e-mail')
      .email('Digite um e-mail válido'),
    telefone: z
      .string()
      .refine(
        (v) => v === '' || so(v).length >= 10,
        'Digite o telefone com DDD',
      ),
    metodo: z.enum(['pix', 'cartao']),
    cartaoNumero: z.string().optional(),
    cartaoNome: z.string().optional(),
    cartaoValidade: z.string().optional(),
    cartaoCvv: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.metodo !== 'cartao') return
    const erro = (path, message) =>
      ctx.addIssue({ code: 'custom', path: [path], message })
    if (so(d.cartaoNumero ?? '').length < 13)
      erro('cartaoNumero', 'Digite o número do cartão')
    if (!(d.cartaoNome ?? '').trim())
      erro('cartaoNome', 'Digite o nome impresso no cartão')
    if (so(d.cartaoValidade ?? '').length !== 4)
      erro('cartaoValidade', 'Use MM/AA')
    if (so(d.cartaoCvv ?? '').length < 3) erro('cartaoCvv', 'Digite o CVV')
  })

// Aqui o pagamento é simulado: o navegador nunca envia o número do cartão.
// Em produção, quem gera este "token" é o SDK do gateway de pagamento.
// Para testar a recusa, use o cartão 4000 0000 0000 0002.
const gerarToken = (numero) =>
  so(numero) === '4000000000000002' ? 'tok_recusado' : 'tok_simulado'

const rotuloStatus = {
  pendente: 'Aguardando pagamento',
  pago: 'Pago',
  cancelado: 'Cancelado',
}

// Campo com máscara ligado ao formulário.
function CampoMascara({ control, name, mask, erro, ...props }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Campo
          as={IMaskInput}
          mask={mask}
          value={field.value}
          onAccept={(valor) => field.onChange(valor)}
          onBlur={field.onBlur}
          erro={erro}
          {...props}
        />
      )}
    />
  )
}

export default function Checkout() {
  const items = useCartStore((s) => s.items)
  const limpar = useCartStore((s) => s.clear)
  const total = items.reduce((soma, i) => soma + i.preco * i.quantidade, 0)

  const [pedido, setPedido] = useState(null) // criado, mas ainda sem pagamento aprovado
  const [resultado, setResultado] = useState(null) // { pedido, pagamento }
  const [copiado, setCopiado] = useState(false)
  const criarPedido = useCriarPedido()
  const pagar = usePagarPedido()
  const enviando = criarPedido.isPending || pagar.isPending

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      nome: '',
      email: '',
      telefone: '',
      metodo: 'pix',
      cartaoNumero: '',
      cartaoNome: '',
      cartaoValidade: '',
      cartaoCvv: '',
    },
  })
  const metodo = useWatch({ control, name: 'metodo' })

  if (items.length === 0 && !resultado)
    return <Navigate to="/carrinho" replace />

  const finalizar = async (dados) => {
    try {
      let atual = pedido
      if (!atual) {
        atual = await criarPedido.mutateAsync({
          cliente: {
            nome: dados.nome,
            email: dados.email,
            telefone: dados.telefone || null,
          },
          itens: items,
        })
        setPedido(atual)
      }
      const pagamento = await pagar.mutateAsync({
        pedidoId: atual.id,
        metodo: dados.metodo,
        cartaoToken:
          dados.metodo === 'cartao'
            ? gerarToken(dados.cartaoNumero)
            : undefined,
      })
      if (pagamento.status === 'recusado') {
        toast.error('Cartão recusado. Tente outro cartão ou pague com Pix.')
        return
      }
      setResultado({ pedido: atual, pagamento, total: atual.total })
      limpar()
    } catch (erro) {
      toast.error(mensagemDeErro(erro, 'Não foi possível finalizar o pedido.'))
    }
  }

  const copiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      toast.error(
        'Não foi possível copiar. Selecione o código e copie manualmente.',
      )
    }
  }

  if (resultado) {
    const { pedido: p, pagamento } = resultado
    const pix = pagamento.metodo === 'pix'
    return (
      <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <CircleCheck aria-hidden="true" className="h-12 w-12" />
        <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">
          {pix ? 'Pedido recebido' : 'Pagamento aprovado'}
        </h1>
        <p className="mt-3 text-carbon-black-700">
          {pix
            ? 'Falta só pagar o Pix. Assim que o pagamento for confirmado, separamos seus óculos.'
            : `Enviamos a confirmação para o seu e-mail. Obrigado pela compra!`}
        </p>

        <dl className="mt-6 border-t-2 border-carbon-black-950 text-sm">
          {[
            ['Pedido', `#${p.id}`],
            ['Total', moeda(p.total)],
            [
              'Situação',
              rotuloStatus[pagamento.pedido_status] ?? pagamento.pedido_status,
            ],
          ].map(([k, v]) => (
            <div
              key={k}
              className="flex justify-between gap-4 border-b border-carbon-black-300 py-2.5"
            >
              <dt className="text-carbon-black-600">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        {pix && pagamento.pix_copia_e_cola && (
          <div className="mt-6 bg-pale-slate-100 p-5">
            <p className="text-sm font-semibold">Pix copia e cola</p>
            <p className="mt-2 break-all rounded-md bg-white p-3 font-mono text-xs">
              {pagamento.pix_copia_e_cola}
            </p>
            <button
              type="button"
              onClick={() => copiar(pagamento.pix_copia_e_cola)}
              className={`${botaoContorno} mt-3`}
            >
              {copiado ? (
                <Check aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Copy aria-hidden="true" className="h-4 w-4" />
              )}
              {copiado ? 'Copiado' : 'Copiar código'}
            </button>
            <p className="mt-3 text-xs text-carbon-black-600">
              Este é um ambiente de demonstração: o código é de exemplo e não
              gera cobrança real.
            </p>
          </div>
        )}

        <Link to="/catalogo" className={`${botaoPrimario} mt-8`}>
          Voltar ao catálogo
        </Link>
      </section>
    )
  }

  return (
    <div className="px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
        Finalizar pedido
      </h1>
      <form
        onSubmit={handleSubmit(finalizar)}
        noValidate
        className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]"
      >
        <div className="flex min-w-0 flex-col gap-8">
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 font-display text-xl font-bold">
              Seus dados
            </legend>
            <Campo
              label="Nome completo"
              autoComplete="name"
              erro={errors.nome?.message}
              className="sm:col-span-2"
              {...register('nome')}
            />
            <Campo
              label="E-mail"
              type="email"
              autoComplete="email"
              erro={errors.email?.message}
              {...register('email')}
            />
            <CampoMascara
              control={control}
              name="telefone"
              label="Telefone (opcional)"
              mask="(00) 00000-0000"
              inputMode="tel"
              autoComplete="tel"
              erro={errors.telefone?.message}
            />
          </fieldset>

          <fieldset>
            <legend className="mb-3 font-display text-xl font-bold">
              Pagamento
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['pix', 'Pix', QrCode],
                ['cartao', 'Cartão de crédito', CreditCard],
              ].map(([valor, rotulo, Icone]) => (
                <label
                  key={valor}
                  className={`flex cursor-pointer items-center gap-3 border-2 p-4 font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ambar ${
                    metodo === valor
                      ? 'border-carbon-black-950 bg-pale-slate-100'
                      : 'border-carbon-black-300'
                  }`}
                >
                  <input
                    type="radio"
                    value={valor}
                    className="sr-only"
                    {...register('metodo')}
                  />
                  <Icone aria-hidden="true" className="h-5 w-5" />
                  {rotulo}
                </label>
              ))}
            </div>

            {metodo === 'cartao' && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <CampoMascara
                  control={control}
                  name="cartaoNumero"
                  label="Número do cartão"
                  mask="0000 0000 0000 0000"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  erro={errors.cartaoNumero?.message}
                  className="sm:col-span-2"
                />
                <Campo
                  label="Nome no cartão"
                  autoComplete="cc-name"
                  erro={errors.cartaoNome?.message}
                  className="sm:col-span-2"
                  {...register('cartaoNome')}
                />
                <CampoMascara
                  control={control}
                  name="cartaoValidade"
                  label="Validade"
                  mask="00/00"
                  placeholder="MM/AA"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  erro={errors.cartaoValidade?.message}
                />
                <CampoMascara
                  control={control}
                  name="cartaoCvv"
                  label="CVV"
                  mask="0000"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  erro={errors.cartaoCvv?.message}
                />
                <p className="text-xs text-carbon-black-600 sm:col-span-2">
                  Demonstração: nenhum dado do cartão é enviado nem guardado.
                  Para simular uma recusa, use 4000 0000 0000 0002.
                </p>
              </div>
            )}
          </fieldset>
        </div>

        <aside className="h-fit border border-carbon-black-200 bg-white p-6">
          <h2 className="font-display text-2xl font-extrabold">Seu pedido</h2>
          <ul className="mt-4 divide-y divide-carbon-black-200 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2.5">
                <span>
                  {i.quantidade}× {i.nome}
                </span>
                <span className="font-semibold tabular-nums">
                  {moeda(i.preco * i.quantidade)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-baseline justify-between border-t border-carbon-black-200 pt-3">
            <span className="font-semibold">Total</span>
            <span className="font-display text-3xl font-extrabold tabular-nums">
              {moeda(total)}
            </span>
          </div>
          <button
            type="submit"
            disabled={enviando}
            className={`${botaoPrimario} mt-5 w-full`}
          >
            {enviando
              ? 'Processando…'
              : metodo === 'pix'
                ? 'Gerar Pix'
                : `Pagar ${moeda(total)}`}
          </button>
          <Link to="/carrinho" className={`${botaoContorno} mt-2 w-full`}>
            Voltar ao carrinho
          </Link>
        </aside>
      </form>
    </div>
  )
}
