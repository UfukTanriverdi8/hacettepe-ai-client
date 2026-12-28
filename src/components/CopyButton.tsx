import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'react-toastify'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { toPlainText } from '../copyText'
import type { Language } from '../types'

const LABELS = {
    TR: {
        copy: 'Kopyala',
        copied: 'Kopyalandı',
        failed: 'Yanıt kopyalanamadı. Metni seçip kopyalayabilirsiniz.',
    },
    EN: {
        copy: 'Copy',
        copied: 'Copied',
        failed: "Couldn't copy the answer. You can select the text instead.",
    },
} satisfies Record<Language, Record<string, string>>

const COPIED_MS = 2000

const CopyButton = ({ markdown, language }: { markdown: string; language: Language }) => {
    // Counts copies, so a second click while the check mark shows starts its two seconds again.
    const [copies, setCopies] = useState(0)
    const copied = copies > 0
    const text = LABELS[language]
    const label = copied ? text.copied : text.copy

    useEffect(() => {
        if (!copies) return
        const timer = setTimeout(() => setCopies(0), COPIED_MS)
        return () => clearTimeout(timer)
    }, [copies])

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(toPlainText(markdown))
            setCopies((n) => n + 1)
        } catch (err) {
            console.error('Copy failed:', err)
            toast.error(text.failed, { position: 'top-center', className: 'custom-toast' })
        }
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={label}
                    onClick={handleCopy}
                    className="size-8 text-muted-foreground"
                >
                    {copied ? <Check /> : <Copy />}
                </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    )
}

export default CopyButton
