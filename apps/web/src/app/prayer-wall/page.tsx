import { getPrayerRequests } from '@/app/actions/prayer';
import { getUserFromCookie } from '@/lib/auth';
import PrayerWallClient from '@/components/features/PrayerWallClient';

export const dynamic = 'force-dynamic';

export default async function PrayerWallPage() {
    const [{ prayers }, user] = await Promise.all([
        getPrayerRequests(1, 20),
        getUserFromCookie(),
    ]);

    return <PrayerWallClient initialPrayers={prayers} currentUserId={user?.id} />;
}
