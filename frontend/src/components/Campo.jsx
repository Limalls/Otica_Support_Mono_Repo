import { forwardRef, useId } from 'react'

// Campo de formulário com rótulo e mensagem de erro, ligado ao React Hook Form.
const Campo = forwardRef(function Campo(
  { label, erro, dica, adorno, className = '', as: Elemento = 'input', children, ...props },
  ref,
) {
  const id = useId()

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-carbon-black-900">
        {label}
      </label>
      <div className="relative">
        <Elemento
          id={id}
          ref={ref}
          aria-invalid={erro ? 'true' : undefined}
          aria-describedby={erro ? `${id}-erro` : undefined}
          className={`w-full rounded-md border bg-white px-3.5 py-3 text-sm text-carbon-black-950 outline-none transition placeholder:text-carbon-black-400 focus:border-ghost-white-700 focus:ring-2 focus:ring-ghost-white-700/20 ${
            adorno ? 'pr-11' : ''
          } ${erro ? 'border-orange-700' : 'border-carbon-black-300'}`}
          {...props}
        >
          {children}
        </Elemento>
        {adorno}
      </div>
      {dica && !erro && <p className="mt-1.5 text-xs text-carbon-black-600">{dica}</p>}
      {erro && (
        <p id={`${id}-erro`} role="alert" className="mt-1.5 text-xs font-semibold text-orange-800">
          {erro}
        </p>
      )}
    </div>
  )
})

export default Campo
