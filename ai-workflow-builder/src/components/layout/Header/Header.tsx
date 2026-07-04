import React from 'react';
import styles from './Header.module.css';

export const Header: React.FC = () => {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>AI Workflow Builder</div>
      <div className={styles.user}>Admin</div>
    </header>
  );
};
