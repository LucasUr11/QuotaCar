interface Props {
    nombre: string,
    apellido: string,
    foto: string,
    className?: string,
}

export default function Avatar({ nombre, apellido, foto, className = 'h-10 w-10' }: Props) {
  if (foto) return <img src={foto} alt="" className={`${className} rounded-full object-cover`} />
  const iniciales = `${nombre[0] ?? ''}${apellido[0] ?? ''}`.toUpperCase() || '?'
  return (
    <div className={`${className} flex shrink-0 items-center justify-center rounded-full bg-marca-turquesa text-sm font-bold text-white`}>
      {iniciales}
    </div>
  )
}