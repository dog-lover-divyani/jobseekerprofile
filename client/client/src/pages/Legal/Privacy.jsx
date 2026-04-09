import './Legal.css';

const Privacy = () => {
  return (
    <div className="page legal-page">
      <div className="container">
        <div className="legal-hero">
          <h1>Privacy Policy</h1>
          <p>Effective date: {new Date().getFullYear()}</p>
        </div>

        <div className="legal-content">
          <section className="legal-section">
            <h2>What we collect</h2>
            <p>We collect account details you provide (name, email, profile information) and usage data necessary to operate JobPortal.</p>
          </section>
          <section className="legal-section">
            <h2>How we use data</h2>
            <ul className="legal-list">
              <li>Provide core features like job search, applications, and recommendations.</li>
              <li>Maintain account security and prevent abuse.</li>
              <li>Improve the product based on aggregated usage.</li>
            </ul>
          </section>
          <section className="legal-section">
            <h2>Your choices</h2>
            <p>You can update or delete your profile at any time from your account settings. Contact support to request data export or deletion.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
