import { Info, Plus } from 'lucide-react'
import type { ReactNode, RefObject } from 'react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import DeerMark from './DeerMark'
import SettingsMenu from './SettingsMenu'
import type { Language, ThemePreference } from '../types'

interface HeaderProps {
    language: Language
    setLanguage: (language: Language) => void
    theme: ThemePreference
    setTheme: (theme: ThemePreference) => void
    hasChat: boolean
    onNewChat: () => void
    onInfoClick: () => void
    // From useLogoFlight: the logo's spot here, the logo itself, and whether it is showing.
    logoSpotRef: RefObject<HTMLSpanElement>
    logoRef: RefObject<HTMLSpanElement>
    logoDocked: boolean
}

const IconButton = ({
    label,
    onClick,
    children,
}: {
    label: string
    onClick: () => void
    children: ReactNode
}) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <Button
                variant="ghost"
                size="icon"
                aria-label={label}
                onClick={onClick}
                className="size-10 text-muted-foreground"
            >
                {children}
            </Button>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
    </Tooltip>
)

const Header = ({
    language,
    setLanguage,
    theme,
    setTheme,
    hasChat,
    onNewChat,
    onInfoClick,
    logoSpotRef,
    logoRef,
    logoDocked,
}: HeaderProps) => {
    const tr = language === 'TR'

    return (
        <header className="flex shrink-0 items-center justify-between py-2 pr-2.5 pl-4 sm:pr-3.5 sm:pl-5">
            <div className="flex items-center">
                {/* On an empty chat the logo is above the greeting, so its spot here closes up. */}
                <span
                    ref={logoSpotRef}
                    className={`h-7 transition-[width] duration-500 ease-out motion-reduce:transition-none ${hasChat ? 'w-9' : 'w-0'}`}
                >
                    <span
                        ref={logoRef}
                        className={`pointer-events-none relative z-10 block size-7 origin-top-left ${logoDocked ? '' : 'invisible'}`}
                    >
                        <DeerMark className="size-full text-primary" />
                    </span>
                </span>
                <h1 className="text-xl font-semibold tracking-tight">
                    hacettepe <span className="text-primary">ai</span>
                </h1>
            </div>
            <div className="flex items-center gap-0.5">
                {/* Nothing to clear on an empty chat, so the button only appears once there is. */}
                {hasChat && (
                    <IconButton label={tr ? 'Yeni sohbet' : 'New chat'} onClick={onNewChat}>
                        <Plus className="size-5" />
                    </IconButton>
                )}
                <SettingsMenu
                    theme={theme}
                    setTheme={setTheme}
                    language={language}
                    setLanguage={setLanguage}
                />
                <IconButton label={tr ? 'Hakkında' : 'About'} onClick={onInfoClick}>
                    <Info className="size-5" />
                </IconButton>
            </div>
        </header>
    )
}

export default Header
