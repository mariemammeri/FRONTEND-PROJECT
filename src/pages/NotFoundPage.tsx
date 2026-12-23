import { Link } from 'react-router-dom';
import { Button } from '@/src/components/Button';

export function NotFoundPage() {
  return (
    <div className="py-20 text-center space-y-5 max-w-md mx-auto">
      <p className="text-xs tracking-widest uppercase text-[#666058] dark:text-[#A8A29A] tabular-nums">
        Erreur 404
      </p>
      <h1 className="font-serif text-4xl font-medium text-[#1A1918] dark:text-[#F3F1ED]">
        Page introuvable
      </h1>
      <p className="text-sm text-[#666058] dark:text-[#A8A29A] leading-relaxed">
        L’adresse demandée ne correspond à aucune section de votre bibliothèque.
      </p>
      <div className="pt-2">
        <Link to="/">
          <Button variant="primary">Retour à l’accueil</Button>
        </Link>
      </div>
    </div>
  );
}
