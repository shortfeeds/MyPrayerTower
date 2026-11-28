import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const q = (req.nextUrl.searchParams.get('q') || '').trim();
        if (!q || q.length < 2) {
            return NextResponse.json({ success: true, results: [] });
        }

        const paragraphs = await (db as any).catechismParagraph
            .findMany({
                where: {
                    content: { contains: q, mode: 'insensitive' },
                },
                take: 8,
                orderBy: { number: 'asc' },
                select: {
                    id: true,
                    number: true,
                    content: true,
                },
            })
            .catch(() => []);

        return NextResponse.json({
            success: true,
            query: q,
            results: paragraphs.map((p: any) => ({
                id: p.id,
                citation: `CCC §${p.number}`,
                number: p.number,
                content: p.content,
            })),
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, results: [], message: error?.message || 'Error' }, { status: 500 });
    }
}
