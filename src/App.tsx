import Header from './components/Header'
import ChatConversations from './components/ChatConversations'
import ChatInput, { type ChatInputHandle } from './components/ChatInput'
import DeerMark from './components/DeerMark'
import InfoModal from './components/InfoModal'
import NewChatDialog from './components/NewChatDialog'
import LoadingScreen from './components/LoadingScreen'
import ConfigErrorScreen from './components/ConfigErrorScreen'
import { TooltipProvider } from '@/components/ui/tooltip'
import { loadConfig } from './config'
import { useLogoFlight } from './hooks/useLogoFlight'
import { useSettings } from './hooks/useSettings'
import { useState, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.min.css'
import { AUTHOR, AUTHOR_LINKEDIN } from './credit'
import { EXAMPLE_COUNT, EXAMPLE_POOL, pickRandom } from './exampleQuestions'
import { recoverInterrupted } from './streamOutcome'
import type { AppConfig, Message } from './types'

const App = () => {
    const { theme, setTheme, language, setLanguage } = useSettings()
    const [infoOpen, setInfoOpen] = useState(false)
    const [newChatOpen, setNewChatOpen] = useState(false)
    const chatInputRef = useRef<ChatInputHandle>(null)
    // Both languages are drawn once per page load, so switching the UI language shows that
    // language's set without reshuffling the chips on every toggle.
    const [examples] = useState(() => ({
        EN: pickRandom(EXAMPLE_POOL.EN, EXAMPLE_COUNT),
        TR: pickRandom(EXAMPLE_POOL.TR, EXAMPLE_COUNT),
    }))

    const [chatHistory, setChatHistory] = useState<Message[]>(() => {
        // Retrieve chat history from localStorage or default to []. A history saved mid-stream
        // holds an answer whose request died with the page; recoverInterrupted flags it instead of
        // leaving it cycling "thinking" or passing for a finished short answer.
        const savedChatHistory = localStorage.getItem('chatHistory')
        return savedChatHistory ? recoverInterrupted(JSON.parse(savedChatHistory)) : []
    })

    useEffect(() => {
        // Store chat history in localStorage when it changes
        localStorage.setItem('chatHistory', JSON.stringify(chatHistory))
    }, [chatHistory])

    const [sessionId, setSessionId] = useState<string | null>(() => localStorage.getItem('session_id'))

    const startNewChat = () => {
        setChatHistory([])
        setSessionId(null)
        localStorage.removeItem('session_id')
    }

    const hasChat = chatHistory.length > 0
    const { homeRef, headerRef, logoRef, docked } = useLogoFlight(hasChat)

    const [config, setConfig] = useState<AppConfig | null>(null)
    const [configError, setConfigError] = useState<unknown>(null)
    const [configRetryToken, setConfigRetryToken] = useState(0)

    useEffect(() => {
        let cancelled = false
        setConfigError(null)
        loadConfig()
            .then((c) => {
                if (!cancelled) setConfig(c)
            })
            .catch((e) => {
                if (!cancelled) setConfigError(e)
            })
        return () => {
            cancelled = true
        }
    }, [configRetryToken])

    const retryConfig = () => setConfigRetryToken((prev) => prev + 1)

    if (configError) {
        return <ConfigErrorScreen onRetry={retryConfig} />
    }

    if (!config) {
        return <LoadingScreen language={language} />
    }

    const tr = language === 'TR'

    // One tree for both states, so ChatInput never remounts: it holds the in-flight request and
    // its loading flag, and a remount on the first question would drop both mid-stream. Instead
    // the spacers around the composer give their height to the conversation as it fills in,
    // which is what slides the composer from the middle of the page to the bottom.
    const grow = (value: number) => ({ flexGrow: value })

    return (
        <TooltipProvider delayDuration={400}>
            <div className="flex h-dvh flex-col bg-background text-foreground">
                <Header
                    language={language}
                    setLanguage={setLanguage}
                    theme={theme}
                    setTheme={setTheme}
                    hasChat={hasChat}
                    onNewChat={() => setNewChatOpen(true)}
                    onInfoClick={() => setInfoOpen(true)}
                    logoSpotRef={headerRef}
                    logoRef={logoRef}
                    logoDocked={docked}
                />
                {/* A long question can outgrow a small screen's empty chat, which then scrolls. A chat has its own
                    scroller. */}
                <main
                    className={`flex min-h-0 flex-1 flex-col pb-[env(safe-area-inset-bottom)] ${hasChat ? '' : 'overflow-y-auto'}`}
                >
                    <div
                        aria-hidden="true"
                        style={grow(hasChat ? 0 : 1)}
                        className="basis-0 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none"
                    />
                    <ChatConversations
                        chatHistory={chatHistory}
                        language={language}
                        feedbackUrl={config.feedbackUrl}
                        style={grow(hasChat ? 1 : 0)}
                    />
                    {/* Collapses by animating its grid row from 1fr to 0fr, which a height transition
                cannot do for content of unknown height. */}
                    <div
                        aria-hidden={hasChat}
                        className={`grid transition-[grid-template-rows,opacity] duration-400 ease-out motion-reduce:transition-none ${hasChat ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'}`}
                    >
                        <div className="overflow-hidden">
                            <div className="flex flex-col items-center gap-3 px-4 pb-6 text-center [@media(max-height:26rem)]:gap-2 [@media(max-height:26rem)]:pb-3">
                                <span
                                    ref={homeRef}
                                    className={`size-14 [@media(max-height:26rem)]:size-7 ${docked ? 'invisible' : ''}`}
                                >
                                    <DeerMark className="size-full text-primary" />
                                </span>
                                <h2 className="text-2xl font-medium tracking-tight text-balance">
                                    {tr
                                        ? 'Merhaba! Bugün size nasıl yardımcı olabilirim?'
                                        : 'Hello! How can I help you today?'}
                                </h2>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {examples[language].map((question, i) => (
                                        <button
                                            key={question}
                                            type="button"
                                            disabled={hasChat}
                                            onClick={() => chatInputRef.current?.setValueAndFocus(question)}
                                            style={{ '--chip-delay': `${200 + i * 90}ms` } as CSSProperties}
                                            className="example-chip rounded-full border px-3 py-2 text-sm transition-colors hover:bg-muted"
                                        >
                                            {question}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="mx-auto w-full max-w-3xl shrink-0 px-4">
                        <ChatInput
                            ref={chatInputRef}
                            language={language}
                            chatHistory={chatHistory}
                            setChatHistory={setChatHistory}
                            sessionId={sessionId}
                            setSessionId={setSessionId}
                            chatUrl={config.chatUrl}
                        />
                        <p className="px-2 pt-2 pb-3 text-center text-xs text-muted-foreground">
                            {tr
                                ? 'hacettepe ai hata yapabilir, önemli bilgileri resmi kaynaklardan doğrulayın'
                                : 'hacettepe ai can make mistakes, check important details against official resources'}
                            {' · '}
                            <button
                                type="button"
                                onClick={() => setInfoOpen(true)}
                                className="rounded-sm font-medium underline underline-offset-3 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                            >
                                {tr ? 'Verileriniz' : 'Your data'}
                            </button>
                        </p>
                    </div>
                    <div
                        aria-hidden="true"
                        style={grow(hasChat ? 0 : 1.4)}
                        className="basis-0 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none"
                    />
                    {/* Collapses with the greeting, so a chat gets the height back. A phone on its side
                        has no room for it. */}
                    <div
                        aria-hidden={hasChat}
                        className={`grid shrink-0 transition-[grid-template-rows,opacity] [@media(max-height:26rem)]:hidden duration-400 ease-out motion-reduce:transition-none ${hasChat ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'}`}
                    >
                        <p className="overflow-hidden text-center text-[13px] text-muted-foreground">
                            <span className="block px-4 pt-2 pb-5">
                                {tr ? 'Geliştiren: ' : 'Developed by '}
                                <a
                                    href={AUTHOR_LINKEDIN}
                                    target="_blank"
                                    rel="noreferrer"
                                    tabIndex={hasChat ? -1 : undefined}
                                    className="rounded-sm font-medium text-foreground underline-offset-3 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                                >
                                    {AUTHOR}
                                </a>
                            </span>
                        </p>
                    </div>
                </main>
                <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} language={language} />
                <NewChatDialog
                    open={newChatOpen}
                    onOpenChange={setNewChatOpen}
                    onConfirm={startNewChat}
                    language={language}
                />
                <ToastContainer />
            </div>
        </TooltipProvider>
    )
}

export default App
