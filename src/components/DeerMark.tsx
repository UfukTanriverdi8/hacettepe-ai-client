// One side of the head: antler as a stroke, face and ear as a fill. Drawn twice, once mirrored.
const HalfHead = () => (
    <>
        <path
            d="M1.7 23.5C2.3 18.3 9.2 18.8 9.2 9.2M8.7 14.5C12.1 14.3 13.9 12.5 14.2 9.9M5.7 17.8C4.3 16.3 3.9 13.9 4.1 11.4"
            strokeWidth={2.5}
        />
        <path
            d="M-.1 21C2.3 21 3.9 22 4.6 23.5C6.9 23.4 9 22.8 10.9 21.8C10.5 26 8 28.7 4.3 29C4 32.5 3 34.5 3 39H-.1Z"
            fill="var(--background)"
            stroke="none"
        />
    </>
)

// The logo: an "h" standing as a deer, in a bubble with one sharp corner like the question pill's.
// The bubble takes currentColor (red, or muted while an answer is pending) and the deer takes the
// page background, so it reads as cut out in both themes. public/favicon.svg holds the same paths
// with a white deer; change them together.
const DeerMark = ({ className }: { className?: string }) => (
    <svg
        viewBox="3 3 58 58"
        fill="none"
        stroke="var(--background)"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
    >
        <path
            d="M21 3H43C54 3 61 10 61 21V43C61 54 54 61 43 61H8.5C5.2 61 3 58.8 3 55.5V21C3 10 10 3 21 3Z"
            fill="currentColor"
            stroke="none"
        />
        <g transform="translate(28.5 0)">
            <HalfHead />
        </g>
        <g transform="translate(28.5 0) scale(-1 1)">
            <HalfHead />
        </g>
        <path d="M28.5 37V52M28.5 47C28.5 41.7 32.3 39.3 37.5 39.3S46.5 42.2 46.5 48V52" strokeWidth={6} />
    </svg>
)

export default DeerMark
