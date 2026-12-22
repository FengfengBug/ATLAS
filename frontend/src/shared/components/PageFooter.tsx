import { Link } from 'react-router';
import { BrandMark } from './BrandMark';
import styles from './PageFooter.module.css';

export function PageFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <BrandMark size={22} tone="dark" />
        <span>ATLAS</span>
        <small>Shell Preview · 数据尚未接入</small>
      </div>
      <nav className={styles.links} aria-label="页脚导航">
        <Link to="/sources">数据与来源</Link>
        <Link to="/about">关于壳层</Link>
        <Link to="/">返回地球</Link>
      </nav>
    </footer>
  );
}
