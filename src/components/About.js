import React from 'react';

const About = () => {
  return (
    <section id="about" className="section about">
      <div className="container">
        <h2>About Nexyra</h2>
        <p>
          Nexyra is a forward-thinking HR and Workforce Solutions partner, dedicated to bridging 
          the gap between employers and skilled professionals. With a foundation built on staffing, 
          training, and HR consultancy, we leverage AI tools to create smarter, scalable workforce solutions.
        </p>
        
        <div className="grid grid-3" style={{marginTop: '50px'}}>
          <div className="card">
            <h3 style={{color: '#667eea', marginBottom: '15px'}}>Empower Organizations</h3>
            <p>Build agile and efficient teams that drive business success and innovation.</p>
          </div>
          
          <div className="card">
            <h3 style={{color: '#667eea', marginBottom: '15px'}}>Prepare Candidates</h3>
            <p>Develop employability and industry-ready skills for career advancement.</p>
          </div>
          
          <div className="card">
            <h3 style={{color: '#667eea', marginBottom: '15px'}}>AI-Driven Solutions</h3>
            <p>Create smarter, scalable workforce solutions powered by artificial intelligence.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;