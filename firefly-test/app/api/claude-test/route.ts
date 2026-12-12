import { NextResponse } from "next/server";
import { structureBrief } from "@/lib/anthropic";

// Local testing only. In production this would let anyone spend Claude credits.
export async function GET() {
    if (process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const result = await structureBrief('a big house in the jungle')
    return NextResponse.json(result)
}
