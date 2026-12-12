import OpenAI from "openai"
import { StructuredBrief } from "./anthropic"

const SIZE_MAP: Record<StructuredBrief['aspectRatio'], '1024x1024' | '1536x1024' | '1024x1536'> = {
    square: '1024x1024',
    landscape: '1536x1024',
    portrait: '1024x1536'
}

const openai = new OpenAI()

// OpenAI retires image models regularly, so the model name lives in an env var.
// gpt-image-1 was shut down Oct 23, 2026.
const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-flare'
export async function generateImage(brief:StructuredBrief): Promise<string> {
    const stylePrefix = brief.contentClass === 'photo'
    ? 'A high quality photograph: '
    : 'A polished illustrated artwork: '

    let result


    try {
        result = await openai.images.generate({
            model: IMAGE_MODEL,
            prompt: stylePrefix + brief.prompt,
            size: SIZE_MAP[brief.aspectRatio],
        })
    } catch (err: unknown) {
        const status = (err as { status?: number})?.status
        const message = err instanceof Error ? err.message : ''
        if(status === 403 || /verif/i.test(message)) {
            throw new Error(
                'OpenAI rejected this request, likely because organization ' +
                `verification for ${IMAGE_MODEL} has not been completed yet. ` +
                'Check platform.openai.com under Organization settings.'
            )
        }
        throw err
    }
     const b64 = result.data?.[0]?.b64_json;
    if (!b64) {
        throw new Error('OpenAI did not return image data')
    }

    return `data:image/png;base64,${b64}`
}
