import React from 'react';
import Link from 'next/link';
import styles from '../styles/global.module.css';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <h1 className={styles.tagline}>
        We transform your sound — from bedroom to billboard.
      </h1>
      <div className={styles.buttons}>
        <Link href="/Studio">
          <button>Enter The Lab</button>
        </Link>
        <button>Meet Prime</button>
      </div>
    </section>
  );
}
