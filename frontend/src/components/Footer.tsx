import { Link } from 'react-router'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="brand" to="/">
            JobbyHand
          </Link>
          <p>Смета на разовые услуги. Источники: Авито, Профи.ру, Яндекс Услуги.</p>
        </div>
        <p className="footer-note">
          Мы не оказываем услуги, не берём оплату и не ведём переписку. Цену и условия задаёт
          площадка.
        </p>
        <nav className="footer-links" aria-label="Документы">
          <Link to="/about-data">О данных</Link>
          <Link to="/terms">Условия</Link>
          <Link to="/privacy">Политика</Link>
        </nav>
      </div>
    </footer>
  )
}
