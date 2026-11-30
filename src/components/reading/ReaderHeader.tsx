import { BackButton } from "../navigation/BackButton";
import { ReadingProgress } from "./ReadingProgress";
import "./reading.css";

/**
 * Penpot ReaderHeader — BackButton · publication + title · time left · ReadingProgress.
 * No action buttons: preferences, highlights and bookmark live in the ReadingToolbar next to the text
 * (and "Add to collection" in the ReaderFooter), so the header doesn't repeat them.
 */
interface ReaderHeaderProps {
  publication: string;
  title: string;
  progress: number;
  timeLeft: string;
  backTo: string;
  backLabel: string;
}

export function ReaderHeader({ publication, title, progress, timeLeft, backTo, backLabel }: ReaderHeaderProps) {
  return (
    <header className="reader-header">
      <div className="reader-header__bar">
        <BackButton to={backTo} label={backLabel} />
        <div className="reader-header__context" aria-hidden="true">
          <span className="overline">{publication}</span>
          <span className="type-label-sm reader-header__title">{title}</span>
        </div>
        <div className="reader-header__actions">
          <span className="type-caption reader-header__time">{timeLeft}</span>
        </div>
      </div>
      <ReadingProgress value={progress} />
    </header>
  );
}
