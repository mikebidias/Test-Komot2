import L from 'leaflet'

const pinSvg = (fill: string, w: number, h: number) =>
  `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="${fill}" stroke="#1a1a1a" stroke-width="1.5" stroke-linejoin="round" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))"><path d="M12 22s7-6.6 7-11.5A7 7 0 1 0 5 10.5C5 15.4 12 22 12 22Z"/><circle cx="12" cy="10.5" r="2.6" fill="#1a1a1a"/></svg>`

/** Repère jaune (résultat) */
export const pinDefault = L.divIcon({ className: '', html: pinSvg('#ffc300', 32, 40), iconSize: [32, 40], iconAnchor: [16, 40] })
/** Repère orange, plus grand (résultat sélectionné) */
export const pinActive = L.divIcon({ className: '', html: pinSvg('#ff6b2c', 42, 52), iconSize: [42, 52], iconAnchor: [21, 52] })
/** Point bleu : position de l'utilisateur */
export const userDot = L.divIcon({
  className: '',
  html: '<span style="display:block;width:18px;height:18px;border-radius:9999px;background:#4a9eff;border:3px solid #fff;box-shadow:0 0 0 6px rgba(74,158,255,.25)"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})
