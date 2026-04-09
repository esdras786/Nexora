import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import styles from './KPICard.module.css';
import { useEffect, useState } from 'react';

// Animation simple de compteur
const useCounter = (end, duration = 1500) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(progress * end);
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return count;
};

const KPICard = ({ title, value, icon, delta, subtext, format = 'number', progress = null, delay = 0 }) => {
  const animatedValue = useCounter(value);
  
  const displayValue = format === 'currency' 
     ? Math.floor(animatedValue).toLocaleString() + ' €'
     : format === 'percent'
       ? animatedValue.toFixed(1) + ' %'
       : Math.floor(animatedValue).toLocaleString();

  return (
    <motion.div 
      className={styles.card}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -2, boxShadow: 'var(--shadow-md)' }}
    >
      <div className={styles.header}>
        <div className={styles.iconWrapper}>{icon}</div>
        {delta !== undefined && (
          <div className={`${styles.delta} ${delta >= 0 ? styles.positive : styles.negative}`}>
            {delta >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {Math.abs(delta)}{delta % 1 !== 0 ? '%' : ''}
          </div>
        )}
      </div>
      
      <h3 className={styles.title}>{title}</h3>
      <div className={styles.value}>{displayValue}</div>
      {subtext && <div className={styles.subtext}>{subtext}</div>}

      {progress !== null && (
        <div className={styles.progressTrack}>
           <motion.div 
              className={styles.progressFill}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: delay + 0.5 }}
           />
        </div>
      )}
    </motion.div>
  );
};

export default KPICard;
