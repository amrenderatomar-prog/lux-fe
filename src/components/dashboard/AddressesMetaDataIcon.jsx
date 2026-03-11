export function MetaIcon ({svg, alt, className}) {
    return (
        <img src={svg} alt={alt || "icon"} className={className} />
    )
}