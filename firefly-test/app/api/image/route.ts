import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/openai";
import type { StructuredBrief } from "@/lib/anthropic";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(request: NextRequest) {
    try {
        // Separate counter so the image endpoint can't be called on its own in a loop.
        const limit = checkRateLimit('image:' + getClientIp(request.headers));
        if (!limit.ok) {
            return NextResponse.json(
                { error: `Demo limit reached. Try again in about ${limit.retryAfterMin} minutes.` },
                { status: 429 }
            );
        }

        const structured: StructuredBrief = await request.json();

        if (!structured?.prompt) {
            return NextResponse.json(
                { error: 'Missing structured brief.' },
                { status: 400 }
            );
        }

        const imageUrl = await generateImage(structured);
        return NextResponse.json({ imageUrl });
    } catch (err) {
        console.error(err);
        const message = err instanceof Error ? err.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}