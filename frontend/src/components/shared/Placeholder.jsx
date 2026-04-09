import React from 'react';
import styles from './Placeholder.module.css';

/**
 * Composant de remplacement temporaire pour les pages non encore implémentées.
 */
const Placeholder = ({ title }) => {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{title || 'Page en construction'}</h1>
      <p className={styles.subtitle}>Cette page n'a pas encore été implémentée.</p>
    </div>
  );
};

export default Placeholder;
