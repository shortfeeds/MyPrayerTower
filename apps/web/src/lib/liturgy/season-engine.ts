export interface LiturgicalAutopilotState {
    season: 'Advent' | 'Christmas' | 'Lent' | 'Easter' | 'Ordinary Time';
    adventWeek: number | null;
    stAndrewNovenaDay: number | null;
    oAntiphonTitle: string | null;
    feastBanner: {
        title: string;
        ctaLabel: string;
        ctaHref: string;
    } | null;
}

const MAJOR_FEASTS: Record<string, { title: string; ctaLabel: string; ctaHref: string }> = {
    '11-29': { title: 'First Sunday of Advent — Light Week 1 (Hope) on the Advent Wreath', ctaLabel: 'Open Advent Wreath', ctaHref: '/advent-wreath' },
    '11-30': { title: 'St. Andrew Christmas Novena Begins Today — Pray 15x Daily', ctaLabel: 'Pray Christmas Novena', ctaHref: '/christmas-novena' },
    '12-08': { title: 'Solemnity of the Immaculate Conception — Holy Day of Obligation', ctaLabel: 'Light Feast Candle', ctaHref: '/liturgical-calendar' },
    '12-12': { title: 'Feast of Our Lady of Guadalupe — Pray the Family Rosary', ctaLabel: 'Join Rosary Room', ctaHref: '/rosary/room' },
    '12-17': { title: 'O Sapientia — The 7 Great O Antiphons Begin Today', ctaLabel: 'Pray O Antiphons', ctaHref: '/christmas-novena' },
    '12-24': { title: 'Christmas Eve — Pray the Family Nativity Crèche & Tree Blessing', ctaLabel: 'Open Home Blessing', ctaHref: '/christmas-blessings' },
    '12-25': { title: 'The Nativity of the Lord (Christmas) — Merry & Blessed Christmas!', ctaLabel: 'Christmas Carols & Mass', ctaHref: '/christmas-carols' },
    '01-01': { title: 'Solemnity of Mary, Mother of God — Holy Day of Obligation', ctaLabel: 'Offer New Year Mass', ctaHref: '/mass-offerings' },
    '01-06': { title: 'Epiphany of the Lord — Pray the 20+C+M+B+26 House Chalk Blessing', ctaLabel: 'Epiphany Blessing', ctaHref: '/christmas-blessings' },
};

export function resolveLiturgicalAutopilot(now = new Date()): LiturgicalAutopilotState {
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const mmdd = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    let season: LiturgicalAutopilotState['season'] = 'Ordinary Time';
    let adventWeek: number | null = null;
    let stAndrewNovenaDay: number | null = null;
    let oAntiphonTitle: string | null = null;

    if ((month === 11 && day >= 29) || (month === 12 && day <= 24)) {
        season = 'Advent';
        if (month === 11 || day <= 5) adventWeek = 1;
        else if (day <= 12) adventWeek = 2;
        else if (day <= 19) adventWeek = 3;
        else adventWeek = 4;

        if (month === 11 && day === 30) stAndrewNovenaDay = 1;
        else if (month === 12 && day <= 24) stAndrewNovenaDay = day + 1;

        const antiphons: Record<number, string> = {
            17: 'O Sapientia',
            18: 'O Adonai',
            19: 'O Radix Jesse',
            20: 'O Clavis David',
            21: 'O Oriens',
            22: 'O Rex Gentium',
            23: 'O Emmanuel',
        };
        if (month === 12 && antiphons[day]) oAntiphonTitle = antiphons[day];
    } else if ((month === 12 && day >= 25) || (month === 1 && day <= 12)) {
        season = 'Christmas';
    } else if (month === 3 || (month === 2 && day >= 17)) {
        season = 'Lent';
    } else if (month === 4 || (month === 5 && day <= 24)) {
        season = 'Easter';
    }

    const feastBanner =
        MAJOR_FEASTS[mmdd] ||
        (season === 'Advent'
            ? {
                  title: `Advent Week ${adventWeek || 1} — Prepare the Way of the Lord`,
                  ctaLabel: 'Light Advent Wreath',
                  ctaHref: '/advent-wreath',
              }
            : season === 'Christmas'
            ? {
                  title: '12 Days of Christmas — Bless Your Home & Join the Christmas Mass Roll',
                  ctaLabel: 'Christmas Blessings',
                  ctaHref: '/christmas-blessings',
              }
            : null);

    return { season, adventWeek, stAndrewNovenaDay, oAntiphonTitle, feastBanner };
}
