'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function HomePage() {
  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Header with Logo */}
        <div className="text-center mb-12" style={{ padding: '50px 0 30px' }}>
          {/* Logo Section */}
          <div className="mb-8 flex justify-center">
            <div className="inline-block px-12 py-6" style={{
              backgroundColor: '#051c2c',
              borderRadius: '0'
            }}>
              <img
                src="/wharfside-logo.png"
                alt="Wharfside Watersports"
                style={{
                  height: '80px',
                  width: 'auto'
                }}
              />
            </div>
          </div>

          <h1 className="font-bold mb-4 uppercase" style={{
            color: '#051c2c',
            fontSize: '80px',
            fontWeight: 700,
            letterSpacing: '1px',
            lineHeight: 1.2
          }}>
            WHARFSIDE WATERSPORTS
          </h1>
          <p style={{
            color: '#003057',
            fontSize: '18px',
            fontWeight: 400,
            letterSpacing: '0.5px'
          }}>
            US Virgin Islands Boat Rental
          </p>
        </div>

        {/* Welcome Card */}
        <div className="bg-white mb-8" style={{ padding: '50px 40px', border: 'none' }}>
          <h2 className="font-bold mb-6 uppercase" style={{
            color: '#051c2c',
            fontSize: '36px',
            fontWeight: 700,
            letterSpacing: '0.5px'
          }}>
            Welcome to Your Boating Adventure!
          </h2>

          <p className="mb-6" style={{
            fontSize: '16px',
            color: '#141414',
            lineHeight: 1.8
          }}>
            Before you take to the beautiful waters of the US Virgin Islands, we need to complete a few quick steps to ensure your safety and compliance with local regulations.
          </p>

          <div className="p-6 mb-8" style={{
            backgroundColor: '#051c2c',
            borderLeft: '4px solid #f3d54e'
          }}>
            <h3 className="font-bold mb-4 uppercase" style={{
              color: '#f3d54e',
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '0.5px'
            }}>
              WHAT TO EXPECT:
            </h3>
            <ul className="space-y-3" style={{ color: '#ffffff' }}>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#f3d54e', fontSize: '20px' }}>1.</span>
                <span style={{ fontSize: '15px' }}><strong>Training Video</strong> - Watch a short safety and operation video (5-10 minutes)</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#f3d54e', fontSize: '20px' }}>2.</span>
                <span style={{ fontSize: '15px' }}><strong>Safety Quiz</strong> - Complete a brief quiz to test your knowledge (5 questions)</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#f3d54e', fontSize: '20px' }}>3.</span>
                <span style={{ fontSize: '15px' }}><strong>Insurance Coverage</strong> - Review damage costs and insurance options</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#f3d54e', fontSize: '20px' }}>4.</span>
                <span style={{ fontSize: '15px' }}><strong>Digital Waivers</strong> - Sign the waiver for you and your guests</span>
              </li>
            </ul>
          </div>

          <div className="p-6 mb-8" style={{
            backgroundColor: '#fcf8f5',
            borderLeft: '4px solid #003057'
          }}>
            <h3 className="font-bold mb-3 uppercase" style={{
              color: '#003057',
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '0.5px'
            }}>
              IMPORTANT NOTES:
            </h3>
            <ul className="space-y-2" style={{ color: '#141414', fontSize: '15px' }}>
              <li>• Total time: approximately 15-20 minutes</li>
              <li>• You must pass the quiz with 80% or higher</li>
              <li>• All guests 18 years and older must sign the waiver individually</li>
              <li>• This device works best on tablets and computers</li>
            </ul>
          </div>

          <div className="text-center" style={{ paddingTop: '30px' }}>
            <Link
              href="/start"
              className="inline-block font-bold uppercase transition-all duration-200"
              style={{
                backgroundColor: '#051c2c',
                color: '#ffffff',
                border: '2px solid #051c2c',
                borderRadius: '0',
                padding: '16px 48px',
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '1px',
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f3d54e';
                e.currentTarget.style.borderColor = '#f3d54e';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#051c2c';
                e.currentTarget.style.borderColor = '#051c2c';
              }}
            >
              Get Started
            </Link>
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center" style={{
          color: '#141414',
          fontSize: '14px',
          paddingTop: '30px'
        }}>
          <p>Questions? Contact us at the rental desk or call (340) 555-0100</p>
          <p style={{ marginTop: '10px' }}>© 2024 Wharfside Watersports. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
