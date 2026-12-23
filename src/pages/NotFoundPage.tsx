import { Link } from 'react-router-dom';
import { Button } from '@/src/components/Button';

export function NotFoundPage() {
  return (
    <div className="py-20 text-center space-y-5 max-w-md mx-auto">
      <p className="text-xs tracking-widest uppercase text-[#5F6661] dark:text-[#9FA8A1] tabular-nums">
        Erreur 404
      </p>
      <h1 className="font-serif text-4xl font-medium">Page introuvable</h1>
      <p className="text-sm text-[#5F6661] dark:text-[#9FA8A1] leading-relaxed">
        L’adresse demandée ne correspond à aucune section de FrigoZéro.
      </p>
      <div className="pt-2">
        <Link to="/">
          <Button variant="primary">Retour à l’accueil</Button>
        </Link>
      </div>
    </div>
  );
}
