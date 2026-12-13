import { Link } from 'react-router'

export function Masthead() {
  return (
    <header className="masthead">
      <div className="container masthead-row">
        <Link className="brand" to="/" aria-label="JobbyHand, на главную">
          JobbyHand
        </Link>
        <nav className="masthead-nav" aria-label="Основное">
          <Link to="/about-data">О данных</Link>
        </nav>
      </div>
    </header>
  )
}
