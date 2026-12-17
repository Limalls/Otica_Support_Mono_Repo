export const moeda = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// Botões reutilizados nas telas. Todos são "pílula": os blocos de conteúdo ficam
// retos, e só o que se clica é arredondado.
const base =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ambar disabled:cursor-not-allowed disabled:bg-carbon-black-200 disabled:text-carbon-black-500'

export const botaoPrimario = `${base} bg-orange-500 text-carbon-black-950 hover:bg-orange-400`
export const botaoContorno = `${base} border-2 border-carbon-black-950 text-carbon-black-950 hover:bg-carbon-black-950 hover:text-white`
export const botaoSecundario = botaoContorno

// Botões da identidade editorial (Home, topo e rodapé)
export const btnCarvao = `${base} bg-carvao text-osso hover:bg-oliva`
export const btnAmbar = `${base} bg-ambar text-carvao hover:bg-ambar-claro`
export const btnLinha = `${base} border border-carvao/40 text-carvao hover:border-carvao hover:bg-carvao hover:text-osso`
