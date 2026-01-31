import React from 'react';

const Services = () => {
  return (
    <section id="services" className="section services">
      <div className="container">
        <h2>Current Services</h2>
        <p>Comprehensive HR solutions that make NEXYRA a 360° workforce solutions provider.</p>
        
        <div className="grid grid-2">
          <div className="card service-card">
            <h3>Talent Acquisition & Staffing</h3>
            <ul>
              <li>Temporary, permanent, and contract-based hiring</li>
              <li>Tailored recruitment based on client requirements</li>
              <li>Quality placements with reduced hiring timelines</li>
            </ul>
          </div>
          
          <div className="card service-card">
            <h3>Recruitment Process Outsourcing (RPO)</h3>
            <ul>
              <li>End-to-end recruitment lifecycle management</li>
              <li>Cost and time efficiency with streamlined pipelines</li>
              <li>Consistent delivery of high-quality candidates</li>
            </ul>
          </div>
          
          <div className="card service-card">
            <h3>Training & Skill Development</h3>
            <ul>
              <li>Customized training programs aligned with industry needs</li>
              <li>Focus on employability and future-ready learning</li>
              <li>Blended learning: workshops, digital modules, AI assessments</li>
            </ul>
          </div>
          
          <div className="card service-card">
            <h3>HR Consultancy</h3>
            <ul>
              <li>Crafting precise job descriptions</li>
              <li>Structured interview design and execution</li>
              <li>Background verification and compliance checks</li>
              <li>Employer–Candidate bridging for long-term fit</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;