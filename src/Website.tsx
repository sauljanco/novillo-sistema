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

const locationUrl = 'https://www.google.com/maps/search/?api=1&query=Av+Villazon+entre+Padilla+y+Benemeritos+de+la+Patria+Sacaba+Cochabamba'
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
          <a href="#inicio" onClick={closeNav}>Inicio</a>
          <a href="#nosotros" onClick={closeNav}>Quiénes somos</a>
          <a href="#menu" onClick={closeNav}>Menú</a>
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
            <span className="site-eyebrow"><i /> EL SABOR DE REUNIRNOS</span>
            <h1 id="site-hero-title">Donde el fuego <em>reúne.</em></h1>
            <p>Cortes a la parrilla, una mesa para compartir y el sabor que siempre invita a volver.</p>
            <div className="site-hero-actions"><a className="site-button" href="#menu">Ver el menú <span aria-hidden="true">↗</span></a><a className="site-button-outline" href="#ubicacion">Visítanos <span aria-hidden="true">↗</span></a></div>
            <div className="site-hero-note"><span className="site-note-line" /> SACABA · COCHABAMBA</div>
          </div>
          <div className="site-hero-visual" aria-label="Identidad del restaurante Novillo Grill"><div className="site-hero-glow" /><span className="site-hero-orbit" aria-hidden="true" /><BrandLogo className="site-hero-logo" /><div className="site-hero-visual-footer"><span>ESPECIALIDAD EN CARNES A LA PARRILLA</span></div></div>
        </div>
      </section>

      <section className="site-intro" id="nosotros" aria-labelledby="site-intro-title">
        <div className="site-container site-intro-grid"><div><span className="site-section-label">NUESTRA ESENCIA</span><h2 id="site-intro-title">Una mesa para <em>volver.</em></h2></div><div className="site-intro-copy"><p>En Novillo Grill celebramos el encuentro alrededor de la parrilla. Servimos cortes, aves y platos para compartir, acompañados de bebidas y sabores que hacen de cada visita un buen momento.</p><a href="#menu">Descubre nuestra carta <span aria-hidden="true">↗</span></a></div></div>
      </section>

      <section className="site-menu-section" id="menu" aria-labelledby="site-menu-title"><div className="site-container"><div className="site-section-heading"><div><span className="site-section-label">LA CARTA</span><h2 id="site-menu-title">Hecho para disfrutar.</h2><p>Platos y bebidas disponibles · Precios en bolivianos.</p></div><span className="site-menu-number">NOVILLO GRILL / MENÚ</span></div>
        {menuState === 'loading' && <p className="site-menu-message" role="status">Cargando menú…</p>}
        {menuState === 'error' && <p className="site-menu-message" role="alert">El menú no está disponible en este momento.</p>}
        {menuState === 'ready' && <><div className="site-menu-categories" role="group" aria-label="Categorías del menú">{categories.map((name) => <button key={name} type="button" className={name === category ? 'active' : ''} aria-pressed={name === category} onClick={() => setCategory(name)}>{name}</button>)}</div><div className="site-menu-list">{shownProducts.map((product) => <article className="site-menu-item" key={product.id}><div className="site-menu-thumb">{product.image_url ? <img src={product.image_url} alt="" loading="lazy" /> : <span aria-hidden="true">NG</span>}</div><div className="site-menu-item-copy"><h3>{product.name}</h3>{hasUsefulPresentation(product.presentation) && <p>{product.presentation}</p>}</div><strong>{money(product.price_cents)}</strong></article>)}{shownProducts.length === 0 && <p className="site-menu-empty">Próximamente en esta categoría.</p>}</div></>}
        <p className="site-menu-footnote">Los cortes incluyen un entremés y buffet de guarniciones y ensaladas.</p>
      </div></section>

      <section className="site-visit" id="ubicacion" aria-labelledby="site-visit-title"><div className="site-container site-visit-grid"><div><span className="site-section-label">VISÍTANOS</span><h2 id="site-visit-title">Tu lugar en <em>la mesa.</em></h2><p>Av. Villazón, entre Padilla y Beneméritos de la Patria<br />Sacaba, Cochabamba</p><a className="site-button" href={locationUrl} target="_blank" rel="noreferrer">Cómo llegar <span aria-hidden="true">↗</span></a></div><div className="site-visit-art" aria-hidden="true"><span>SACABA · COCHABAMBA</span><strong>Nos vemos<br />en Novillo.</strong><i /></div></div></section>
    </main>

    <footer className="site-footer"><div className="site-container site-footer-inner"><div className="site-footer-brand"><BrandLogo /><span>NOVILLO GRILL<small>Especialidad en carnes a la parrilla</small></span></div><nav aria-label="Enlaces del pie de página"><a href="#inicio">Inicio</a><a href="#nosotros">Quiénes somos</a><a href="#menu">Menú</a><a href="#ubicacion">Ubicación</a><a href="/?vista=operacion">Acceder al sistema</a></nav><small>© {new Date().getFullYear()} Novillo Grill · Sacaba, Cochabamba</small></div></footer>
  </div>
}
