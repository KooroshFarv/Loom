import { NextRequest, NextResponse } from "next/server";
import { structureBrief } from "@/lib/anthropic";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(request: NextRequest) {
    try {
        const { brief } = await request.json();

        if (!brief || typeof brief !== 'string' || brief.trim().length < 3) {
            return NextResponse.json(
                { error: 'Describe what you want to generate.' },
                { status: 400 }
            );
        }

        if (brief.length > 500) {
            return NextResponse.json(
                { error: 'Keep the brief under 500 characters.' },
                { status: 400 }
            );
        }

        // One run of the pipeline counts here, at the first step.
        const limit = checkRateLimit(getClientIp(request.headers));
        if (!limit.ok) {
            return NextResponse.json(
                { error: `Demo limit reached. Try again in about ${limit.retryAfterMin} minutes.` },
                { status: 429 }
            );
        }

        const structured = await structureBrief(brief);
        return NextResponse.json({ structured });
    } catch (err) {
        console.error(err);
        const message = err instanceof Error ? err.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}