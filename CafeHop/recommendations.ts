import type {
  AIRecommendationItem,
  AIRecommendationRequest,
  Cafe,
} from '../types/cafe';

function getBudgetTarget(budget: AIRecommendationRequest['budget']): { min: number; max: number } {
  switch (budget) {
    case 'Under ₹200':
      return { min: 0, max: 350 };
    case '₹200–₹500':
      return { min: 250, max: 550 };
    case '₹500–₹1,000':
      return { min: 500, max: 1050 };
    case 'Above ₹1,000':
      return { min: 900, max: 5000 };
  }
}

function mapPurpose(purpose: AIRecommendationRequest['purpose']): string {
  switch (purpose) {
    case 'Studying':
      return 'Study';
    case 'Friends Hangout':
      return 'Friends';
    case 'Date':
      return 'Date';
    case 'Work':
      return 'Work';
    case 'Solo Visit':
      return 'Solo Visit';
  }
}

export function generateRuleBasedRecommendations(
  request: AIRecommendationRequest,
  cafes: Cafe[]
): AIRecommendationItem[] {
  const { min, max } = getBudgetTarget(request.budget);
  const targetPurpose = mapPurpose(request.purpose);
  const normalizedCity = request.city.trim().toLowerCase();

  const scored = cafes.map((cafe) => {
    let score = cafe.rating * 10;

    // City match
    const cityMatches =
      normalizedCity === 'other' ||
      normalizedCity === 'all cities' ||
      cafe.city.toLowerCase() === normalizedCity;

    if (cafe.city.toLowerCase() === normalizedCity) {
      score += 40;
    } else if (cityMatches) {
      score += 10;
    }

    // Budget match (estimatedPriceForTwo vs single-person spend)
    const perPerson = Math.round(cafe.estimatedPriceForTwo / 2);
    if (perPerson >= min * 0.6 && perPerson <= max) {
      score += 28;
    } else if (
      (request.budget === 'Under ₹200' && cafe.priceTier === 'Budget') ||
      (request.budget === '₹200–₹500' && cafe.priceTier !== 'Premium') ||
      (request.budget === '₹500–₹1,000' && cafe.priceTier !== 'Budget') ||
      (request.budget === 'Above ₹1,000' && cafe.priceTier === 'Premium')
    ) {
      score += 22;
    }

    // Purpose match
    if (cafe.purposes.includes(targetPurpose as Cafe['purposes'][number])) {
      score += 26;
    }

    // Ambience match
    if (
      cafe.ambienceTags.includes(request.ambience as Cafe['ambienceTags'][number]) ||
      (request.ambience === 'Peaceful' && cafe.ambienceTags.includes('Quiet'))
    ) {
      score += 24;
    }

    return { cafe, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const cityFiltered =
    normalizedCity !== 'other' && normalizedCity !== 'all cities'
      ? scored.filter((item) => item.cafe.city.toLowerCase() === normalizedCity)
      : scored;

  const pool = cityFiltered.length >= 2 ? cityFiltered : scored;

  return pool.slice(0, 3).map(({ cafe }) => {
    const matchingReasons: string[] = [];
    if (cafe.city.toLowerCase() === normalizedCity) {
      matchingReasons.push(`located in ${cafe.area}, ${cafe.city}`);
    } else {
      matchingReasons.push(`a top pick from our ${cafe.city} demo collection`);
    }

    if (cafe.purposes.includes(targetPurpose as Cafe['purposes'][number])) {
      matchingReasons.push(`tailored for ${request.purpose.toLowerCase()}`);
    }

    if (
      cafe.ambienceTags.includes(request.ambience as Cafe['ambienceTags'][number]) ||
      (request.ambience === 'Peaceful' && cafe.ambienceTags.includes('Quiet'))
    ) {
      matchingReasons.push(`offers a ${request.ambience.toLowerCase()} atmosphere`);
    }

    const perPerson = Math.round(cafe.estimatedPriceForTwo / 2);
    matchingReasons.push(`fits around ₹${perPerson} per person (${cafe.priceRangeLabel} for two)`);

    const offerNote = cafe.offer
      ? ` Active deal: ${cafe.offer.headline} (${cafe.offer.offerType}, code ${cafe.offer.code}).`
      : '';

    return {
      cafeId: cafe.id,
      cafeName: cafe.name,
      estimatedPrice: cafe.priceRangeLabel,
      rating: cafe.rating,
      location: `${cafe.area}, ${cafe.city}`,
      reason: `${cafe.name} (${cafe.venueType === 'Restaurant' ? cafe.cuisine || cafe.category : cafe.category}) stands out because it is ${matchingReasons.join(', ')}. Highlights include ${cafe.popularMenu[0]?.name ?? 'signature dishes'}.${offerNote}`,
    };
  });
}
