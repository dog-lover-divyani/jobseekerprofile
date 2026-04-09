import './Legal.css';

const Terms = () => {
  return (
    <div className="page legal-page">
      <div className="container">
        <div className="legal-hero">
          <h1>Terms of Service</h1>
          <p>Effective date: {new Date().getFullYear()}</p>
        </div>

        <div className="legal-content">
          <section className="legal-section">
            <h2>Using JobPortal</h2>
            <p>By accessing JobPortal you agree to use the service lawfully and respect others. Accounts may be limited or terminated for misuse.</p>
          </section>
          <section className="legal-section">
            <h2>Content and listings</h2>
            <p>Employers are responsible for the accuracy of job listings. We may remove content that violates our policies.</p>
          </section>
          <section className="legal-section">
            <h2>Liability</h2>
            <p>JobPortal is provided as-is without warranties. To the extent permitted by law, we are not liable for indirect or consequential damages.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
