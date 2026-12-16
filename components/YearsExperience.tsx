'use client';

import { useEffect, useState } from 'react';
import { yearsExperience } from '@/lib/experience';

/**
 * "7+", going up by itself each mid-April. `built` is the number when the site
 * was last built, which is what search engines read; the visitor's own clock
 * corrects it if the date has gone past since.
 */
export default function YearsExperience({ built }: { built: number }) {
    const [years, setYears] = useState(built);
    useEffect(() => setYears(yearsExperience()), []);
    return <>{years}+</>;
}
