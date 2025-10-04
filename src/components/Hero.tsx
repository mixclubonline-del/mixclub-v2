import React from 'react';
import styles from '../styles/global.module.css';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <h1 className={styles.tagline}>
        We transform your sound — from bedroom to billboard.
      </h1>
      <div className={styles.buttons}>
        <button>Enter The Lab</button>
        <button>Meet Prime</button>
      </div>
    </section>
  );
}
