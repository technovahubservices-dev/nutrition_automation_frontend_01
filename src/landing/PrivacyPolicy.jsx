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
          <p className="eyebrow">Legal information</p>
          <h1 id="privacy-policy-title">Privacy Policy</h1>
          <p className="privacy-lede">How Holistic Healthnook handles information used through its website and Nutrition Automation application.</p>
          <p className="privacy-updated">Last updated: December 17, 2026</p>
        </header>

        <div className="privacy-layout">
          <aside className="privacy-contents" aria-label="Privacy Policy contents">
            <span>On this page</span>
            <a href="#scope">Scope</a>
            <a href="#information-collected">Information collected</a>
            <a href="#google-drive">Google Drive</a>
            <a href="#retention">Retention and deletion</a>
            <a href="#your-choices">Your choices</a>
            <a href="#contact">Contact</a>
          </aside>

          <article className="privacy-article">
            <PolicySection id="introduction" title="1. Introduction">
              <p>Holistic Healthnook is a patient-centred wellness clinic providing functional nutrition and lifestyle-based care. This Privacy Policy explains how information is handled when you visit the public website, submit a consultation enquiry, or use the private Nutrition Automation application.</p>
              <p>The clinic address shown on the website is No. 88, S.V. Patel Road, Puducherry &ndash; 605001.</p>
            </PolicySection>

            <PolicySection id="scope" title="2. Scope and roles">
              <p>This policy applies to information submitted through the website and to information that authorised clinic personnel enter or manage in the authenticated application. The application is intended for authorised clinic administration, not for unrestricted public access.</p>
              <p>Links to other websites or services, including Google services, are governed by those providers&rsquo; own privacy practices.</p>
            </PolicySection>

            <PolicySection id="information-collected" title="3. Information we collect">
              <p>Depending on how you use the service, the application may handle the following categories of information:</p>
              <ul>
                <li><strong>Enquiry information:</strong> name, phone or WhatsApp number, email address, consultation type, preferred date, and the message submitted with a consultation enquiry.</li>
                <li><strong>Patient information:</strong> name, contact details, account or administration details, and information entered by authorised personnel for patient care and administration.</li>
                <li><strong>Health and nutrition information:</strong> health-assessment answers, lifestyle information, nutrition details, medical-history information, and other information provided for care planning.</li>
                <li><strong>Patient files:</strong> medical reports and other documents, including PDF or spreadsheet files where provided, and patient profile photographs uploaded by authorised personnel.</li>
                <li><strong>Application and account information:</strong> administrator login information, authentication/session data, and records needed to operate and secure the application.</li>
                <li><strong>Technical information:</strong> information generated while requests are handled, such as browser, device, network, and error information that may be available through the application or its hosting services.</li>
                <li><strong>Connected Google account information:</strong> the identity information returned for the Google account authorised to connect the clinic&rsquo;s Drive, together with the OAuth information needed to maintain that connection.</li>
              </ul>
              <p>Only authorised personnel should enter or access sensitive patient information in the application.</p>
            </PolicySection>

            <PolicySection id="use" title="4. How information is used">
              <p>Information is used to:</p>
              <ul>
                <li>respond to consultation enquiries and communicate about requested services;</li>
                <li>administer patient records, assessments, nutrition plans, reminders, schedules, documents, and profile photographs;</li>
                <li>operate, maintain, troubleshoot, and secure the website and application;</li>
                <li>manage the connected Google Drive storage requested by an authorised administrator;</li>
                <li>prevent misuse, investigate incidents, and meet applicable legal or recordkeeping obligations; and</li>
                <li>improve the reliability and usability of the service.</li>
              </ul>
              <p>Patient information and Google user data are not used for advertising or sold to third parties.</p>
            </PolicySection>

            <PolicySection id="google-drive" title="5. Google OAuth and Drive storage">
              <p>An authorised administrator may connect a central business Google account to store and retrieve private patient documents and profile photographs. The integration requests the Google Drive <code>drive.file</code> scope.</p>
              <p>That scope is limited to files created by the application and files that the Google user explicitly opens or selects with the application. The integration is not intended to provide unrestricted access to the connected account&rsquo;s entire Drive.</p>
              <p>Patient files may be stored in the connected Google Drive. OAuth access and refresh information is used only to maintain the authorised connection, and persistent refresh tokens are encrypted before they are stored by the application. An authorised administrator can disconnect the integration from the application.</p>
              <p>Google user data is not sold or used for advertising. It is shared only as needed to provide the requested Drive integration, with service providers operating the application, or when required for security, legal, or compliance reasons.</p>
            </PolicySection>

            <PolicySection id="confidentiality" title="6. Confidentiality and access controls">
              <p>Access to the private application is restricted through administrator authentication and role-based access controls. Patient information should be accessed only by personnel who need it for authorised clinic work.</p>
              <p>Credentials and access links should not be shared. If you believe an account or patient record has been accessed improperly, use the contact method below as soon as possible.</p>
            </PolicySection>

            <PolicySection id="storage-security" title="7. Storage and security">
              <p>Application records and file metadata are stored using the application&rsquo;s configured database and storage services. When Google Drive is connected, the application stores the relevant patient files in that connected Drive and keeps the information needed to retrieve them.</p>
              <p>The application uses access controls and encrypted storage for persistent Google OAuth refresh tokens. No method of transmission or storage can be guaranteed to be completely secure, so please use the application only through trusted devices and protect administrator credentials.</p>
            </PolicySection>

            <PolicySection id="retention" title="8. Retention and deletion">
              <p>Information is retained for as long as it is needed for patient care, administration, security, legal obligations, or the operation of the service. The appropriate retention period may depend on the type of record and the circumstances in which it was collected.</p>
              <p>Authorised administrators may delete patient records and associated documents through the application where those controls are available. A database record and a file stored in Google Drive are separate storage objects; deleting one does not by itself prove that the other has been deleted. The application attempts coordinated cleanup, but deletion should be verified when a record is removed.</p>
              <p>Requests to access, correct, or delete information are handled subject to identity verification, applicable law, and legitimate recordkeeping or security needs.</p>
            </PolicySection>

            <PolicySection id="cookies" title="9. Cookies and session technologies">
              <p>The authenticated frontend uses browser local storage for administrator session state. The current frontend does not present a marketing-cookie or analytics-cookie system. Hosting providers, linked services, or external websites may use their own technical mechanisms and policies.</p>
            </PolicySection>

            <PolicySection id="your-choices" title="10. Your choices and requests">
              <p>You may ask Holistic Healthnook to provide access to, correct, or delete personal information that it controls, subject to identity verification and applicable legal or operational requirements. You may also withdraw a connected Google Drive authorisation by disconnecting the integration through the authenticated application.</p>
              <p>To make a privacy request, contact the clinic using the details in Section 13. Please do not include unnecessary health information in an initial request.</p>
            </PolicySection>

            <PolicySection id="children" title="11. Children&rsquo;s privacy">
              <p>The public website and administration application are not designed as child-directed services. We do not knowingly request personal information directly from children through the public website. If a parent or guardian believes that information about a child was submitted through the service, please contact the clinic so the request can be reviewed.</p>
            </PolicySection>

            <PolicySection id="changes" title="12. Changes to this policy">
              <p>This policy may be updated when the service, storage arrangements, or privacy practices change. The updated version will be posted at this URL with a revised “Last updated” date. Continued use of the service after an update means the updated policy will apply to future use.</p>
            </PolicySection>

            <PolicySection id="contact" title="13. Contact us">
              <p>For privacy questions or requests, contact Holistic Healthnook at the clinic address above or at:</p>
              <p className="privacy-placeholder"><strong>[REPLACE WITH VERIFIED PRIVACY CONTACT EMAIL BEFORE PUBLISHING]</strong></p>
              <p className="privacy-admin-note">The email above is a publishing placeholder because no verified privacy contact email was present in the existing frontend. An administrator should replace it before treating this page as the final privacy contact channel.</p>
            </PolicySection>
          </article>
        </div>
      </div>
    </main>

    <Footer onPrivacyPage />
  </div>
}
