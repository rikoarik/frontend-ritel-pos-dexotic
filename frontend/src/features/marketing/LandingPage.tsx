import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Menu, Plus, X } from 'lucide-react'
import { marketingCopy as copy } from '../../copy/marketing'
import { Button } from '../../design/components'
import { AIDemoCard, BrandMark, CropFrame, StageCaption } from './plates'
import { AnimatedHeading } from './AnimatedHeading'
import { useMarketingMotion } from './landingMotion'
import './marketing.css'

type Product = Readonly<{ id: string; name: string; unit: string; price: number; imageUrl?: string; imageAlt?: string }>

type LandingProps = Readonly<{
  products: readonly Product[]
  cartCount?: number
  images?: readonly { src: string; alt: string }[]
  onRequestDemo: () => void
  onOpenDemo: () => void
  onOpenProduct?: (id: string) => void
}>

function Header({ onRequestDemo, onOpenDemo }: Pick<LandingProps, 'onRequestDemo' | 'onOpenDemo'>) {
  const [open, setOpen] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const sentinelRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    if (typeof IntersectionObserver !== 'function') {
      const update = () => setScrolled(window.scrollY > 8)
      update()
      window.addEventListener('scroll', update, { passive: true })
      return () => window.removeEventListener('scroll', update)
    }
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), { threshold: 0 })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!open && !mobileOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(null); setMobileOpen(false) }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open, mobileOpen])
  const menuButton = (key: string, label: string) => (
    <button type="button" className="mkt-menu-trigger" aria-expanded={open === key} aria-controls={key === 'produk' ? 'mkt-products-menu' : 'mkt-solutions-menu'} onClick={() => setOpen((current) => current === key ? null : key)}>{label}<ChevronDown size={14} aria-hidden="true" /></button>
  )
  return (
    <>
    <span ref={sentinelRef} className="mkt-scroll-sentinel" aria-hidden="true" />
    <header className={`mkt-site-header${scrolled ? ' mkt-site-header--scrolled' : ''}`}>
      <div className="mkt-container mkt-header-row">
        <Link className="mkt-brand" to="/" aria-label={copy.brand}>
          <BrandMark />
          <span><strong>{copy.brand}</strong><small>{copy.brandByline}</small></span>
        </Link>
        <nav className="mkt-desktop-nav" aria-label={copy.mainNav}>
          {menuButton('produk', copy.navProduk)}
          {menuButton('solusi', copy.navSolusi)}
          <button type="button" onClick={onOpenDemo}>{copy.navDemo}</button>
          <button type="button" onClick={onOpenDemo}>{copy.navHarga}</button>
          <button type="button" onClick={onOpenDemo}>{copy.navTentang}</button>
        </nav>
        <div className="mkt-header-actions">
          <Link className="mkt-sign-in" to="/staff/login">{copy.signIn}</Link>
          <Button className="mkt-header-cta" variant="primary" onClick={onRequestDemo}>{copy.requestDemo}</Button>
          <button type="button" className="mkt-burger" aria-label={mobileOpen ? copy.closeMenu : copy.openMenu} aria-expanded={mobileOpen} onClick={() => setMobileOpen((value) => !value)}>{mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}</button>
        </div>
      </div>
      {open && (
        <div className="mkt-mega" id={open === 'produk' ? 'mkt-products-menu' : 'mkt-solutions-menu'} role="group" aria-label={open === 'produk' ? copy.productsMenu : copy.navSolusi}>
          {open === 'produk' ? (
            <div className="mkt-container mkt-mega-grid">
              {copy.productColumns.map((column) => (
                <section key={column.heading} aria-label={column.heading}><h2>{column.heading}</h2><ul>{column.items.map((item) => <li key={item.name}><button type="button" onClick={onOpenDemo}><span><strong>{item.name}</strong><small>{item.body}</small></span><ArrowUpRight size={15} aria-hidden="true" /></button></li>)}</ul></section>
              ))}
              <aside className="mkt-mega-promo"><span className="mkt-promo-status">{copy.roadmapIndustries[0].status}</span><strong>{copy.productPromoTitle}</strong><p>{copy.productPromoBody}</p><Button variant="primary" onClick={onOpenDemo}><span>{copy.viewInteractiveDemo}</span><ArrowRight size={14} aria-hidden="true" /></Button></aside>
            </div>
          ) : (
            <div className="mkt-container mkt-mega-grid mkt-mega-grid--solutions">
              {copy.solutionColumns.map((column) => (
                <section key={column.heading} aria-label={column.heading}><h2>{column.heading}</h2><ul>{column.items.map((item) => <li key={item.name}><button type="button" onClick={onOpenDemo}><span><strong>{item.name}</strong><small>{item.body}</small></span><span className="mkt-mini-status">{item.role}</span></button></li>)}</ul></section>
              ))}
              <aside className="mkt-mega-promo mkt-mega-promo--dark"><strong>{copy.solutionPromoTitle}</strong><p>{copy.solutionPromoBody}</p></aside>
            </div>
          )}
        </div>
      )}
      {mobileOpen && (
        <div className="mkt-mobile-menu">
          <nav aria-label={copy.mobileMenu}>
            {menuButton('produk', copy.navProduk)}{menuButton('solusi', copy.navSolusi)}
            <button type="button" onClick={onOpenDemo}>{copy.navDemo}</button><button type="button" onClick={onOpenDemo}>{copy.navHarga}</button><button type="button" onClick={onOpenDemo}>{copy.navTentang}</button>
          </nav>
          {open === 'produk' && <div className="mkt-mobile-menu-sub">{copy.productColumns.flatMap((column) => column.items.map((item) => <button key={item.name} type="button" onClick={onOpenDemo}>{item.name}</button>))}</div>}
          {open === 'solusi' && <div className="mkt-mobile-menu-sub">{copy.solutionColumns.flatMap((column) => column.items.map((item) => <button key={item.name} type="button" onClick={onOpenDemo}>{item.name}</button>))}</div>}
          <div className="mkt-mobile-menu-actions"><Link className="mkt-mobile-sign-in" to="/staff/login">{copy.signIn}</Link><Button variant="primary" onClick={onRequestDemo}>{copy.requestDemo}</Button></div>
        </div>
      )}
    </header>
    </>
  )
}

function SectionHeading({ eyebrow, title, lead, action }: { eyebrow?: string; title: string; lead: string; action?: string }) {
  return (
    <div className="mkt-section-heading" data-motion-trigger="">
      <div>{eyebrow && <p className="mkt-eyebrow">{eyebrow}</p>}<AnimatedHeading text={title} tag="h2" mode="words" engine="scroll" /><p>{lead}</p></div>
      {action && <span className="mkt-section-action">{action}</span>}
    </div>
  )
}

function StatusPill({ value }: { value: string }) {
  const tone = value === 'Tersedia Sekarang' ? 'available' : value === 'Pilot Terarah' ? 'pilot' : value === 'Terencana' ? 'planned' : 'soon'
  return <span className={`mkt-status-pill mkt-status-pill--${tone}`}><span aria-hidden="true" />{value}</span>
}

export function LandingPage({ products, onRequestDemo, onOpenDemo, images = [] }: LandingProps) {
  const [showcaseTab, setShowcaseTab] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)
  const landingRef = useRef<HTMLDivElement>(null)
  useMarketingMotion(landingRef)
  const heroProducts = products.slice(0, 4)
  return (
    <div className="mkt-landing" ref={landingRef}>
      <Header onRequestDemo={onRequestDemo} onOpenDemo={onOpenDemo} />
      <main id="main-content">
        <section className="mkt-hero" aria-labelledby="mkt-hero-title">
          <div className="mkt-container mkt-hero-grid">
            <div className="mkt-hero-copy">
              <p className="mkt-eyebrow" data-motion-reveal>{copy.heroEyebrow}</p>
              <div data-motion-hero><AnimatedHeading text={copy.heroTitle} tag="h1" mode="words" engine="split" /></div>
              <p className="mkt-hero-lead" data-motion-hero-lead>{copy.heroLead}</p>
              <div className="mkt-hero-actions" data-motion-hero-actions>
                <Button variant="primary" onClick={onRequestDemo}><span>{copy.requestDemo}</span></Button>
                <Button variant="secondary" onClick={onOpenDemo}><span>{copy.viewInteractiveDemo}</span></Button>
              </div>
            </div>
            <div className="mkt-hero-visual" data-motion-hero-visual>
              <CropFrame>
                <div role="group" aria-label={copy.heroStageLabel}><picture><source media="(max-width: 767px)" srcSet="/marketing/phone-chat.png" /><img className="mkt-figma-hero" src="/marketing/hero.png" alt="" /></picture></div>
              </CropFrame>
              <StageCaption />
            </div>
          </div>
        </section>

        <section className="mkt-section mkt-section--subtle" aria-labelledby="mkt-showcase-title">
          <div className="mkt-container">
            <div className="mkt-showcase-heading" data-motion-trigger=""><AnimatedHeading text={copy.showcaseTitle} tag="h2" mode="words" engine="blur" /><p>{copy.showcaseLead}</p></div>
            <div className="mkt-showcase-tabs" role="group" aria-label={copy.showcaseTabs}>
              {copy.showcaseTabNames.map((name, index) => <button type="button" key={name} className={index === showcaseTab ? 'is-active' : ''} aria-pressed={index === showcaseTab} onClick={() => setShowcaseTab(index)}>{name}</button>)}
            </div>
            <CropFrame className="mkt-showcase-frame"><img className="mkt-figma-showcase" src="/marketing/showcase.png" alt={copy.showcaseTitle} /></CropFrame>
          </div>
        </section>

        <section className="mkt-section" aria-labelledby="mkt-ai-title">
          <div className="mkt-container mkt-ai-grid">
            <div className="mkt-ai-copy" data-motion-trigger=""><AnimatedHeading text={copy.aiTitle} tag="h2" mode="words" engine="blur" /><p>{copy.aiLead}</p><ul>{copy.aiBullets.map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul></div>
            <div><AIDemoCard products={heroProducts} /></div>
          </div>
        </section>

        <section className="mkt-section mkt-section--subtle" aria-labelledby="mkt-workflow-title">
          <div className="mkt-container">
            <div className="mkt-heading-row"><SectionHeading title={copy.workflowTitle} lead={copy.workflowLead} /><a className="mkt-link-action" href="#faq" onClick={(event) => event.preventDefault()}>{copy.simulateWorkflow}</a></div>
            <ol className="mkt-workflow-stages" data-motion-trigger="" data-motion-group="">
              {copy.workflowStages.map((stage, index) => <li key={stage.title}><span className="mkt-stage-index mkt-mono">{String(index + 1).padStart(2, '0')}</span><span className="mkt-stage-arrow" aria-hidden="true">→</span><h3>{stage.title}</h3><p>{stage.body}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="mkt-section" aria-labelledby="mkt-modules-title">
          <div className="mkt-container">
            <SectionHeading title={copy.modulesTitle} lead={copy.modulesLead} />
            <div className="mkt-module-anchors" data-motion-trigger="" data-motion-group="">
              {copy.coreModules.map((module) => <article className="mkt-module-card" key={module.title}><p className="mkt-module-eyebrow mkt-mono">{module.eyebrow}</p><StatusPill value={module.status} /><h3>{module.title}</h3><p>{module.body}</p><ul>{module.points.map((point) => <li key={point}><Check size={15} aria-hidden="true" />{point}</li>)}</ul><button type="button" className="mkt-text-link" onClick={onOpenDemo}>{copy.learnModule}</button></article>)}
            </div>
            <div className="mkt-module-rows" data-motion-trigger="" data-motion-group="">
              {[copy.secondaryModules.slice(0, 3), copy.secondaryModules.slice(3)].map((row, rowIndex) => <div className="mkt-module-row" key={rowIndex}>{row.map((module) => <article key={module.title}><h3>{module.title}</h3><p>{module.body}</p><button type="button" className="mkt-text-link" onClick={onOpenDemo}>{copy.viewDetail}</button></article>)}</div>)}
            </div>
          </div>
        </section>

        <section className="mkt-section mkt-section--subtle" aria-labelledby="mkt-industry-title">
          <div className="mkt-container">
            <SectionHeading title={copy.industryTitle} lead={copy.industryLead} />
            <article className="mkt-industry-active"><div><StatusPill value="Tersedia Sekarang" /><h3>{copy.activeIndustryTitle}</h3><p>{copy.activeIndustryBody}</p><button type="button" className="mkt-text-link" onClick={onOpenDemo}>{copy.viewIndustryFlow}</button></div><aside><p className="mkt-capabilities-label">{copy.activeCapabilities}</p><p>{copy.activeCapabilitiesBody}</p></aside></article>
            <div className="mkt-roadmap-grid" data-motion-trigger="" data-motion-group="">{copy.roadmapIndustries.map((industry) => <article key={industry.name}><StatusPill value={industry.status} /><h3>{industry.name}</h3><p>{industry.body}</p></article>)}</div>
          </div>
        </section>

        <section className="mkt-section mkt-section--dark" aria-labelledby="mkt-multi-title">
          <div className="mkt-container">
            <div className="mkt-heading-row mkt-heading-row--dark"><SectionHeading title={copy.multiTitle} lead={copy.multiLead} /><Button className="mkt-dark-cta" variant="secondary" onClick={onOpenDemo}><span>{copy.learnMultiOutlet}</span></Button></div>
            <div className="mkt-dark-screens">{copy.multiScreens.map((screen, index) => <img key={screen.title} className="mkt-figma-screen" src={`/marketing/${index === 0 ? 'multi-overview' : 'multi-stores'}.png`} alt={screen.title} loading="lazy" />)}</div>
            <div className="mkt-dark-pillars" data-motion-trigger="" data-motion-group="">{copy.multiPillars.map((pillar) => <article key={pillar.title}><h3>{pillar.title}</h3><p>{pillar.body}</p></article>)}</div>
          </div>
        </section>

        <section className="mkt-section" aria-labelledby="mkt-mobile-title">
          <div className="mkt-container">
            <SectionHeading title={copy.mobileTitle} lead={copy.mobileLead} />
            <div className="mkt-phone-grid" data-motion-trigger="" data-motion-group="">
              {copy.mobileCards.map((card, index) => <article key={card.title}><img className="mkt-figma-phone" src={images[index]?.src ?? `/marketing/${['phone-chat', 'phone-catalog', 'phone-stock'][index]}.png`} alt={images[index]?.alt ?? card.title} loading="lazy" /><h3>{card.title}</h3><p>{card.body}</p></article>)}
            </div>
          </div>
        </section>

        <section className="mkt-section mkt-section--subtle" id="faq" aria-labelledby="mkt-faq-title">
          <div className="mkt-container mkt-faq-grid">
            <div className="mkt-faq-copy"><AnimatedHeading text={copy.faqTitle} tag="h2" mode="words" engine="blur" /><p>{copy.faqLead}</p><button type="button" className="mkt-text-link" onClick={onOpenDemo}>{copy.faqAll}</button></div>
            <div className="mkt-faq-list">
              {copy.faqs.map((faq, index) => <article key={faq.question} className="mkt-faq-item"><button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq((current) => current === index ? -1 : index)}><span>{faq.question}</span><Plus size={20} aria-hidden="true" /></button>{openFaq === index && faq.answer && <p>{faq.answer}</p>}</article>)}
            </div>
          </div>
        </section>

        <section className="mkt-section mkt-section--cta" aria-labelledby="mkt-cta-title">
          <div className="mkt-container mkt-cta-row"><div><AnimatedHeading text={copy.ctaTitle} tag="h2" mode="words" engine="blur" /><p>{copy.ctaLead}</p></div><div className="mkt-cta-actions"><Button variant="primary" onClick={onRequestDemo}><span>{copy.requestDemo}</span></Button><Button variant="secondary" onClick={onOpenDemo}><span>{copy.viewInteractiveDemo}</span></Button></div></div>
        </section>
      </main>

      <footer className="mkt-site-footer">
        <div className="mkt-container mkt-footer-grid">
          <div className="mkt-footer-brand"><span className="mkt-brand"><BrandMark /><span><strong>{copy.brand}</strong><small>{copy.brandByline}</small></span></span><p>{copy.footerDescription}</p></div>
          {copy.footerColumns.map((column) => <nav key={column.heading} aria-label={column.heading}><h2>{column.heading}</h2><ul>{column.items.map((item) => <li key={item}><button type="button" onClick={onOpenDemo}>{item}</button></li>)}</ul></nav>)}
        </div>
        <div className="mkt-container mkt-footer-legal"><p>{copy.footerLegal}</p><p>{copy.footerFocus}</p></div>
      </footer>
    </div>
  )
}
