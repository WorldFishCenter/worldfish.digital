import CountriesIndexClient from '@/components/sections/CountriesIndexClient';
import { buildCountryMarkers } from '@/components/sections/countryMarkers';
import { getCountries } from '@/lib/portfolio';
import { DEFAULT_METADATA } from '@/lib/constants';

export const metadata = {
    ...DEFAULT_METADATA,
    title: 'Countries - WorldFish Digital',
};

export default function CountriesPage() {
    const countries = getCountries();

    // Alphabetical, with Global first: it is a scope, not a place, so it has no position in
    // the alphabet a reader would look for it in. Unsorted, this list came out in the order
    // records happened to be created.
    const ordered = [...countries].sort((a, b) => {
        if (a.slug === 'global') return -1;
        if (b.slug === 'global') return 1;
        return a.name.localeCompare(b.name);
    });

    return <CountriesIndexClient countries={ordered} markers={buildCountryMarkers(countries)} />;
}
