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

const locationUrl = 'https://www.google.com/maps/place/Novillo+Grill/@-17.4003195,-66.0399457,127m/data=!3m1!1e3!4m9!1m2!2m1!1sAv+Villazon+entre+Padilla+y+Benemeritos+de+la+Patria+Sacaba+Cochabamba!3m5!1s0x93e37b00263631c7:0x5c94dc7590b102c1!8m2!3d-17.4001129!4d-66.0396106!16s%2Fg%2F11ln1b26fz'
const mapEmbedUrl = 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d585.5860599637468!2d-66.0399457!3d-17.4003195!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x93e37b00263631c7%3A0x5c94dc7590b102c1!2sNovillo%20Grill!5e1!3m2!1ses-419!2sbo!4v1796184599637!5m2!1ses-419!2sbo'
const money = (cents: number) => `Bs ${(cents / 100).toFixed(2)}`
const hasUsefulPresentation = (value: string) => Boolean(value.trim()) && !/^(plato|nada|ninguna?|sin presentaci[oó]n)$/i.test(value.trim())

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
          <a className="site-access" href="/?vista=operacion">Acceder <span className="site-access-long">al sistema</span> <span aria-hidden="true">↗</span></a>
          <button className="site-menu-toggle" type="button" aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'} aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
        </div>
      </div>
    </header>

    <main>
      <section className="site-hero" id="inicio" aria-labelledby="site-hero-title">
        <div className="site-container site-hero-grid">
          <div className="site-hero-copy">
            <span className="site-eyebrow"><i /> NOVILLO GRILL · SACABA</span>
            <h1 id="site-hero-title">Parrilla para <em>compartir.</em></h1>
            <p>Cortes a la parrilla, platos y bebidas para disfrutar en la mesa.</p>
            <div className="site-hero-actions"><a className="site-button" href="#menu">Ver menú <span aria-hidden="true">↗</span></a><a className="site-button-outline" href="#ubicacion">Cómo llegar <span aria-hidden="true">↗</span></a></div>
          </div>
          <div className="site-hero-visual" aria-label="Identidad del restaurante Novillo Grill"><div className="site-hero-glow" /><span className="site-hero-orbit" aria-hidden="true" /><BrandLogo className="site-hero-logo" /></div>
        </div>
      </section>

      <section className="site-intro" id="nosotros" aria-labelledby="site-intro-title">
        <div className="site-container site-intro-grid"><h2 id="site-intro-title">Sobre <em>Novillo.</em></h2><p>Una parrilla en Sacaba para reunirse y compartir buenos cortes.</p></div>
      </section>

      <section className="site-menu-section" id="menu" aria-labelledby="site-menu-title"><div className="site-container"><div className="site-section-heading"><div><span className="site-section-label">LA CARTA</span><h2 id="site-menu-title">Menú</h2></div><span className="site-menu-number">Precios en Bs</span></div>
        {menuState === 'loading' && <p className="site-menu-message" role="status">Cargando menú…</p>}
        {menuState === 'error' && <p className="site-menu-message" role="alert">El menú no está disponible en este momento.</p>}
        {menuState === 'ready' && <><div className="site-menu-categories" role="group" aria-label="Categorías del menú">{categories.map((name) => <button key={name} type="button" className={name === category ? 'active' : ''} aria-pressed={name === category} onClick={() => setCategory(name)}>{name}</button>)}</div><div className="site-menu-list">{shownProducts.map((product) => <article className="site-menu-item" key={product.id}><div className="site-menu-thumb">{product.image_url ? <img src={product.image_url} alt="" loading="lazy" /> : <span aria-hidden="true">NG</span>}</div><div className="site-menu-item-copy"><h3>{product.name}</h3>{hasUsefulPresentation(product.presentation) && <p>{product.presentation}</p>}</div><strong>{money(product.price_cents)}</strong></article>)}{shownProducts.length === 0 && <p className="site-menu-empty">Próximamente en esta categoría.</p>}</div></>}
        <p className="site-menu-footnote">Los cortes incluyen un entremés y buffet de guarniciones y ensaladas.</p>
      </div></section>

      <section className="site-visit" id="ubicacion" aria-labelledby="site-visit-title"><div className="site-container site-visit-grid"><div><span className="site-section-label">ENCUÉNTRANOS</span><h2 id="site-visit-title">Ubicación</h2><p>Av. Villazón, entre Padilla y Beneméritos de la Patria<br />Sacaba, Cochabamba</p><a className="site-button" href={locationUrl} target="_blank" rel="noopener noreferrer">Abrir en Google Maps <span aria-hidden="true">↗</span></a></div><div className="site-map"><iframe src={mapEmbedUrl} title="Ubicación de Novillo Grill en Google Maps" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div></div></section>
    </main>

    <footer className="site-footer"><div className="site-container site-footer-inner"><div className="site-footer-brand"><BrandLogo /><span>NOVILLO GRILL<small>Sacaba, Cochabamba</small></span></div><small>© {new Date().getFullYear()} Novillo Grill</small></div></footer>
  </div>
}
