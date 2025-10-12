import React from 'react';
import Link from 'next/link';
import Layout from './Layout';

export default function Hero() {
  return (
    <Layout fullScreen showNavigation={false}>
      <section className="min-h-screen bg-hero-gradient flex flex-col justify-center items-center text-center px-4">
        <div className="max-w-4xl mx-auto animate-fade-in">
          <h1 className="heading-primary mb-8 text-shadow-lg">
            We transform your sound — from bedroom to billboard.
          </h1>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link href="/studio">
              <button className="btn-primary text-lg px-8 py-4 animate-glow">
                Enter The Lab
              </button>
            </Link>
            <button className="btn-secondary text-lg px-8 py-4">
              Meet Prime
            </button>
          </div>
        </div>
        
        {/* Floating particles effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary-400 rounded-full animate-pulse opacity-60"></div>
          <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-accent-400 rounded-full animate-pulse opacity-40"></div>
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-primary-300 rounded-full animate-pulse opacity-50"></div>
          <div className="absolute bottom-1/3 right-1/4 w-1 h-1 bg-accent-300 rounded-full animate-pulse opacity-30"></div>
        </div>
      </section>
    </Layout>
  );
}
