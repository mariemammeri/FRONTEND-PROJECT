import { useState } from 'react';
import type { Recipe } from '@/src/types/fridge';

interface RecipeVisualProps {
  recipe: Pick<Recipe, 'title' | 'prepMinutes' | 'difficulty' | 'imageUrl' | 'tone'>;
  className?: string;
}

const TONE_MAP: Record<Recipe['tone'], { bg: string; text: string; muted: string; rule: string }> = {
  forest: {
    bg: 'bg-[#1E4D3B]',
    text: 'text-[#F5F7F5]',
    muted: 'text-[#C2DBD0]',
    rule: 'border-[#396C58]',
  },
  sage: {
    bg: 'bg-[#355246]',
    text: 'text-[#F4F6F4]',
    muted: 'text-[#C6D8D0]',
    rule: 'border-[#507062]',
  },
  slate: {
    bg: 'bg-[#2C3733]',
    text: 'text-[#F3F5F4]',
    muted: 'text-[#BECAC5]',
    rule: 'border-[#495752]',
  },
  amber: {
    bg: 'bg-[#4B3A26]',
    text: 'text-[#F7F3EE]',
    muted: 'text-[#DBCBB6]',
    rule: 'border-[#6E563B]',
  },
};

export function RecipeVisual({ recipe, className = '' }: RecipeVisualProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(recipe.imageUrl) && !imgError;
  const tone = TONE_MAP[recipe.tone] ?? TONE_MAP.forest;

  if (showImage) {
    return (
      <div
        className={`aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#EAECE9] dark:bg-[#1F2521] border border-[#E2E6E1] dark:border-[#262C28] ${className}`}
      >
        <img
          src={recipe.imageUrl}
          alt={recipe.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`aspect-[4/3] w-full rounded-sm ${tone.bg} p-5 flex flex-col justify-between ${className}`}
    >
      <div className={`border-b ${tone.rule} pb-2 flex items-center justify-between text-xs ${tone.muted}`}>
        <span>Recette anti-gaspi</span>
        <span className="tabular-nums">{recipe.prepMinutes} min</span>
      </div>
      <p className={`font-serif text-xl font-medium leading-snug line-clamp-2 ${tone.text}`}>
        {recipe.title}
      </p>
      <p className={`text-xs ${tone.muted}`}>{recipe.difficulty}</p>
    </div>
  );
}
