import type { ContentType } from "../../data/types";
import { IconButton } from "../actions/IconButton";
import { Icon } from "../brand/Icon";
import { AuthorMetadata, ContentTypeBadge } from "../content/meta";
import "./reading.css";

interface QuoteHighlightCardProps {
  /** The highlighted passage, shown in the reading face. */
  quote: string;
  /** Kind of piece the passage comes from (ContentTypeBadge). */
  type: ContentType;
  author: string;
  initials: string;
  publication: string;
  /** The reader's note. When present the card is Type = With note. */
  note?: string;
  onShare?: () => void;
  onMore?: () => void;
}

/**
 * QuoteHighlightCard — Type: Default · With note. Code-only: not in the Penpot UI Kit yet.
 * Quote mark + ContentTypeBadge · honey highlight rule + passage · optional note · AuthorMetadata source + share/more IconButtons.
 */
export function QuoteHighlightCard({ quote, type, author, initials, publication, note, onShare, onMore }: QuoteHighlightCardProps) {
  return (
    <article className={`quote-card ${note ? "quote-card--with-note" : ""}`}>
      <div className="quote-card__head">
        <Icon name="quote" className="quote-card__mark" />
        <ContentTypeBadge type={type} />
      </div>
      <blockquote className="quote-card__passage">
        <span className="quote-card__rule" aria-hidden="true" />
        <p className="quote-card__quote">{quote}</p>
      </blockquote>
      {note && (
        <div className="quote-card__note">
          <Icon name="note" size={20} />
          <p>
            <span className="visually-hidden">Your note: </span>
            {note}
          </p>
        </div>
      )}
      <hr className="quote-card__divider" />
      <div className="quote-card__foot">
        <AuthorMetadata author={author} initials={initials} publication={publication} />
        <div className="quote-card__actions">
          <IconButton icon="share" label="Share highlight" onClick={onShare} />
          <IconButton icon="more" label="More actions" onClick={onMore} />
        </div>
      </div>
    </article>
  );
}
