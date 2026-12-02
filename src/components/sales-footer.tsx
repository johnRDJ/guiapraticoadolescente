import { Link } from "@tanstack/react-router";

export function SalesFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="footer-name">Annie Vasconcelos</p>
        <nav className="footer-nav" aria-label="Informações legais e suporte">
          <span className="footer-nav__item">
            <span className="footer-nav__link">Termos de Uso</span>
          </span>
          <span className="footer-nav__item">
            <span className="footer-nav__dot" aria-hidden="true">•</span>
            <Link to="/politica-de-privacidade" className="footer-nav__link" suppressHydrationWarning>
              Política de Privacidade
            </Link>
          </span>
          <span className="footer-nav__item">
            <span className="footer-nav__dot" aria-hidden="true">•</span>
            <Link
              to="/politica-de-privacidade"
              hash="preferencias-de-privacidade"
              className="footer-nav__link"
              suppressHydrationWarning
            >
              Preferências de privacidade
            </Link>
          </span>
          <span className="footer-nav__item">
            <span className="footer-nav__dot" aria-hidden="true">•</span>
            <span className="footer-nav__link">Suporte</span>
          </span>
        </nav>
        <hr className="footer-divider" />
        <p className="ethical-note">
          <strong>Aviso Legal &amp; Ético:</strong> Este é um material educacional
          destinado a psicólogos, terapeutas, profissionais e estudantes de
          Psicologia. Não substitui formação, supervisão clínica ou avaliação
          individualizada. O material não oferece diagnóstico, tratamento ou
          garantia de resultados clínicos.
        </p>
      </div>
    </footer>
  );
}
