import { useEffect, useState } from 'react'
import { categoriesWithProducts } from './menuCategories'
import { BrandLogo } from './BrandLogo'
import './website.css'

type Product = {
  id: string
  category: string
  name: string
  presentation: string
  price_cents: number
  image_url: string | null
}
type MenuCard = { id: string; name: string; image_url: string | null; variants: Product[] }

const locationUrl = 'https://www.google.com/maps/place/Novillo+Grill/@-17.4003195,-66.0399457,127m/data=!3m1!1e3!4m9!1m2!2m1!1sAv+Villazon+entre+Padilla+y+Benemeritos+de+la+Patria+Sacaba+Cochabamba!3m5!1s0x93e37b00263631c7:0x5c94dc7590b102c1!8m2!3d-17.4001129!4d-66.0396106!16s%2Fg%2F11ln1b26fz'
const mapEmbedUrl = 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d585.5860599637468!2d-66.0399457!3d-17.4003195!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x93e37b00263631c7%3A0x5c94dc7590b102c1!2sNovillo%20Grill!5e1!3m2!1ses-419!2sbo!4v1796184599637!5m2!1ses-419!2sbo'
const money = (cents: number) => `Bs ${(cents / 100).toFixed(2)}`
const hasUsefulPresentation = (value: string) => Boolean(value.trim()) && !/^(plato|nada|ninguna?|sin presentaci[oó]n|por confirmar)$/i.test(value.trim())
function menuCards(products: Product[]): MenuCard[] {
  const byName = new Map<string, Product[]>()
  for (const product of products) {
    const key = `${product.category}\u0000${product.name.toLocaleLowerCase('es').trim()}`
    byName.set(key, [...(byName.get(key) ?? []), product])
  }
  return [...byName.values()].flatMap((group) => {
    const presentations = group.map((product) => product.presentation.toLocaleLowerCase('es').trim())
    const canCombine = group.length > 1 && group.every((product) => hasUsefulPresentation(product.presentation)) && new Set(presentations).size === group.length
    if (!canCombine) return group.map((product) => ({ id: product.id, name: product.name, image_url: product.image_url, variants: [product] }))
    return [{ id: group[0].id, name: group[0].name, image_url: group.find((product) => product.image_url)?.image_url ?? null, variants: group }]
  })
}
const ActionArrow = () => <span className="site-action-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19 19 5M8 5h11v11" /></svg></span>

export function Website() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [menuState, setMenuState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [category, setCategory] = useState('Carnes')

  useEffect(() => {
    document.title = 'Novillo Grill · Parrilla en Sacaba'
    const controller = new AbortController()
    fetch('/api/menu', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('No se pudo cargar el menú')
        return response.json() as Promise<{ products: Product[] }>
      })
      .then(({ products: list }) => {
        setProducts(list)
        if (!list.some((product) => product.category === 'Carnes')) setCategory(list[0]?.category || 'Todos')
        setMenuState('ready')
      })
      .catch(() => { if (!controller.signal.aborted) setMenuState('error') })
    return () => controller.abort()
  }, [])

  const categories = categoriesWithProducts(products)
  const shownProducts = products.filter((product) => product.category === category)
  const shownCards = menuCards(shownProducts)
  const closeNav = () => setMenuOpen(false)

  return <div className="site">
    <header className="site-header">
      <div className="site-container site-header-inner">
        <a className="site-brand" href="#inicio" onClick={closeNav} aria-label="Novillo Grill, ir al inicio"><BrandLogo /><span>NOVILLO GRILL<small>PARRILLA · SACABA</small></span></a>
        <nav id="site-navigation" className={`site-nav ${menuOpen ? 'site-nav-open' : ''}`} aria-label="Navegación principal">
          <a href="#menu" onClick={closeNav}>Menú</a>
          <a href="#nosotros" onClick={closeNav}>Nosotros</a>
          <a href="#ubicacion" onClick={closeNav}>Ubicación</a>
        </nav>
        <div className="site-header-actions">
          <a className="site-access" href="/?vista=operacion"><span>Acceder</span><ActionArrow /></a>
          <button className="site-menu-toggle" type="button" aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'} aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
        </div>
      </div>
    </header>

    <main>
      <section className="site-hero" id="inicio" aria-labelledby="site-hero-title">
        <div className="site-container site-hero-grid">
          <div className="site-hero-copy">
            <h1 id="site-hero-title">El sabor de la <em>parrilla.</em></h1>
            <p>Cortes a la parrilla para disfrutar y compartir en Sacaba.</p>
            <div className="site-hero-actions"><a className="site-button" href="#menu"><span>Ver menú</span><ActionArrow /></a><a className="site-button-outline" href="#ubicacion"><span>Cómo llegar</span><ActionArrow /></a></div>
          </div>
        </div>
      </section>

      <section className="site-intro" id="nosotros" aria-labelledby="site-intro-title">
        <div className="site-container site-intro-grid"><h2 id="site-intro-title">Sobre <em>Novillo.</em></h2><p>Una parrilla en Sacaba para reunirse y compartir buenos cortes.</p></div>
      </section>

      <section className="site-menu-section" id="menu" aria-labelledby="site-menu-title"><div className="site-container"><div className="site-section-heading"><div><span className="site-section-label">LA CARTA</span><h2 id="site-menu-title">Menú</h2></div><span className="site-menu-number">Precios en Bs</span></div>
        {menuState === 'loading' && <p className="site-menu-message" role="status">Cargando menú…</p>}
        {menuState === 'error' && <p className="site-menu-message" role="alert">El menú no está disponible en este momento.</p>}
        {menuState === 'ready' && <><div className="site-menu-categories" role="group" aria-label="Categorías del menú">{categories.map((name) => <button key={name} type="button" className={name === category ? 'active' : ''} aria-pressed={name === category} onClick={() => setCategory(name)}>{name}</button>)}</div><div className="site-menu-list">{shownCards.map((card) => <article className={`site-menu-item${card.variants.length > 1 ? ' site-menu-item--variants' : ''}`} key={card.id}><div className="site-menu-thumb">{card.image_url ? <img src={card.image_url} alt="" loading="lazy" /> : <span aria-hidden="true">NG</span>}</div><div className="site-menu-item-copy"><h3>{card.name}</h3>{card.variants.length === 1 && hasUsefulPresentation(card.variants[0].presentation) && <p>{card.variants[0].presentation}</p>}</div>{card.variants.length > 1 ? <div className="site-menu-price-list">{card.variants.map((variant) => <div key={variant.id}><span>{variant.presentation}</span><strong>{money(variant.price_cents)}</strong></div>)}</div> : <strong>{money(card.variants[0].price_cents)}</strong>}</article>)}{shownCards.length === 0 && <p className="site-menu-empty">Próximamente en esta categoría.</p>}</div></>}
        {category === 'Carnes' && <p className="site-menu-footnote">Los cortes incluyen un entremés y buffet de guarniciones y ensaladas.</p>}
      </div></section>

      <section className="site-visit" id="ubicacion" aria-labelledby="site-visit-title"><div className="site-container site-visit-grid"><div><span className="site-section-label">ENCUÉNTRANOS</span><h2 id="site-visit-title">Ubicación</h2><p>Av. Villazón, entre Padilla y Beneméritos de la Patria<br />Sacaba, Cochabamba</p><a className="site-button" href={locationUrl} target="_blank" rel="noopener noreferrer"><span>Abrir en Google Maps</span><ActionArrow /></a></div><div className="site-map"><iframe src={mapEmbedUrl} title="Ubicación de Novillo Grill en Google Maps" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div></div></section>
    </main>

    <footer className="site-footer"><div className="site-container site-footer-inner"><div className="site-footer-brand"><BrandLogo /><span>NOVILLO GRILL<small>Sacaba, Cochabamba</small></span></div><small>© {new Date().getFullYear()} Novillo Grill</small></div></footer>
  </div>
}
