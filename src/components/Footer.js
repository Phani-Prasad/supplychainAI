import React from 'react';

const Footer = () => {
  return (
    <footer id="contact" className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>NEXYRA</h3>
            <p>
              Transforming workforce management by integrating human expertise with 
              AI innovation—making NEXYRA a trusted partner for organizations and 
              a career accelerator for individuals.
            </p>
          </div>
          
          <div className="footer-section">
            <h3>Services</h3>
            <ul>
              <li>Talent Acquisition & Staffing</li>
              <li>Recruitment Process Outsourcing</li>
              <li>Training & Skill Development</li>
              <li>HR Consultancy</li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h3>Future Solutions</h3>
            <ul>
              <li>AI-Powered EdTech</li>
              <li>Business Process Automation</li>
              <li>AI Career Counselling</li>
              <li>AI Chatbot Solutions</li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h3>Contact</h3>
            <p>Ready to transform your workforce?</p>
            <p>Email: info@nexyra.com</p>
            <p>Phone: +1 (555) 123-4567</p>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2024 Nexyra. All rights reserved. | Empowering the Future of Work</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;