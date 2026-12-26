// "Let's talk" jumps to the contact panel in the footer, which is on every page.
export default function TalkLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <a href="#contact" onClick={onClick} className={`btn-slip ${className ?? ""}`} data-cursor="Talk">
      Let&apos;s talk
    </a>
  );
}
