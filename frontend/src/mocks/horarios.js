// Horários de exemplo, de 30 em 30 minutos, das 9h às 17h30.
export const horarios = Array.from({ length: 18 }, (_, i) => {
  const m = 9 * 60 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})

// Alguns horários ficam ocupados, variando com o dia, só para o protótipo parecer real.
export const horariosOcupados = (data) => {
  const dia = Number(data.slice(8, 10))
  return horarios.filter((_, i) => (i * 7 + dia) % 5 === 0)
}
