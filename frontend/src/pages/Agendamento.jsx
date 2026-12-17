import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DayPicker } from 'react-day-picker'
import { addDays, format, startOfDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { IMaskInput } from 'react-imask'
import { toast } from 'sonner'
import { CircleCheck } from 'lucide-react'
import Campo from '../components/Campo'
import { Erro } from '../components/Estados'
import { useCriarAgendamento, useHorarios } from '../hooks/useApi'
import { mensagemDeErro } from '../services/api'
import { botaoPrimario, botaoContorno } from '../lib/formatos'

const schema = z.object({
  nome: z.string().trim().min(3, 'Informe seu nome completo'),
  telefone: z
    .string()
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Digite o telefone com DDD'),
  email: z.string().min(1, 'Informe seu e-mail').email('Digite um e-mail válido'),
  observacao: z.string().max(300, 'Use no máximo 300 caracteres'),
})

const dataLonga = (data) => {
  const texto = format(data, "EEEE, d 'de' MMMM", { locale: ptBR })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export default function Agendamento() {
  const [hoje] = useState(() => startOfDay(new Date()))
  const [data, setData] = useState(() => {
    const amanha = addDays(startOfDay(new Date()), 1)
    return amanha.getDay() === 0 ? addDays(amanha, 1) : amanha
  })
  const [horario, setHorario] = useState('')
  const [erroHorario, setErroHorario] = useState('')
  const [agendado, setAgendado] = useState(null)

  const iso = format(data, 'yyyy-MM-dd')
  const horarios = useHorarios(iso)
  const criar = useCriarAgendamento()

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nome: '', telefone: '', email: '', observacao: '' },
  })

  const escolherDia = (novo) => {
    if (!novo) return
    setData(novo)
    setHorario('')
  }

  const confirmar = (dados) => {
    if (!horario) {
      setErroHorario('Escolha um horário para a consulta.')
      return
    }
    criar.mutate(
      { ...dados, data: iso, horario },
      {
        onSuccess: () => {
          setAgendado({ ...dados, data, horario })
          toast.success('Consulta marcada')
        },
        onError: (erro) => {
          toast.error(mensagemDeErro(erro, 'Não foi possível marcar. Tente de novo.'))
          horarios.refetch()
          setHorario('')
        },
      },
    )
  }

  if (agendado) {
    return (
      <section className="grid md:grid-cols-2">
        <div className="flex flex-col items-start justify-center gap-4 px-4 py-16 sm:px-6 lg:px-8">
          <CircleCheck aria-hidden="true" className="h-12 w-12" />
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Consulta marcada</h1>
          <dl className="w-full max-w-md border-t-2 border-carbon-black-950 text-sm">
            {[
              ['Nome', agendado.nome],
              ['Dia', dataLonga(agendado.data)],
              ['Horário', agendado.horario],
              ['Contato', `${agendado.telefone} · ${agendado.email}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-carbon-black-300 py-2.5">
                <dt className="text-carbon-black-600">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className={botaoPrimario}
              onClick={() => {
                setAgendado(null)
                setHorario('')
                reset()
              }}
            >
              Marcar outra
            </button>
            <Link to="/catalogo" className={botaoContorno}>
              Ver óculos
            </Link>
          </div>
        </div>
        <div className="hidden bg-pale-slate-100 p-12 md:block" aria-hidden="true">
          <p className="font-display text-[9rem] font-extrabold leading-none tracking-[0.2em]">OK</p>
        </div>
      </section>
    )
  }

  return (
    <div className="grid lg:grid-cols-[1fr_1.4fr]">
      <header className="border-b border-carbon-black-200 bg-pale-slate-100 px-4 lg:border-b-0 py-10 sm:px-6 lg:px-8 lg:py-16">
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
          Agendar exame de vista
        </h1>
        <p className="mt-4 max-w-sm text-lg">
          Escolha o dia e o horário e deixe seus dados. Cada consulta dura cerca de 30 minutos.
          Atendemos de segunda a sábado.
        </p>
      </header>

      <form
        onSubmit={handleSubmit(confirmar)}
        noValidate
        className="flex min-w-0 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8"
      >
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Dia da consulta</legend>
          <div className="w-fit max-w-full overflow-x-auto bg-white p-2">
            <DayPicker
              mode="single"
              locale={ptBR}
              selected={data}
              onSelect={escolherDia}
              disabled={[{ before: hoje }, { dayOfWeek: [0] }]}
              startMonth={hoje}
              required
            />
          </div>
          <p className="mt-2 text-sm font-semibold" aria-live="polite">
            {dataLonga(data)}
          </p>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Horário</legend>
          {horarios.isPending ? (
            <div role="status" aria-label="Carregando horários" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="h-10 animate-pulse rounded-full bg-pale-slate-200" />
              ))}
            </div>
          ) : horarios.isError ? (
            <Erro titulo="Não foi possível carregar os horários" aoTentar={horarios.refetch} />
          ) : horarios.data.livres.length === 0 ? (
            <p className="bg-pale-slate-200 p-4 text-sm">Esse dia está lotado. Escolha outra data no calendário.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {horarios.data.todos.map((h) => {
                const ocupado = !horarios.data.livres.includes(h)
                const escolhido = h === horario
                return (
                  <button
                    key={h}
                    type="button"
                    disabled={ocupado}
                    aria-pressed={escolhido}
                    onClick={() => {
                      setHorario(h)
                      setErroHorario('')
                    }}
                    className={`rounded-full border-2 py-2 text-sm font-semibold tabular-nums transition-colors ${
                      ocupado
                        ? 'cursor-not-allowed border-carbon-black-200 text-carbon-black-400 line-through'
                        : escolhido
                          ? 'border-carbon-black-950 bg-carbon-black-950 text-white'
                          : 'border-carbon-black-950 hover:bg-orange-400'
                    }`}
                  >
                    {h}
                  </button>
                )
              })}
            </div>
          )}
          {erroHorario && (
            <p role="alert" className="mt-2 text-xs font-semibold text-orange-800">
              {erroHorario}
            </p>
          )}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Nome completo" autoComplete="name" erro={errors.nome?.message} {...register('nome')} />
          <Controller
            name="telefone"
            control={control}
            render={({ field }) => (
              <Campo
                as={IMaskInput}
                mask="(00) 00000-0000"
                label="Telefone com DDD"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(84) 99999-0000"
                value={field.value}
                onAccept={(valor) => field.onChange(valor)}
                onBlur={field.onBlur}
                erro={errors.telefone?.message}
              />
            )}
          />
          <Campo className="sm:col-span-2" label="E-mail" type="email" autoComplete="email" erro={errors.email?.message} {...register('email')} />
          <Campo className="sm:col-span-2" as="textarea" rows={3} label="Observação (opcional)" dica="Conte se usa óculos ou lentes hoje." erro={errors.observacao?.message} {...register('observacao')} />
        </div>

        <button type="submit" disabled={criar.isPending} className={`${botaoPrimario} self-start`}>
          {criar.isPending ? 'Marcando...' : 'Confirmar consulta'}
        </button>
      </form>
    </div>
  )
}
