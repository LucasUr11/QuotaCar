/** Recorta la imagen al centro en cuadrado y la achica (JPEG en base64) para guardarla liviana en Firestore. */
export async function reducirImagen(archivo: File, lado = 256, calidad = 0.82): Promise<string> {
  const bmp = await createImageBitmap(archivo)
  const m = Math.min(bmp.width, bmp.height)
  const canvas = document.createElement('canvas')
  canvas.width = lado
  canvas.height = lado
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas no disponible')
  ctx.drawImage(bmp, (bmp.width - m) / 2, (bmp.height - m) / 2, m, m, 0, 0, lado, lado)
  return canvas.toDataURL('image/jpeg', calidad)
}