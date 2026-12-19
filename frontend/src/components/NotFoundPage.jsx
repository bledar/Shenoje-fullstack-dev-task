import { Link } from '@tanstack/react-router';
import { EmptyState } from './states.jsx';

export default function NotFoundPage() {
  return (
    <EmptyState title="Kjo faqe nuk ekziston">
      <Link to="/notes" className="text-brand-700 hover:underline">
        Kthehu te shënimet e mia
      </Link>
    </EmptyState>
  );
}
