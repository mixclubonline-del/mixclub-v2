import React from 'react';
import Head from 'next/head';
import Navigation from './Navigation';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
  fullScreen?: boolean;
  showNavigation?: boolean;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  title = 'MixxClub Online',
  description = 'Cinematic AI-powered music platform',
  className = '',
  fullScreen = false,
  showNavigation = true
}) => {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
      </Head>
      
      <div className={`min-h-screen ${fullScreen ? 'bg-studio-bg' : 'bg-studio-bg'} ${className}`}>
        {showNavigation && !fullScreen && <Navigation />}
        {fullScreen ? (
          <div className="min-h-screen bg-studio-gradient">
            {children}
          </div>
        ) : (
          <div className="min-h-screen">
            {children}
          </div>
        )}
      </div>
    </>
  );
};

export default Layout;
