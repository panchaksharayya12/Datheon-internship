import { ExternalLink } from 'lucide-react';
import { APP_NAME, DEVELOPER } from '../utils/constants.js';

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <span>
          {APP_NAME} · Built with React, Vite &amp; Chart.js · Data stored locally in your browser
        </span>
        <span>
          Developed by{' '}
          <a
            href={DEVELOPER.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            {DEVELOPER.name}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </span>
      </div>
    </footer>
  );
}
