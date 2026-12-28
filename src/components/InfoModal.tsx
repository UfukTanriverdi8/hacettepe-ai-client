import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import DeerMark from './DeerMark'
import { AUTHOR, AUTHOR_GITHUB, AUTHOR_LINKEDIN, CONTACT_EMAIL, SOURCE_CODE } from '../credit'
import type { Language } from '../types'

interface InfoModalProps {
    open: boolean
    onClose: () => void
    language: Language
}

// The data text describes what the backend does (its app/sessions.py stores each exchange with an
// expiry date). Change it here, and in both READMEs, when that changes.
const TEXT = {
    TR: {
        title: 'Hakkında',
        close: 'Kapat',
        about: 'Hacettepe AI, Hacettepe Üniversitesi hakkındaki sorularınızı yanıtlayan bir yapay zeka asistanıdır. Öğrenciler, personel ve üniversiteyi merak eden herkes kullanabilir. Yanıtlarını Hacettepe kaynaklarına dayandırır, gerektiğinde güncel web sayfalarına da bakar.',
        dataTitle: 'Verileriniz',
        data: 'Sorularınız, yanıtlar ve geri bildirimleriniz asistanı geliştirmek için isim veya hesap bilgisi istenmeden, geçici olarak saklanır. Lütfen sohbete kişisel bilgi yazmayın.',
        contact: 'Sorularınız için:',
        role: 'Tasarlayan ve geliştiren',
        source: 'Arayüzün kaynak kodu',
    },
    EN: {
        title: 'About',
        close: 'Close',
        about: 'Hacettepe AI is an AI assistant that answers questions about Hacettepe University. Students, staff and anyone curious about the university can use it. It bases its answers on Hacettepe resources and checks live web pages when needed.',
        dataTitle: 'Your data',
        data: "Your questions, the answers and your feedback are stored temporarily to improve the assistant, without asking for your name or an account. Please don't type personal information into the chat.",
        contact: 'Questions:',
        role: 'Designed and developed by',
        source: 'Frontend source code',
    },
} satisfies Record<Language, Record<string, string>>

const focusRing = 'rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'

const CreditLink = ({ href, children }: { href: string; children: ReactNode }) => (
    <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={`font-medium underline underline-offset-3 transition-colors hover:text-primary ${focusRing}`}
    >
        {children}
    </a>
)

const InfoModal = ({ open, onClose, language }: InfoModalProps) => {
    const text = TEXT[language]

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) onClose()
            }}
        >
            <DialogContent
                closeLabel={text.close}
                aria-describedby={undefined}
                className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto p-5 sm:max-w-md"
            >
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                </DialogHeader>
                <p className="leading-relaxed text-muted-foreground sm:text-[15px]">{text.about}</p>
                <section className="flex flex-col gap-1.5 leading-relaxed text-muted-foreground">
                    <h3 className="text-[15px] font-medium text-foreground">{text.dataTitle}</h3>
                    <p>{text.data}</p>
                    <p>
                        {text.contact}{' '}
                        <a
                            href={`mailto:${CONTACT_EMAIL}`}
                            className={`font-medium break-words text-foreground hover:underline ${focusRing}`}
                        >
                            {CONTACT_EMAIL}
                        </a>
                    </p>
                </section>
                {/* A phone has no room for the name and the links side by side, so there the links go under
                    the name. */}
                <div className="flex items-center gap-3 border-t pt-4">
                    <DeerMark className="size-12 shrink-0 text-primary sm:size-8" />
                    <div className="flex flex-1 flex-col gap-1.5 text-[13px] sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-muted-foreground">
                            {text.role}
                            <span className="block text-base leading-tight font-semibold tracking-tight text-foreground">
                                {AUTHOR}
                            </span>
                        </p>
                        <div className="flex gap-3.5">
                            <CreditLink href={AUTHOR_GITHUB}>GitHub</CreditLink>
                            <CreditLink href={AUTHOR_LINKEDIN}>LinkedIn</CreditLink>
                        </div>
                    </div>
                </div>
                <div className="flex items-center justify-between gap-3 border-t pt-3.5 text-xs text-muted-foreground">
                    <a
                        href={SOURCE_CODE}
                        target="_blank"
                        rel="noreferrer"
                        className={`transition-colors hover:text-foreground ${focusRing}`}
                    >
                        {text.source}
                    </a>
                    <span className="whitespace-nowrap">
                        © 2026 <span className="max-sm:hidden">{AUTHOR} </span>· v{__APP_VERSION__}
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default InfoModal
