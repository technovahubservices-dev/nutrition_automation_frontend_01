import { useEffect } from 'react'
import Footer from './components/Footer.jsx'
import './PrivacyPolicy.css'

const canonicalUrl = 'https://www.holistichealthnook.in/privacy-policy'
const metaDescription = 'Privacy practices for Holistic Healthnook, including patient information, the Nutrition Automation application, and Google Drive storage.'

function PolicySection({ id, title, children }) {
  return <section className="privacy-section" id={id} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>{title}</h2>
    {children}
  </section>
}

export default function PrivacyPolicy() {
  useEffect(() => {
    const originalTitle = document.title
    const description = document.querySelector('meta[name="description"]')
    const originalDescription = description?.getAttribute('content')
    let canonical = document.querySelector('link[rel="canonical"]')
    const originalCanonicalHref = canonical?.getAttribute('href')
    let createdDescription = null

    document.title = 'Privacy Policy | Holistic Healthnook'
    if (description) {
      description.setAttribute('content', metaDescription)
    } else {
      createdDescription = document.createElement('meta')
      createdDescription.name = 'description'
      createdDescription.content = metaDescription
      document.head.append(createdDescription)
    }

    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.append(canonical)
    }
    canonical.href = canonicalUrl

    return () => {
      document.title = originalTitle
      if (description && originalDescription !== null && originalDescription !== undefined) {
        description.setAttribute('content', originalDescription)
      } else if (description) {
        description.removeAttribute('content')
      }
      if (createdDescription) {
        createdDescription.remove()
      }
      if (canonical) {
        if (originalCanonicalHref) {
          canonical.href = originalCanonicalHref
        } else {
          canonical.remove()
        }
      }
    }
  }, [])

  return <div className="privacy-page">
    <header className="privacy-header">
      <div className="privacy-header-inner section-wrap">
        <a className="brand" href="/" aria-label="Holistic Healthnook home">
          <span className="brand-mark"><img src="/nutrition_logo.jpeg" alt="" /></span>
          <span>HOLISTIC HEALTHNOOK</span>
        </a>
        <a className="privacy-home-link" href="/">Back to website</a>
      </div>
    </header>

    <main className="privacy-main">
      <div className="section-wrap">
        <header className="privacy-hero">
          <h1 id="privacy-policy-title">Privacy Policy &ndash; Holistic Healthnook</h1>
          <p className="privacy-updated"><strong>Last Updated: December 17, 2026</strong></p>
        </header>

        <div className="privacy-layout">
          <aside className="privacy-contents" aria-label="Privacy Policy contents">
            <span>On this page</span>
            <a href="#information-collected">Information We Collect</a>
            <a href="#use">How We Use Information</a>
            <a href="#google-drive">Google Drive Integration</a>
            <a href="#data-security">Data Security</a>
            <a href="#sharing">Information Sharing</a>
            <a href="#retention">Data Retention and Deletion</a>
            <a href="#cookies">Cookies</a>
            <a href="#updates">Policy Updates</a>
            <a href="#contact">Contact</a>
          </aside>

          <article className="privacy-article">
            <p className="privacy-policy-intro">Holistic Healthnook respects your privacy and is committed to protecting the personal information collected through our website and application.</p>

            <PolicySection id="information-collected" title="1. Information We Collect">
              <p>We may collect basic personal information, including names, contact details, account information, and information submitted while using our services.</p>
            </PolicySection>

            <PolicySection id="use" title="2. How We Use Information">
              <p>We use collected information to provide our services, manage patient records, maintain application functionality, and improve our services.</p>
            </PolicySection>

            <PolicySection id="google-drive" title="3. Google Drive Integration">
              <p>Our application uses Google OAuth and Google Drive API to allow authorised administrators to store and manage patient documents and profile photographs.</p>
              <p>We request limited access through the Google Drive <code>drive.file</code> permission. Google account information and access tokens are used only to provide the authorised integration.</p>
              <p>We do not sell Google user data or use it for advertising.</p>
            </PolicySection>

            <PolicySection id="data-security" title="4. Data Security">
              <p>We take reasonable technical and organisational measures to protect information against unauthorised access, disclosure, alteration, or misuse.</p>
            </PolicySection>

            <PolicySection id="sharing" title="5. Information Sharing">
              <p>We do not sell or rent personal information. Information may be processed by service providers when necessary to operate our services or comply with legal obligations.</p>
            </PolicySection>

            <PolicySection id="retention" title="6. Data Retention and Deletion">
              <p>We retain information only as long as necessary to provide our services and meet applicable requirements. Requests for access, correction, or deletion are handled subject to applicable laws and operational requirements.</p>
            </PolicySection>

            <PolicySection id="cookies" title="7. Cookies">
              <p>Our website and application may use cookies or similar technologies to support authentication, session management, and application functionality.</p>
            </PolicySection>

            <PolicySection id="updates" title="8. Policy Updates">
              <p>We may update this Privacy Policy when our services or privacy practices change. Updates will be published on this page.</p>
            </PolicySection>

            <PolicySection id="contact" title="9. Contact">
              <p>For privacy-related questions or requests, users may contact Holistic Healthnook through its official communication channels.</p>
              <p><strong>Holistic Healthnook</strong></p>
            </PolicySection>
          </article>
        </div>
      </div>
    </main>

    <Footer onPrivacyPage />
  </div>
}
