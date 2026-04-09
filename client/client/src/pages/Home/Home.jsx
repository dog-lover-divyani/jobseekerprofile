import { Link } from "react-router-dom";
import "./Home.css";

const Home = () => {
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <h1>
            Build your career with
            <span> companies that matter</span>
          </h1>
          <p>
            Discover real opportunities. Apply with confidence.
            No spam. No fake listings.
          </p>

          <div className="hero-actions">
            <Link to="/jobs" className="primary">Find Jobs</Link>
            <Link to="/register" className="secondary">Post a Job</Link>
          </div>
        </div>
      </section>

      <section className="trust">
        <div className="container trust-grid">
          <div>
            <h3>Verified Employers</h3>
            <p>Only genuine companies, no junk listings.</p>
          </div>
          <div>
            <h3>Smart Search</h3>
            <p>Find jobs by role, location and skill.</p>
          </div>
          <div>
            <h3>Fast Hiring</h3>
            <p>Apply and track your application easily.</p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
