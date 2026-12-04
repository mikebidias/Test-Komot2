/** Photos placeholder (picsum.photos). Pour passer aux vraies photos : remplacer le
 * contenu de cette fonction par l'URL réelle de chaque photo (CDN / Cloudflare R2). */
export function photoUrl(seed: string, w = 800, h = 600, dataSaver = false) {
  const f = dataSaver ? 0.5 : 1
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${Math.round(w * f)}/${Math.round(h * f)}`
}

/** Réduit une photo choisie par l'utilisateur en miniature (data URL JPEG) pour la stocker localement. */
export function fileToThumbDataUrl(file: File, maxSize = 480, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('image'))
    }
    img.src = url
  })
}
